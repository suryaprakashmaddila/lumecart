export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 lg:px-8">
      <div className="grid gap-5 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="h-[70svh] animate-pulse rounded-[2.25rem] bg-white/[0.05]" />
        <div className="space-y-5">
          <div className="h-48 animate-pulse rounded-[2.25rem] bg-white/[0.05]" />
          <div className="h-64 animate-pulse rounded-[2.25rem] bg-white/[0.05]" />
        </div>
      </div>
    </main>
  );
}
