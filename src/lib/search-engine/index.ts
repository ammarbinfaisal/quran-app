import rawIndex from "@/data/quran-search-index.json";
import { normalizeArabic } from "@/lib/search-engine/normalize";

// [verseKey, normalizedText] in mushaf order — see scripts/generate-search-index.ts.
const INDEX = rawIndex as unknown as ReadonlyArray<readonly [string, string]>;

const CACHE_CAPACITY = 512;
// Map keeps insertion order, so it doubles as a tiny LRU.
const cache = new Map<string, string[]>();

function findMatches(normalizedQuery: string): string[] {
  const hits: string[] = [];
  for (const [verseKey, text] of INDEX) {
    if (text.length >= normalizedQuery.length && text.includes(normalizedQuery)) {
      hits.push(verseKey);
    }
  }
  return hits;
}

export interface SearchResult {
  normalizedQuery: string;
  verseKeys: string[];
  totalMatches: number;
  cacheHit: boolean;
}

export function searchQuran(query: string, limit: number): SearchResult {
  const normalizedQuery = normalizeArabic(query);
  if (!normalizedQuery) {
    return { normalizedQuery, verseKeys: [], totalMatches: 0, cacheHit: false };
  }

  let hits = cache.get(normalizedQuery);
  const cacheHit = hits !== undefined;
  if (hits) {
    cache.delete(normalizedQuery);
  } else {
    hits = findMatches(normalizedQuery);
    if (cache.size >= CACHE_CAPACITY) {
      cache.delete(cache.keys().next().value!);
    }
  }
  cache.set(normalizedQuery, hits);

  return {
    normalizedQuery,
    verseKeys: hits.slice(0, limit),
    totalMatches: hits.length,
    cacheHit,
  };
}
