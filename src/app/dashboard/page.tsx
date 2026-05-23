import { AppShell } from "@/components/layout/app-shell";
import { requireSessionUser } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await requireSessionUser();

  return (
    <AppShell user={user}>
      <section>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">
          Authenticated dashboard skeleton. Metrics will be added after the data
          model and check-in flow are implemented.
        </p>
      </section>
    </AppShell>
  );
}
