import fs from "fs";
import path from "path";
import csv from "csv-parser";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface University {
  name: string;
  country?: string;
  rank?: number;
  website?: string;
}

export async function loadUniversities(): Promise<University[]> {
  const universities: University[] = [];

  // ---------- FILE 1: world-universities.csv (no header) ----------
  const file1 = path.join(__dirname, "../data/world-universities.csv");
  await new Promise<void>((resolve) => {
    fs.createReadStream(file1)
      .pipe(csv({ headers: ["countryCode", "name", "website"], skipLines: 0 }))
      .on("data", (row) => {
        if (row.name) {
          universities.push({
            name: row.name.trim(),
            website: row.website?.trim(),
          });
        }
      })
      .on("end", () => resolve());
  });

  // ---------- FILE 2: THE Rankings CSV (has header) ----------
  const file2 = path.join(
    __dirname,
    "../data/THE World University Rankings 2016-2026.csv"
  );
  await new Promise<void>((resolve) => {
    fs.createReadStream(file2)
      .pipe(csv())
      .on("data", (row) => {
        if (row["Name"]) {
          universities.push({
            name: row["Name"].trim(),
            country: row["Country"]?.trim(),
            rank: row["Rank"] ? Number(row["Rank"]) : undefined,
          });
        }
      })
      .on("end", () => resolve());
  });

  console.log("Total raw loaded:", universities.length);

  // Remove duplicates, keep best rank
  const uniqueMap = new Map<string, University>();
  universities.forEach((u) => {
    const key = u.name.toLowerCase();
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, u);
    } else {
      const existing = uniqueMap.get(key)!;
      // keep the lower rank if available
      if ((u.rank || Infinity) < (existing.rank || Infinity)) {
        uniqueMap.set(key, u);
      }
    }
  });

  const uniqueUniversities = Array.from(uniqueMap.values());
  console.log("Loaded unique universities:", uniqueUniversities.length);
  return uniqueUniversities;
}
