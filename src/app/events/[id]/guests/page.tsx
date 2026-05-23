import { AppShell } from "@/components/layout/app-shell";
import { GuestManager } from "@/components/guests/guest-manager";
import { requireSessionUser } from "@/lib/auth";

type GuestsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function GuestsPage({ params }: GuestsPageProps) {
  const user = await requireSessionUser();
  const { id } = await params;

  return (
    <AppShell user={user}>
      <section>
        <h1 className="text-2xl font-semibold">Guests</h1>
        <p className="mt-2 text-sm text-slate-600">
          Manage invited guests, categories, RSVP, QR tokens, and check-in
          status.
        </p>
        <GuestManager eventId={id} />
      </section>
    </AppShell>
  );
}
