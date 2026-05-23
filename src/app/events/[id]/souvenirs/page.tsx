import { AppShell } from "@/components/layout/app-shell";
import { SouvenirCounterPanel } from "@/components/souvenirs/souvenir-counter-panel";
import { requireSessionUser } from "@/lib/auth";

type SouvenirPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function SouvenirPage({ params }: SouvenirPageProps) {
  const user = await requireSessionUser();
  const { id } = await params;

  return (
    <AppShell user={user}>
      <section>
        <h1 className="text-2xl font-semibold">Souvenir Counter</h1>
        <p className="mt-2 text-sm text-slate-600">
          Scan guest QR codes to mark souvenir redemption at arrival or closing.
        </p>
        <SouvenirCounterPanel eventId={id} />
      </section>
    </AppShell>
  );
}
