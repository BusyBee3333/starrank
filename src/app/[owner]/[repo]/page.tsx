import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRepoInfo, type GitHubError } from "@/lib/github";
import { calculateRank, formatPercent } from "@/lib/distribution";
import RankCard from "@/components/RankCard";
import ShareButtons from "@/components/ShareButtons";
import Link from "next/link";

interface PageProps {
  params: Promise<{ owner: string; repo: string }>;
}

async function fetchData(owner: string, repo: string) {
  try {
    const repoInfo = await getRepoInfo(owner, repo);
    const rank = calculateRank(repoInfo.stars);
    return { repoInfo, rank };
  } catch (err) {
    const error = err as GitHubError;
    if (error.status === 404) {
      return null;
    }
    throw err;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { owner, repo } = await params;
  const data = await fetchData(owner, repo);

  if (!data) {
    return {
      title: "Repository Not Found — StarRank",
    };
  }

  const { repoInfo, rank } = data;
  const title = `${repoInfo.fullName} — Top ${formatPercent(rank.topPercent)}% on GitHub | StarRank`;
  const description = `${repoInfo.fullName} has ${repoInfo.stars.toLocaleString()} stars, ranking in the top ${formatPercent(rank.topPercent)}% of all GitHub repos. ${rank.tier.emoji} ${rank.tier.label} tier.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "StarRank",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function RepoPage({ params }: PageProps) {
  const { owner, repo } = await params;
  const data = await fetchData(owner, repo);

  if (!data) {
    notFound();
  }

  const { repoInfo, rank } = data;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-12">
      {/* Back link */}
      <div className="w-full max-w-lg mb-8 animate-fade-in">
        <Link
          href="/"
          className="text-[#8b949e] hover:text-[#e6edf3] text-sm transition-colors inline-flex items-center gap-1"
        >
          ← Back to StarRank
        </Link>
      </div>

      {/* Rank Card */}
      <RankCard repo={repoInfo} rank={rank} />

      {/* Share Buttons + Badge */}
      <ShareButtons repo={repoInfo} rank={rank} />

      {/* Check another */}
      <div className="mt-12 text-center animate-fade-in" style={{ animationDelay: "0.3s" }}>
        <Link
          href="/"
          className="text-[#58a6ff] hover:underline text-sm"
        >
          Check another repo →
        </Link>
      </div>
    </main>
  );
}
