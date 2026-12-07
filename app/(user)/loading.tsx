export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading portfolio"
      className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground px-6"
    >
      <div className="h-10 w-10 rounded-full border-2 border-blue-500/30 border-t-blue-400 animate-spin" />
      <p className="mt-4 text-xs uppercase tracking-[0.3em] text-white/40">
        Loading
      </p>
    </div>
  );
}
