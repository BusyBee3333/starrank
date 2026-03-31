#!/usr/bin/env npx tsx
/**
 * Build distribution.json by probing GitHub's search API.
 *
 * Generates ~80 geometrically-spaced star thresholds and queries
 * `GET /search/repositories?q=stars:>={N}` for each to get the count
 * of repos with at least N stars.
 *
 * Rate limit: GitHub allows 30 search requests/min for authenticated users.
 * We wait 2.1s between calls to stay safely under.
 *
 * Usage: GITHUB_TOKEN=ghp_xxx npx tsx scripts/build-distribution.ts
 */

import { writeFileSync } from "fs";
import { join } from "path";

const GITHUB_API = "https://api.github.com";
const DELAY_MS = 2100; // 2.1s between calls
const OUTPUT_PATH = join(__dirname, "..", "src", "data", "distribution.json");

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "StarRank-Distribution-Builder/1.0",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function generateProbePoints(): number[] {
  const points = new Set<number>();

  // Key known thresholds
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach((n) => points.add(n));

  // Geometric spacing from 10 to 500,000
  const min = 10;
  const max = 500000;
  const numPoints = 70;
  const logMin = Math.log(min);
  const logMax = Math.log(max);

  for (let i = 0; i <= numPoints; i++) {
    const logVal = logMin + (i / numPoints) * (logMax - logMin);
    points.add(Math.round(Math.exp(logVal)));
  }

  return [...points].sort((a, b) => a - b);
}

async function queryStarCount(minStars: number): Promise<number> {
  const url = `${GITHUB_API}/search/repositories?q=stars:>=${minStars}&per_page=1`;
  const response = await fetch(url, { headers: getHeaders() });

  if (!response.ok) {
    const remaining = response.headers.get("x-ratelimit-remaining");
    const resetAt = response.headers.get("x-ratelimit-reset");
    console.error(
      `HTTP ${response.status} for stars>=${minStars}. Remaining: ${remaining}, Reset: ${resetAt}`
    );

    if (response.status === 403 && remaining === "0") {
      const resetTime = parseInt(resetAt || "0") * 1000;
      const waitMs = Math.max(0, resetTime - Date.now()) + 1000;
      console.log(`Rate limited. Waiting ${Math.ceil(waitMs / 1000)}s...`);
      await sleep(waitMs);
      return queryStarCount(minStars); // retry
    }

    throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.total_count;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  if (!process.env.GITHUB_TOKEN) {
    console.warn("⚠️  No GITHUB_TOKEN set. You may hit rate limits quickly.");
  }

  const probePoints = generateProbePoints();
  console.log(`🔍 Probing ${probePoints.length} star thresholds...`);

  const distribution: { stars: number; count: number }[] = [];

  for (let i = 0; i < probePoints.length; i++) {
    const stars = probePoints[i];
    const count = await queryStarCount(stars);
    distribution.push({ stars, count });

    const progress = ((i + 1) / probePoints.length * 100).toFixed(0);
    console.log(
      `  [${progress}%] stars>=${stars.toLocaleString().padStart(7)}: ${count.toLocaleString().padStart(12)} repos`
    );

    if (i < probePoints.length - 1) {
      await sleep(DELAY_MS);
    }
  }

  writeFileSync(OUTPUT_PATH, JSON.stringify(distribution, null, 2) + "\n");
  console.log(`\n✅ Wrote ${distribution.length} data points to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error("❌ Failed:", err);
  process.exit(1);
});
