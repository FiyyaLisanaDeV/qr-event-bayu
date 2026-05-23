import { AppShell } from "@/components/layout/app-shell";
import { EventForm } from "@/components/events/event-form";
import { requireSessionUser } from "@/lib/auth";

export default async function NewEventPage() {
  const user = await requireSessionUser();

  return (
    <AppShell user={user}>
      <section>
        <h1 className="text-2xl font-semibold">New Event</h1>
        <p className="mt-2 text-sm text-slate-600">
          Create an event before importing guests and generating QR codes.
        </p>
        <EventForm mode="create" />
      </section>
    </AppShell>
  );
}
