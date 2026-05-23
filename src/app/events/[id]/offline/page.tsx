import { AppShell } from "@/components/layout/app-shell";
import { OfflineDataPanel } from "@/components/offline/offline-data-panel";
import { requireSessionUser } from "@/lib/auth";

type OfflinePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function OfflinePage({ params }: OfflinePageProps) {
  const user = await requireSessionUser();
  const { id } = await params;

  return (
    <AppShell user={user}>
      <section>
        <h1 className="text-2xl font-semibold">Offline Data</h1>
        <p className="mt-2 text-sm text-slate-600">
          Download minimal guest data to this device before gate operation.
        </p>
        <OfflineDataPanel eventId={id} />
      </section>
    </AppShell>
  );
}
