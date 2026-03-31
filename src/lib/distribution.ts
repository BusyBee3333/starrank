import distributionData from "@/data/distribution.json";

export interface DistributionPoint {
  stars: number;
  count: number;
}

export type Tier =
  | "legendary"
  | "elite"
  | "outstanding"
  | "excellent"
  | "great"
  | "good"
  | "above-average"
  | "rising";

export interface TierInfo {
  name: Tier;
  label: string;
  emoji: string;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
}

export interface RankResult {
  rank: number;
  totalRepos: number;
  totalStarredRepos: number;
  percentile: number;
  topPercent: number;
  topPercentStarred: number;
  tier: TierInfo;
  stars: number;
}

const distribution: DistributionPoint[] = distributionData as DistributionPoint[];
const TOTAL_REPOS = distribution[0].count; // stars >= 0
const TOTAL_STARRED = distribution.find((d) => d.stars === 1)?.count ?? distribution[1].count;

const TIERS: TierInfo[] = [
  {
    name: "legendary",
    label: "Legendary",
    emoji: "🏆",
    color: "#f0c14b",
    bgColor: "rgba(240, 193, 75, 0.15)",
    borderColor: "rgba(240, 193, 75, 0.4)",
    description: "Among the most starred repos on all of GitHub",
  },
  {
    name: "elite",
    label: "Elite",
    emoji: "💎",
    color: "#a855f7",
    bgColor: "rgba(168, 85, 247, 0.15)",
    borderColor: "rgba(168, 85, 247, 0.4)",
    description: "An exceptionally influential open source project",
  },
  {
    name: "outstanding",
    label: "Outstanding",
    emoji: "⭐",
    color: "#3b82f6",
    bgColor: "rgba(59, 130, 246, 0.15)",
    borderColor: "rgba(59, 130, 246, 0.4)",
    description: "A highly recognized and impactful repository",
  },
  {
    name: "excellent",
    label: "Excellent",
    emoji: "🔥",
    color: "#22c55e",
    bgColor: "rgba(34, 197, 94, 0.15)",
    borderColor: "rgba(34, 197, 94, 0.4)",
    description: "Significantly above average in popularity",
  },
  {
    name: "great",
    label: "Great",
    emoji: "✨",
    color: "#14b8a6",
    bgColor: "rgba(20, 184, 166, 0.15)",
    borderColor: "rgba(20, 184, 166, 0.4)",
    description: "Well above the crowd in recognition",
  },
  {
    name: "good",
    label: "Good",
    emoji: "👍",
    color: "#64748b",
    bgColor: "rgba(100, 116, 139, 0.15)",
    borderColor: "rgba(100, 116, 139, 0.4)",
    description: "Ahead of most repositories on GitHub",
  },
  {
    name: "above-average",
    label: "Above Average",
    emoji: "📈",
    color: "#94a3b8",
    bgColor: "rgba(148, 163, 184, 0.15)",
    borderColor: "rgba(148, 163, 184, 0.4)",
    description: "Getting noticed — keep building!",
  },
  {
    name: "rising",
    label: "Rising",
    emoji: "🌱",
    color: "#6b7280",
    bgColor: "rgba(107, 114, 128, 0.15)",
    borderColor: "rgba(107, 114, 128, 0.4)",
    description: "Every great project starts here",
  },
];

function getTier(topPercent: number): TierInfo {
  if (topPercent <= 0.01) return TIERS[0]; // legendary
  if (topPercent <= 0.1) return TIERS[1]; // elite
  if (topPercent <= 1) return TIERS[2]; // outstanding
  if (topPercent <= 5) return TIERS[3]; // excellent
  if (topPercent <= 10) return TIERS[4]; // great
  if (topPercent <= 25) return TIERS[5]; // good
  if (topPercent <= 50) return TIERS[6]; // above-average
  return TIERS[7]; // rising
}

/**
 * Log-linear interpolation between distribution probe points.
 * Given a star count, estimate how many repos have >= that many stars.
 */
export function estimateReposAbove(stars: number): number {
  if (stars <= 0) return TOTAL_REPOS;

  // Find the two bounding probe points
  let lower = distribution[0];
  let upper = distribution[distribution.length - 1];

  for (let i = 0; i < distribution.length - 1; i++) {
    if (distribution[i].stars <= stars && distribution[i + 1].stars > stars) {
      lower = distribution[i];
      upper = distribution[i + 1];
      break;
    }
  }

  // If star count is at or above our max probe, extrapolate
  if (stars >= distribution[distribution.length - 1].stars) {
    return Math.max(1, distribution[distribution.length - 1].count);
  }

  // Exact match
  if (lower.stars === stars) return lower.count;

  // Log-linear interpolation
  const logLower = Math.log(lower.stars || 1);
  const logUpper = Math.log(upper.stars);
  const logStars = Math.log(stars);
  const t = (logStars - logLower) / (logUpper - logLower);

  const logCountLower = Math.log(lower.count);
  const logCountUpper = Math.log(upper.count);
  const interpolated = Math.exp(logCountLower + t * (logCountUpper - logCountLower));

  return Math.round(interpolated);
}

/**
 * Calculate rank and percentile for a given star count.
 */
export function calculateRank(stars: number): RankResult {
  const reposAbove = estimateReposAbove(stars);

  // Rank is the number of repos with more stars (1-indexed)
  const rank = Math.max(1, reposAbove);
  const topPercent = (rank / TOTAL_REPOS) * 100;
  const topPercentStarred = (rank / TOTAL_STARRED) * 100;
  const percentile = 100 - topPercent;
  const tier = getTier(topPercent);

  return {
    rank,
    totalRepos: TOTAL_REPOS,
    totalStarredRepos: TOTAL_STARRED,
    percentile,
    topPercent,
    topPercentStarred,
    tier,
    stars,
  };
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return num.toLocaleString();
}

export function formatPercent(percent: number): string {
  if (percent < 0.001) return "< 0.001";
  if (percent < 0.01) return percent.toFixed(3);
  if (percent < 0.1) return percent.toFixed(2);
  if (percent < 1) return percent.toFixed(2);
  if (percent < 10) return percent.toFixed(1);
  return Math.round(percent).toString();
}
