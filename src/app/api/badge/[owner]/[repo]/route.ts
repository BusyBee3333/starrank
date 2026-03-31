import { NextRequest, NextResponse } from "next/server";
import { getRepoInfo, type GitHubError } from "@/lib/github";
import { calculateRank, formatPercent } from "@/lib/distribution";

// Tier colors for the badge
const tierBadgeColors: Record<string, string> = {
  legendary: "#f0c14b",
  elite: "#a855f7",
  outstanding: "#3b82f6",
  excellent: "#22c55e",
  great: "#14b8a6",
  good: "#64748b",
  "above-average": "#94a3b8",
  rising: "#6b7280",
};

function makeBadgeSvg(label: string, message: string, color: string): string {
  const labelWidth = label.length * 6.8 + 16;
  const messageWidth = message.length * 6.8 + 16;
  const totalWidth = labelWidth + messageWidth;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="20" role="img" aria-label="${label}: ${message}">
  <title>${label}: ${message}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${totalWidth}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${labelWidth}" height="20" fill="#555"/>
    <rect x="${labelWidth}" width="${messageWidth}" height="20" fill="${color}"/>
    <rect width="${totalWidth}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="11">
    <text aria-hidden="true" x="${labelWidth / 2}" y="15" fill="#010101" fill-opacity=".3">${escapeXml(label)}</text>
    <text x="${labelWidth / 2}" y="14" fill="#fff">${escapeXml(label)}</text>
    <text aria-hidden="true" x="${labelWidth + messageWidth / 2}" y="15" fill="#010101" fill-opacity=".3">${escapeXml(message)}</text>
    <text x="${labelWidth + messageWidth / 2}" y="14" fill="#fff">${escapeXml(message)}</text>
  </g>
</svg>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo } = await params;

  try {
    const repoInfo = await getRepoInfo(owner, repo);
    const rank = calculateRank(repoInfo.stars);

    const label = "⭐ StarRank";
    const message =
      rank.stars === 0
        ? "Rising"
        : `Top ${formatPercent(rank.topPercent)}%`;
    const color = tierBadgeColors[rank.tier.name] || "#6b7280";

    const svg = makeBadgeSvg(label, message, color);

    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    const error = err as GitHubError;
    const svg = makeBadgeSvg("⭐ StarRank", "error", "#e05d44");
    return new NextResponse(svg, {
      status: error.status || 500,
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "no-cache",
      },
    });
  }
}
