import { AppShell } from "@/components/layout/app-shell";
import { ScannerPanel } from "@/components/scanner/scanner-panel";
import { requireSessionUser } from "@/lib/auth";

type ScannerPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ScannerPage({ params }: ScannerPageProps) {
  const user = await requireSessionUser();
  const { id } = await params;

  return (
    <AppShell user={user}>
      <section>
        <h1 className="text-2xl font-semibold">Scanner</h1>
        <p className="mt-2 text-sm text-slate-600">
          Scan QR codes online, validate guests, and check them in.
        </p>
        <ScannerPanel eventId={id} userId={user.id} />
      </section>
    </AppShell>
  );
}
