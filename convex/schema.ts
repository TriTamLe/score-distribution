import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  scoreYears: defineTable({
    year: v.string(),
    label: v.string(),
    order: v.number(),
  })
    .index("by_year", ["year"])
    .index("by_order", ["order"]),

  scoreBins: defineTable({
    yearId: v.id("scoreYears"),
    bin: v.number(),
    count: v.number(),
  })
    .index("by_year", ["yearId"])
    .index("by_year_bin", ["yearId", "bin"]),

  majors: defineTable({
    code: v.string(),
    name: v.string(),
  }).index("by_code", ["code"]),

  cutoffs: defineTable({
    yearId: v.id("scoreYears"),
    majorId: v.optional(v.id("majors")),
    score: v.number(),
    code: v.optional(v.string()),
    name: v.optional(v.string()),
    visible: v.optional(v.boolean()),
  })
    .index("by_year", ["yearId"])
    .index("by_major", ["majorId"]),
});
