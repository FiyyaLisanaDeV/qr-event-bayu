import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-slate-950 text-white">
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16">
        <div className="max-w-2xl">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-cyan-300">
            Skeleton ready
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            EventPass QR
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
            Hybrid offline-ready web app untuk manajemen event, tamu undangan,
            QR invitation, scanner gate, sync check-in, dashboard, dan laporan.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-md bg-cyan-300 px-5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
            >
              Login
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-11 items-center justify-center rounded-md border border-white/20 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
