// Seed guides from content/guides. Invalid or half-written files are skipped with a warning.
import fs from "node:fs";
import path from "node:path";
import { parseGuide, type Guide } from "./schema.ts";

const dir = path.join(process.cwd(), "content", "guides");

export function loadGuides(): { slug: string; guide: Guide }[] {
  let files: string[];
  try {
    files = fs.readdirSync(dir);
  } catch {
    return [];
  }
  return files
    .filter((f) => f.endsWith(".json"))
    .sort()
    .flatMap((file) => {
      try {
        const guide = parseGuide(JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")));
        return [{ slug: file.slice(0, -5), guide }];
      } catch (error) {
        console.warn(`Skipping seed guide ${file}: ${(error as Error).message}`);
        return [];
      }
    });
}
