import { AppShell } from "@/components/layout/app-shell";
import { EventDetail } from "@/components/events/event-detail";
import { EventDashboard } from "@/components/dashboard/event-dashboard";
import { requireSessionUser } from "@/lib/auth";

type EventDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EventDetailPage({ params }: EventDetailPageProps) {
  const user = await requireSessionUser();
  const { id } = await params;

  return (
    <AppShell user={user}>
      <section>
        <h1 className="text-2xl font-semibold">Event Detail</h1>
        <p className="mt-2 text-sm text-slate-600">
          Overview for event setup, guests, scanner, offline data, and reports.
        </p>
        <EventDetail eventId={id} />
        <EventDashboard eventId={id} />
      </section>
    </AppShell>
  );
}
