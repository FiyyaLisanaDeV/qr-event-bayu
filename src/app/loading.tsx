export default function Loading() {
  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              className="h-28 animate-pulse rounded-lg border border-slate-200 bg-white"
              key={item}
            />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-lg border border-slate-200 bg-white" />
      </div>
    </main>
  );
}
