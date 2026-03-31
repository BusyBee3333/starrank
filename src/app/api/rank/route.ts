import { NextRequest, NextResponse } from "next/server";
import { getRepoInfo, parseRepoUrl, type GitHubError } from "@/lib/github";
import { calculateRank } from "@/lib/distribution";

// In-memory cache with 1hr TTL
const cache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

function getCached(key: string) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.data;
  }
  cache.delete(key);
  return null;
}

function setCache(key: string, data: unknown) {
  cache.set(key, { data, timestamp: Date.now() });
  // Evict old entries if cache gets too large
  if (cache.size > 1000) {
    const oldest = [...cache.entries()].sort(
      (a, b) => a[1].timestamp - b[1].timestamp
    );
    for (let i = 0; i < 100; i++) {
      cache.delete(oldest[i][0]);
    }
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const repoParam = searchParams.get("repo");

  if (!repoParam) {
    return NextResponse.json(
      { error: "Missing 'repo' parameter. Use ?repo=owner/name" },
      { status: 400 }
    );
  }

  const parsed = parseRepoUrl(repoParam);
  if (!parsed) {
    return NextResponse.json(
      { error: "Invalid repo format. Use owner/repo or a GitHub URL." },
      { status: 400 }
    );
  }

  const cacheKey = `${parsed.owner}/${parsed.repo}`.toLowerCase();
  const cached = getCached(cacheKey);
  if (cached) {
    return NextResponse.json(cached, {
      headers: { "X-Cache": "HIT" },
    });
  }

  try {
    const repoInfo = await getRepoInfo(parsed.owner, parsed.repo);
    const rankResult = calculateRank(repoInfo.stars);

    const result = {
      repo: repoInfo,
      rank: rankResult,
    };

    setCache(cacheKey, result);

    return NextResponse.json(result, {
      headers: {
        "X-Cache": "MISS",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    const error = err as GitHubError;
    return NextResponse.json(
      { error: error.message || "Failed to fetch repo info" },
      { status: error.status || 500 }
    );
  }
}
