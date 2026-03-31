"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { parseRepoUrl } from "@/lib/github";

export default function RepoInput() {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");

      if (!input.trim()) {
        setError("Please enter a GitHub repository URL or owner/repo");
        return;
      }

      const parsed = parseRepoUrl(input.trim());
      if (!parsed) {
        setError(
          "Invalid format. Try owner/repo or paste a GitHub URL."
        );
        return;
      }

      setLoading(true);
      router.push(`/${parsed.owner}/${parsed.repo}`);
    },
    [input, router]
  );

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError("");
            }}
            placeholder="facebook/react or github.com/owner/repo"
            className="w-full px-5 py-4 rounded-xl bg-[#161b22] border border-[#30363d] text-[#e6edf3] placeholder-[#484f58] text-lg focus:outline-none focus:border-[#f0c14b] focus:ring-1 focus:ring-[#f0c14b]/30 transition-all"
            autoFocus
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-8 py-4 rounded-xl bg-[#f0c14b] text-[#0d1117] font-semibold text-lg hover:bg-[#f0c14b]/90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <span className="inline-block w-5 h-5 border-2 border-[#0d1117]/30 border-t-[#0d1117] rounded-full animate-spin" />
          ) : (
            <>
              <span>⭐</span>
              <span>Rank it</span>
            </>
          )}
        </button>
      </div>
      {error && (
        <p className="mt-3 text-red-400 text-sm text-center animate-fade-in">
          {error}
        </p>
      )}
    </form>
  );
}
