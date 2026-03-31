import { ImageResponse } from "@vercel/og";
import { getRepoInfo, type GitHubError } from "@/lib/github";
import { calculateRank, formatPercent } from "@/lib/distribution";

export const runtime = "nodejs";
export const alt = "StarRank — GitHub Repo Ranking";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Tier gradient colors for OG image
const tierGradients: Record<string, [string, string]> = {
  legendary: ["#f0c14b", "#d4a012"],
  elite: ["#a855f7", "#7c3aed"],
  outstanding: ["#3b82f6", "#2563eb"],
  excellent: ["#22c55e", "#16a34a"],
  great: ["#14b8a6", "#0d9488"],
  good: ["#64748b", "#475569"],
  "above-average": ["#94a3b8", "#64748b"],
  rising: ["#6b7280", "#4b5563"],
};

export default async function OGImage({
  params,
}: {
  params: Promise<{ owner: string; repo: string }>;
}) {
  const { owner, repo } = await params;

  let repoName = `${owner}/${repo}`;
  let stars = 0;
  let topPercent = 100;
  let tierName = "rising";
  let tierLabel = "Rising";
  let tierEmoji = "🌱";
  let rank = 0;
  let tierColor = "#6b7280";

  try {
    const repoInfo = await getRepoInfo(owner, repo);
    const rankResult = calculateRank(repoInfo.stars);
    repoName = repoInfo.fullName;
    stars = repoInfo.stars;
    topPercent = rankResult.topPercent;
    tierName = rankResult.tier.name;
    tierLabel = rankResult.tier.label;
    tierEmoji = rankResult.tier.emoji;
    rank = rankResult.rank;
    tierColor = rankResult.tier.color;
  } catch (err) {
    const error = err as GitHubError;
    if (error.status === 404) {
      repoName = `${owner}/${repo} (not found)`;
    }
  }

  const [gradStart, gradEnd] = tierGradients[tierName] || tierGradients.rising;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0d1117 0%, #161b22 50%, #0d1117 100%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top label */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <span style={{ fontSize: "32px" }}>⭐</span>
          <span style={{ fontSize: "28px", color: "#8b949e", fontWeight: 600 }}>
            StarRank
          </span>
        </div>

        {/* Repo name */}
        <div
          style={{
            fontSize: "44px",
            fontWeight: 700,
            color: "#e6edf3",
            marginBottom: "24px",
            maxWidth: "900px",
            textAlign: "center",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {repoName}
        </div>

        {/* Star count */}
        <div
          style={{
            fontSize: "36px",
            fontWeight: 600,
            color: "#f0c14b",
            marginBottom: "32px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          ★ {stars.toLocaleString()} stars
        </div>

        {/* Top percent - the hero number */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "24px 64px",
            borderRadius: "20px",
            background: `linear-gradient(135deg, ${gradStart}15, ${gradEnd}15)`,
            border: `2px solid ${gradStart}40`,
          }}
        >
          <span
            style={{
              fontSize: "14px",
              fontWeight: 600,
              textTransform: "uppercase" as const,
              letterSpacing: "0.1em",
              color: tierColor,
              marginBottom: "4px",
            }}
          >
            Top
          </span>
          <span
            style={{
              fontSize: "80px",
              fontWeight: 900,
              color: tierColor,
              lineHeight: 1,
            }}
          >
            {formatPercent(topPercent)}%
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginTop: "12px",
            }}
          >
            <span style={{ fontSize: "20px" }}>{tierEmoji}</span>
            <span
              style={{ fontSize: "20px", fontWeight: 700, color: tierColor }}
            >
              {tierLabel}
            </span>
          </div>
        </div>

        {/* Rank */}
        <div
          style={{
            marginTop: "24px",
            fontSize: "18px",
            color: "#8b949e",
          }}
        >
          Rank #{rank.toLocaleString()} of 124.7M repos
        </div>
      </div>
    ),
    { ...size }
  );
}
