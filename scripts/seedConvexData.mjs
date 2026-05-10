import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { ConvexHttpClient } from "convex/browser";
import { anyApi } from "convex/server";

const root = process.cwd();

async function readEnvFile(fileName) {
  try {
    const content = await readFile(resolve(root, fileName), "utf8");
    return Object.fromEntries(
      content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("#"))
        .map((line) => {
          const separatorIndex = line.indexOf("=");
          if (separatorIndex === -1) return [line, ""];

          const key = line.slice(0, separatorIndex).trim();
          const value = line
            .slice(separatorIndex + 1)
            .trim()
            .replace(/^['"]|['"]$/g, "");

          return [key, value];
        }),
    );
  } catch {
    return {};
  }
}

async function getConvexUrl() {
  const env = {
    ...(await readEnvFile(".env")),
    ...(await readEnvFile(".env.local")),
    ...process.env,
  };

  return env.VITE_CONVEX_URL || env.CONVEX_URL;
}

async function main() {
  const convexUrl = await getConvexUrl();

  if (!convexUrl) {
    throw new Error("Thiếu VITE_CONVEX_URL trong .env hoặc .env.local.");
  }

  const dataPath = resolve(root, "src/assets/data.json");
  const data = JSON.parse((await readFile(dataPath, "utf8")).replace(/^\uFEFF/, ""));

  if (!Array.isArray(data.years_data)) {
    throw new Error("src/assets/data.json không có years_data hợp lệ.");
  }

  if (!Array.isArray(data.majors)) {
    throw new Error("src/assets/data.json không có majors hợp lệ.");
  }

  const client = new ConvexHttpClient(convexUrl);
  const result = await client.mutation(anyApi.scoreYears.seedFromJson, {
    majors: data.majors,
    years: data.years_data,
  });

  console.log(
    `Seed hoàn tất: ${result.importedMajors} ngành, ${result.importedYears} năm, xóa ${result.deletedYears} năm, ${result.importedCutoffs} điểm chuẩn.`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
