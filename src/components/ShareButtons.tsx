"use client";

import { useState } from "react";
import type { RepoInfo } from "@/lib/github";
import type { RankResult } from "@/lib/distribution";
import { formatPercent } from "@/lib/distribution";

interface ShareButtonsProps {
  repo: RepoInfo;
  rank: RankResult;
}

export default function ShareButtons({ repo, rank }: ShareButtonsProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "https://starrank.dev";
  const repoUrl = `${baseUrl}/${repo.fullName}`;
  const badgeUrl = `${baseUrl}/api/badge/${repo.fullName}`;

  const tweetText = encodeURIComponent(
    `My repo ${repo.fullName} is ranked in the top ${formatPercent(rank.topPercent)}% on GitHub! ${rank.tier.emoji}\n\nCheck yours → ${repoUrl}`
  );

  const badgeMarkdown = `[![StarRank](${badgeUrl})](${repoUrl})`;

  const copyToClipboard = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="w-full max-w-lg mx-auto mt-6 space-y-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
      {/* Share Buttons */}
      <div className="flex gap-3 justify-center">
        <a
          href={`https://twitter.com/intent/tweet?text=${tweetText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1d9bf0]/10 border border-[#1d9bf0]/30 text-[#1d9bf0] hover:bg-[#1d9bf0]/20 transition-all text-sm font-medium"
        >
          𝕏 Tweet
        </a>
        <button
          onClick={() => copyToClipboard(repoUrl, "link")}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#30363d]/50 border border-[#30363d] text-[#e6edf3] hover:bg-[#30363d] transition-all text-sm font-medium cursor-pointer"
        >
          {copied === "link" ? "✓ Copied!" : "🔗 Copy Link"}
        </button>
      </div>

      {/* Badge Preview */}
      {rank.stars > 0 && (
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-[#8b949e]">
              README Badge
            </span>
            <button
              onClick={() => copyToClipboard(badgeMarkdown, "badge")}
              className="text-xs px-3 py-1 rounded-lg bg-[#30363d] text-[#e6edf3] hover:bg-[#484f58] transition-all cursor-pointer"
            >
              {copied === "badge" ? "✓ Copied!" : "Copy Markdown"}
            </button>
          </div>
          {/* Badge preview */}
          <div className="flex items-center justify-center py-3 bg-[#0d1117] rounded-lg mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={badgeUrl} alt="StarRank badge" height={20} />
          </div>
          <pre className="text-xs text-[#8b949e] bg-[#0d1117] p-3 rounded-lg overflow-x-auto">
            <code>{badgeMarkdown}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
