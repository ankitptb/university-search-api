import Fuse from "fuse.js";
import { University } from "./loader.js";

let fuse: Fuse<University>;

export function initFuzzySearch(data: University[]) {
  fuse = new Fuse(data, {
    keys: ["name"],
    includeScore: true,
    threshold: 0.4, // fuzziness: adjust 0.0 strict → 1.0 very fuzzy
    ignoreLocation: true,
    minMatchCharLength: 2,
  });
}

export function searchUniversities(
  query: string,
  limit: number = 10
): University[] {
  if (!fuse || !query || query.length < 2) return [];

  const qLower = query.toLowerCase();

  const results = fuse.search(query, { limit: 50 }); // get more for ranking

  return results
    .map((r) => {
      const item = r.item;
      const nameLower = item.name.toLowerCase();

      // ---------- PRIORITY WEIGHT ----------
      let priority = 0;

      // 1️⃣ starts-with match boost
      if (nameLower.startsWith(qLower)) priority += 5000;

      // 2️⃣ ranked universities boost (smaller rank = higher priority)
      if (item.rank) priority += 1000 - item.rank;

      // 3️⃣ fuzzy match score boost (1 - Fuse score)
      if (r.score !== undefined) priority += (1 - r.score) * 500;

      return { ...item, _priority: priority };
    })
    .sort((a, b) => (b._priority || 0) - (a._priority || 0))
    .slice(0, limit)
    .map(({ _priority, ...rest }) => rest); // remove priority from output
}
