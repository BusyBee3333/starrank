import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">🔭</div>
        <h1 className="text-2xl font-bold text-[#e6edf3] mb-3">
          Repository Not Found
        </h1>
        <p className="text-[#8b949e] mb-6">
          We couldn&apos;t find that repository. It might be private, deleted, or
          the URL might be misspelled.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#f0c14b] text-[#0d1117] font-semibold hover:bg-[#f0c14b]/90 transition-all"
        >
          ← Try another repo
        </Link>
      </div>
    </main>
  );
}
