/**
 * Builds src/data/quran-search-index.json for the /api/search route.
 *
 * Input: rust-api/data/quran-uthmani.json (6236 verses, text_uthmani).
 * Output: [[verseKey, normalizedText], ...] in mushaf order.
 *
 *   bun scripts/generate-search-index.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { normalizeArabic } from "../src/lib/search-engine/normalize";

const root = path.resolve(import.meta.dir, "..");
const source = path.join(root, "rust-api/data/quran-uthmani.json");
const target = path.join(root, "src/data/quran-search-index.json");

const { verses } = JSON.parse(readFileSync(source, "utf8")) as {
  verses: { verse_key: string; surah: number; ayah: number; text_uthmani: string }[];
};

const sorted = [...verses].sort((a, b) => a.surah - b.surah || a.ayah - b.ayah);
const index = sorted.map((v) => [v.verse_key, normalizeArabic(v.text_uthmani)] as const);

if (index.length !== 6236) throw new Error(`expected 6236 verses, got ${index.length}`);
writeFileSync(target, JSON.stringify(index));
console.log(`wrote ${index.length} verses → ${path.relative(root, target)}`);
