import { AppShell } from "@/components/layout/app-shell";
import { EventList } from "@/components/events/event-list";
import { requireSessionUser } from "@/lib/auth";
import Link from "next/link";

export default async function EventsPage() {
  const user = await requireSessionUser();

  return (
    <AppShell user={user}>
      <section className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Events</h1>
          <p className="mt-2 text-sm text-slate-600">
            Manage event setup, guest data, scanner access, and reports.
          </p>
        </div>
        <Link
          href="/events/new"
          className="inline-flex h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          New event
        </Link>
      </section>
      <EventList />
    </AppShell>
  );
}
