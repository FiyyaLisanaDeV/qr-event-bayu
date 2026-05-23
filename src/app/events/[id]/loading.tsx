export default function EventDetailLoading() {
  return (
    <section className="space-y-5">
      <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
      <div className="grid gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            className="h-28 animate-pulse rounded-lg border border-slate-200 bg-white"
            key={item}
          />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-lg border border-slate-200 bg-white" />
    </section>
  );
}
