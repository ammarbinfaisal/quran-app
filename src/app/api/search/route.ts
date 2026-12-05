import { NextRequest, NextResponse } from "next/server";
import type { QuranSearchResponse } from "@/lib/search";
import { searchQuran } from "@/lib/search-engine";

const DEFAULT_LIMIT = 50;

function clampLimit(raw: string | null): number {
  if (!raw) return DEFAULT_LIMIT;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return DEFAULT_LIMIT;
  return Math.min(500, Math.max(1, parsed));
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!q) {
    return NextResponse.json({ error: "query parameter 'q' is required" }, { status: 400 });
  }

  const limit = clampLimit(request.nextUrl.searchParams.get("limit"));
  const result = searchQuran(q, limit);

  if (!result.normalizedQuery) {
    return NextResponse.json(
      { error: "query has no searchable Arabic letters or digits" },
      { status: 400 },
    );
  }

  const body: QuranSearchResponse = {
    query: q,
    normalized_query: result.normalizedQuery,
    total_matches: result.totalMatches,
    limited_to: result.verseKeys.length,
    cache_hit: result.cacheHit,
    results: result.verseKeys.map((verse_key) => ({ verse_key })),
  };

  // Results are a pure function of the query, so let the CDN cache them.
  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
  });
}
