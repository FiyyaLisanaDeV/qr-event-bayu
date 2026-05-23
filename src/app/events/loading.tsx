export default function EventsLoading() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="h-7 w-32 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-4 w-64 animate-pulse rounded bg-slate-100" />
        </div>
        <div className="h-10 w-28 animate-pulse rounded-md bg-slate-200" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="h-10 animate-pulse rounded-md bg-slate-100" />
        <div className="h-10 animate-pulse rounded-md bg-slate-100" />
      </div>
      <div className="h-96 animate-pulse rounded-lg border border-slate-200 bg-white" />
    </section>
  );
}
