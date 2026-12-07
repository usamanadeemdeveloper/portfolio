"use client";

import { useEffect } from "react";
import Link from "next/link";

type ErrorBoundaryProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function UserError({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error("Portfolio route error:", error);
  }, [error]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground px-6 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-blue-400 mb-3">
        Something went wrong
      </p>
      <h1 className="text-2xl sm:text-4xl font-bold text-white mb-3">
        Unable to load this view
      </h1>
      <p className="text-sm text-white/60 max-w-md mb-8">
        An unexpected error occurred while rendering this page. You can retry or
        return to the homepage.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-white/15 px-6 py-2.5 text-xs font-semibold text-white/80 hover:bg-white/5 hover:text-white transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
