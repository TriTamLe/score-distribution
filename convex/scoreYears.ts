import { mutationGeneric, queryGeneric } from "convex/server";
import { v } from "convex/values";

const SCORE_BINS = Array.from({ length: 31 }, (_, index) => 30 - index);

const majorSeedValidator = v.object({
  code: v.string(),
  name: v.string(),
});

const cutoffSeedValidator = v.object({
  majorCode: v.string(),
  score: v.number(),
});

const yearSeedValidator = v.object({
  year: v.string(),
  values: v.array(v.number()),
  cutoffs: v.array(cutoffSeedValidator),
});

export const list = queryGeneric({
  args: {},
  handler: async (ctx) => {
    const years = await ctx.db.query("scoreYears").withIndex("by_order").collect();
    const majors = await ctx.db.query("majors").collect();
    const majorsById = new Map(majors.map((major) => [major._id, major]));

    return Promise.all(
      years.map(async (year) => {
        const [bins, cutoffs] = await Promise.all([
          ctx.db
            .query("scoreBins")
            .withIndex("by_year", (q) => q.eq("yearId", year._id))
            .collect(),
          ctx.db
            .query("cutoffs")
            .withIndex("by_year", (q) => q.eq("yearId", year._id))
            .collect(),
        ]);

        return {
          ...year,
          majors: majors.sort((a, b) => a.code.localeCompare(b.code)),
          bins: bins.sort((a, b) => b.bin - a.bin),
          cutoffs: cutoffs
            .map((cutoff) => {
              const major = cutoff.majorId
                ? majorsById.get(cutoff.majorId)
                : null;

              return {
                _id: cutoff._id,
                majorId: cutoff.majorId,
                code: major?.code ?? cutoff.code ?? "N/A",
                name: major?.name ?? cutoff.name ?? "Không rõ ngành",
                score: cutoff.score,
              };
            })
            .sort((a, b) => b.score - a.score),
        };
      }),
    );
  },
});

export const create = mutationGeneric({
  args: {
    year: v.optional(v.string()),
    label: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existingYears = await ctx.db.query("scoreYears").collect();
    const order = existingYears.length;
    const year = args.year?.trim() || `custom-${Date.now()}`;
    const label = args.label?.trim() || "Năm mới";
    const yearId = await ctx.db.insert("scoreYears", { year, label, order });

    await Promise.all(
      SCORE_BINS.map((bin) =>
        ctx.db.insert("scoreBins", {
          yearId,
          bin,
          count: 0,
        }),
      ),
    );

    return yearId;
  },
});

export const remove = mutationGeneric({
  args: {
    yearId: v.id("scoreYears"),
  },
  handler: async (ctx, args) => {
    const [bins, cutoffs, years] = await Promise.all([
      ctx.db
        .query("scoreBins")
        .withIndex("by_year", (q) => q.eq("yearId", args.yearId))
        .collect(),
      ctx.db
        .query("cutoffs")
        .withIndex("by_year", (q) => q.eq("yearId", args.yearId))
        .collect(),
      ctx.db.query("scoreYears").collect(),
    ]);

    if (years.length <= 1) {
      throw new Error("Không thể xóa năm cuối cùng.");
    }

    await Promise.all([
      ...bins.map((bin) => ctx.db.delete(bin._id)),
      ...cutoffs.map((cutoff) => ctx.db.delete(cutoff._id)),
      ctx.db.delete(args.yearId),
    ]);
  },
});

export const updateBin = mutationGeneric({
  args: {
    yearId: v.id("scoreYears"),
    bin: v.number(),
    count: v.number(),
  },
  handler: async (ctx, args) => {
    const existingBins = await ctx.db
      .query("scoreBins")
      .withIndex("by_year", (q) => q.eq("yearId", args.yearId))
      .collect();
    const existing = existingBins.find((bin) => bin.bin === args.bin);

    const count = Math.max(0, Math.trunc(args.count));

    if (existing) {
      await ctx.db.patch(existing._id, { count });
      return existing._id;
    }

    return ctx.db.insert("scoreBins", {
      yearId: args.yearId,
      bin: args.bin,
      count,
    });
  },
});

export const replaceBinsFromScores = mutationGeneric({
  args: {
    yearId: v.id("scoreYears"),
    scores: v.array(v.number()),
  },
  handler: async (ctx, args) => {
    const nextCounts = new Map(SCORE_BINS.map((bin) => [bin, 0]));

    for (const score of args.scores) {
      if (score < 0 || score > 30) continue;
      const bin = score === 30 ? 30 : Math.floor(score);
      nextCounts.set(bin, (nextCounts.get(bin) || 0) + 1);
    }

    const existingBins = await ctx.db
      .query("scoreBins")
      .withIndex("by_year", (q) => q.eq("yearId", args.yearId))
      .collect();
    const existingByBin = new Map(existingBins.map((row) => [row.bin, row]));

    await Promise.all(
      SCORE_BINS.map((bin) => {
        const existing = existingByBin.get(bin);
        const count = nextCounts.get(bin) || 0;

        if (existing) {
          return ctx.db.patch(existing._id, { count });
        }

        return ctx.db.insert("scoreBins", {
          yearId: args.yearId,
          bin,
          count,
        });
      }),
    );
  },
});

