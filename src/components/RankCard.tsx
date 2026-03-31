"use client";

import { useState } from "react";
import type { RepoInfo } from "@/lib/github";
import type { RankResult } from "@/lib/distribution";
import { formatNumber, formatPercent } from "@/lib/distribution";

interface RankCardProps {
  repo: RepoInfo;
  rank: RankResult;
}

export default function RankCard({ repo, rank }: RankCardProps) {
  const [mode, setMode] = useState<"all" | "starred">("all");
  const topPercent = mode === "all" ? rank.topPercent : rank.topPercentStarred;
  const totalComparison =
    mode === "all" ? rank.totalRepos : rank.totalStarredRepos;

  const isZeroStars = rank.stars === 0;

  return (
    <div
      className="w-full max-w-lg mx-auto rounded-2xl border overflow-hidden animate-fade-in"
      style={{
        backgroundColor: "#161b22",
        borderColor: rank.tier.borderColor,
      }}
    >
      {/* Header with repo info */}
      <div className="p-6 pb-4">
        <div className="flex items-center gap-4 mb-4">
          <img
            src={repo.avatarUrl}
            alt={repo.owner}
            width={48}
            height={48}
            className="rounded-full ring-2 ring-[#30363d]"
          />
          <div className="min-w-0">
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#58a6ff] hover:underline font-semibold text-lg truncate block"
            >
              {repo.fullName}
            </a>
            {repo.description && (
              <p className="text-[#8b949e] text-sm truncate">
                {repo.description}
              </p>
            )}
          </div>
        </div>

        {/* Star Count */}
        <div className="text-center py-4">
          <div className="text-5xl font-bold animate-count-up" style={{ color: "#f0c14b" }}>
            ★ {rank.stars.toLocaleString()}
          </div>
          <p className="text-[#8b949e] mt-1">stars</p>
        </div>
      </div>

      {/* Rank Display */}
      <div
        className="mx-6 rounded-xl p-6 text-center mb-4"
        style={{
          backgroundColor: rank.tier.bgColor,
          border: `1px solid ${rank.tier.borderColor}`,
        }}
      >
        {isZeroStars ? (
          <>
            <div className="text-2xl font-bold text-[#8b949e] mb-2">
              No stars yet
            </div>
            <p className="text-[#8b949e] text-sm">
              79% of repos have 0 stars too! You&apos;re in good company. 🌱
            </p>
          </>
        ) : (
          <>
            <div
              className="text-sm font-medium uppercase tracking-wider mb-1"
              style={{ color: rank.tier.color }}
            >
              Top
            </div>
            <div
              className="text-5xl sm:text-6xl font-black animate-count-up"
              style={{ color: rank.tier.color }}
            >
              {formatPercent(topPercent)}%
            </div>
            <div className="mt-3 flex items-center justify-center gap-2">
              <span
                className="px-3 py-1 rounded-full text-sm font-semibold"
                style={{
                  backgroundColor: rank.tier.bgColor,
                  color: rank.tier.color,
                  border: `1px solid ${rank.tier.borderColor}`,
                }}
              >
                {rank.tier.emoji} {rank.tier.label}
              </span>
            </div>
            <p
              className="text-sm mt-2 opacity-80"
              style={{ color: rank.tier.color }}
            >
              {rank.tier.description}
            </p>
          </>
        )}
      </div>

      {/* Stats Row */}
      {!isZeroStars && (
        <div className="px-6 pb-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#0d1117] rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-[#e6edf3]">
                #{formatNumber(rank.rank)}
              </div>
              <div className="text-xs text-[#8b949e]">
                of {formatNumber(totalComparison)}
              </div>
            </div>
            <div className="bg-[#0d1117] rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-[#e6edf3]">
                {(100 - topPercent).toFixed(rank.percentile > 99 ? 3 : 1)}%
              </div>
              <div className="text-xs text-[#8b949e]">percentile</div>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="flex items-center justify-center gap-2 mt-4">
            <button
              onClick={() => setMode("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                mode === "all"
                  ? "bg-[#30363d] text-[#e6edf3]"
                  : "text-[#8b949e] hover:text-[#e6edf3]"
              }`}
            >
              Among all repos
            </button>
            <button
              onClick={() => setMode("starred")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                mode === "starred"
                  ? "bg-[#30363d] text-[#e6edf3]"
                  : "text-[#8b949e] hover:text-[#e6edf3]"
              }`}
            >
              Among repos with ≥1 star
            </button>
          </div>
        </div>
      )}

      {/* Extra info */}
      <div className="px-6 pb-6 flex items-center justify-center gap-4 text-xs text-[#484f58]">
        {repo.language && <span>📝 {repo.language}</span>}
        <span>🍴 {repo.forks.toLocaleString()} forks</span>
        <span>❗ {repo.openIssues.toLocaleString()} issues</span>
      </div>
    </div>
  );
}
