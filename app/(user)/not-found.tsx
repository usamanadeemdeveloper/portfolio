import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground px-6 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-blue-400 mb-3">
        404
      </p>
      <h1 className="text-3xl sm:text-5xl font-bold text-white mb-4">
        Page not found
      </h1>
      <p className="text-sm text-white/60 max-w-md mb-8">
        The page or case study you&apos;re looking for doesn&apos;t exist or
        may have moved.
      </p>
      <Link
        href="/"
        className="rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
      >
        Return to Portfolio
      </Link>
    </div>
  );
}
