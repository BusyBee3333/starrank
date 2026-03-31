import RepoInput from "@/components/RepoInput";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      {/* Hero Section */}
      <div className="text-center mb-12 animate-fade-in">
        <h1 className="text-5xl sm:text-6xl font-bold mb-4">
          <span className="text-[#f0c14b]">⭐</span> StarRank
        </h1>
        <p className="text-[#8b949e] text-lg sm:text-xl max-w-xl mx-auto leading-relaxed">
          How does your GitHub repo rank among{" "}
          <span className="text-[#e6edf3] font-semibold">125 million</span>{" "}
          repositories?
        </p>
      </div>

      {/* Input */}
      <div className="w-full max-w-2xl animate-fade-in" style={{ animationDelay: "0.1s" }}>
        <RepoInput />
      </div>

      {/* Feature Cards */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 max-w-3xl w-full animate-fade-in"
        style={{ animationDelay: "0.2s" }}
      >
        <FeatureCard
          icon="🏆"
          title="Star Rank"
          description="See exactly where your repo stands among every public repository on GitHub"
        />
        <FeatureCard
          icon="📊"
          title="Percentile"
          description="Know your top X% — most repos with any stars are already in the top 20%"
        />
        <FeatureCard
          icon="🔗"
          title="Share & Badge"
          description="Get a shareable rank card and README badge to show off your ranking"
        />
      </div>

      {/* Popular examples */}
      <div
        className="mt-16 text-center animate-fade-in"
        style={{ animationDelay: "0.3s" }}
      >
        <p className="text-[#484f58] text-sm mb-3">Try these popular repos</p>
        <div className="flex flex-wrap justify-center gap-2 px-2">
          {[
            "facebook/react",
            "microsoft/vscode",
            "denoland/deno",
            "tailwindlabs/tailwindcss",
            "vercel/next.js",
          ].map((repo) => (
            <a
              key={repo}
              href={`/${repo}`}
              className="px-4 py-2 rounded-lg bg-[#161b22] border border-[#30363d] text-[#8b949e] text-sm hover:border-[#f0c14b]/40 hover:text-[#e6edf3] transition-all active:scale-95"
            >
              {repo}
            </a>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-auto pt-16 pb-8 text-center text-[#484f58] text-sm">
        <p>
          Built with GitHub&apos;s public API · Data updated daily ·{" "}
          <a
            href="https://github.com"
            className="text-[#58a6ff] hover:underline"
          >
            Open Source
          </a>
        </p>
      </footer>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="p-6 rounded-xl bg-[#161b22] border border-[#30363d] text-center hover:border-[#f0c14b]/30 transition-colors">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-semibold text-[#e6edf3] mb-2">{title}</h3>
      <p className="text-[#8b949e] text-sm leading-relaxed">{description}</p>
    </div>
  );
}