export const addCutoff = mutationGeneric({
  args: {
    yearId: v.id("scoreYears"),
    code: v.string(),
    name: v.string(),
    score: v.number(),
  },
  handler: async (ctx, args) => {
    const code = args.code.trim() || "N/A";
    const name = args.name.trim();
    const existingMajor = await ctx.db
      .query("majors")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();
    const majorId = existingMajor
      ? existingMajor._id
      : await ctx.db.insert("majors", {
          code,
          name,
        });

    if (existingMajor && existingMajor.name !== name) {
      await ctx.db.patch(existingMajor._id, { name });
    }

    const existingCutoffs = await ctx.db
      .query("cutoffs")
      .withIndex("by_year", (q) => q.eq("yearId", args.yearId))
      .collect();
    const existingCutoff = existingCutoffs.find(
      (cutoff) => cutoff.majorId === majorId,
    );

    if (existingCutoff) {
      await ctx.db.patch(existingCutoff._id, { score: args.score });
      return existingCutoff._id;
    }

    return ctx.db.insert("cutoffs", {
      yearId: args.yearId,
      majorId,
      score: args.score,
    });
  },
});

export const addMajor = mutationGeneric({
  args: {
    code: v.string(),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const code = args.code.trim();
    const name = args.name.trim();

    if (!code || !name) {
      throw new Error("Mã ngành và tên ngành là bắt buộc.");
    }

    const existingMajor = await ctx.db
      .query("majors")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();

    if (existingMajor) {
      await ctx.db.patch(existingMajor._id, { name });
      return existingMajor._id;
    }

    return ctx.db.insert("majors", { code, name });
  },
});

export const setCutoffScore = mutationGeneric({
  args: {
    yearId: v.id("scoreYears"),
    majorCode: v.string(),
    score: v.union(v.number(), v.null()),
  },
  handler: async (ctx, args) => {
    const major = await ctx.db
      .query("majors")
      .withIndex("by_code", (q) => q.eq("code", args.majorCode))
      .unique();

    if (!major) {
      throw new Error(`Không tìm thấy ngành ${args.majorCode}.`);
    }

    const cutoffs = await ctx.db
      .query("cutoffs")
      .withIndex("by_year", (q) => q.eq("yearId", args.yearId))
      .collect();
    const existingCutoff = cutoffs.find((cutoff) => cutoff.majorId === major._id);

    if (args.score === null) {
      if (existingCutoff) {
        await ctx.db.delete(existingCutoff._id);
      }

      return null;
    }

    const score = Math.max(0, Math.min(30, args.score));

    if (existingCutoff) {
      await ctx.db.patch(existingCutoff._id, { score });
      return existingCutoff._id;
    }

    return ctx.db.insert("cutoffs", {
      yearId: args.yearId,
      majorId: major._id,
      score,
    });
  },
});

export const removeCutoff = mutationGeneric({
  args: {
    cutoffId: v.id("cutoffs"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.cutoffId);
  },
});

export const seedFromJson = mutationGeneric({
  args: {
    majors: v.array(majorSeedValidator),
    years: v.array(yearSeedValidator),
  },
  handler: async (ctx, args) => {
    const [existingYears, existingBins, existingCutoffs, existingMajors] =
      await Promise.all([
      ctx.db.query("scoreYears").collect(),
      ctx.db.query("scoreBins").collect(),
      ctx.db.query("cutoffs").collect(),
      ctx.db.query("majors").collect(),
    ]);

    await Promise.all([
      ...existingBins.map((bin) => ctx.db.delete(bin._id)),
      ...existingCutoffs.map((cutoff) => ctx.db.delete(cutoff._id)),
      ...existingYears.map((year) => ctx.db.delete(year._id)),
      ...existingMajors.map((major) => ctx.db.delete(major._id)),
    ]);

    const majorIdsByCode = new Map<string, string>();

    for (const majorSeed of args.majors) {
      const code = majorSeed.code.trim();
      const majorId = await ctx.db.insert("majors", {
        code,
        name: majorSeed.name.trim(),
      });

      majorIdsByCode.set(code, majorId);
    }

    for (const [order, yearSeed] of args.years.entries()) {
      if (yearSeed.values.length !== SCORE_BINS.length) {
        throw new Error(
          `Năm ${yearSeed.year} phải có đúng ${SCORE_BINS.length} giá trị phổ điểm.`,
        );
      }

      const label = `Năm ${yearSeed.year}`;
      const yearId = await ctx.db.insert("scoreYears", {
        year: yearSeed.year,
        label,
        order,
      });

      await Promise.all([
        ...SCORE_BINS.map((bin, index) =>
          ctx.db.insert("scoreBins", {
            yearId,
            bin,
            count: Math.max(0, Math.trunc(yearSeed.values[index] || 0)),
          }),
        ),
        ...yearSeed.cutoffs.map((cutoff) => {
          const majorId = majorIdsByCode.get(cutoff.majorCode);
          if (!majorId) {
            throw new Error(
              `Không tìm thấy ngành ${cutoff.majorCode} cho năm ${yearSeed.year}.`,
            );
          }

          return ctx.db.insert("cutoffs", {
            yearId,
            majorId,
            score: cutoff.score,
          });
        }),
      ]);
    }

    return {
      importedMajors: args.majors.length,
      importedYears: args.years.length,
      deletedYears: existingYears.length,
      importedCutoffs: args.years.reduce(
        (total, year) => total + year.cutoffs.length,
        0,
      ),
    };
  },
});
