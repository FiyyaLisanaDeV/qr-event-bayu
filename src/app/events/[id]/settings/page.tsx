import { AppShell } from "@/components/layout/app-shell";
import { EventSettings } from "@/components/events/event-settings";
import { requireSessionUser } from "@/lib/auth";

type EventSettingsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EventSettingsPage({
  params,
}: EventSettingsPageProps) {
  const user = await requireSessionUser();
  const { id } = await params;

  return (
    <AppShell user={user}>
      <section>
        <h1 className="text-2xl font-semibold">Event Settings</h1>
        <p className="mt-2 text-sm text-slate-600">
          Update event details or delete the event and related records.
        </p>
        <EventSettings eventId={id} />
      </section>
    </AppShell>
  );
}
