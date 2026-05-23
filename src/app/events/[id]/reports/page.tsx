import { AppShell } from "@/components/layout/app-shell";
import { ReportsPanel } from "@/components/reports/reports-panel";
import { requireSessionUser } from "@/lib/auth";

type ReportsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ReportsPage({ params }: ReportsPageProps) {
  const user = await requireSessionUser();
  const { id } = await params;

  return (
    <AppShell user={user}>
      <section>
        <h1 className="text-2xl font-semibold">Reports</h1>
        <p className="mt-2 text-sm text-slate-600">
          Review attendance and export final Excel/PDF reports.
        </p>
        <ReportsPanel eventId={id} />
      </section>
    </AppShell>
  );
}
