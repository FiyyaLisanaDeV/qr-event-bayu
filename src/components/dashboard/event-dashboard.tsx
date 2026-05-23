"use client";

import { useEffect, useState } from "react";
import { getPendingCheckins } from "@/lib/indexeddb";

type EventDashboardProps = {
  eventId: string;
};

type DashboardData = {
  event: {
    id: string;
    name: string;
    venue: string | null;
    startDate: string;
  };
  totals: {
    totalGuests: number;
    confirmedRsvp: number;
    checkedInGuests: number;
    notCheckedInGuests: number;
    attendanceRate: number;
    vipTotal: number;
    vipCheckedIn: number;
  };
  categorySummary: Record<string, { total: number; checkedIn: number }>;
  latestCheckins: {
    id: string;
    checkedInAt: string;
    gateName: string | null;
    guest: {
      name: string;
      category: string;
      tableNumber: string | null;
    };
    scannedBy: {
      name: string;
    };
  }[];
};

export function EventDashboard({ eventId }: EventDashboardProps) {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/events/${eventId}/dashboard`)
      .then(async (response) => {
        const result = (await response.json()) as {
          ok: boolean;
          error?: string;
          data?: DashboardData;
        };

        if (!response.ok || !result.ok || !result.data) {
          throw new Error(result.error ?? "Failed to load dashboard.");
        }

        setDashboard(result.data);
      })
      .catch((dashboardError: Error) => setError(dashboardError.message));

    queueMicrotask(async () => {
      const pending = await getPendingCheckins(eventId);
      setPendingSyncCount(pending.length);
    });
  }, [eventId]);

  if (error) {
    return (
      <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
        {error}
      </p>
    );
  }

  if (!dashboard) {
    return <p className="mt-6 text-sm text-slate-600">Loading dashboard...</p>;
  }

  const cards = [
    ["Total guests", dashboard.totals.totalGuests],
    ["Confirmed RSVP", dashboard.totals.confirmedRsvp],
    ["Checked in", dashboard.totals.checkedInGuests],
    ["Not checked in", dashboard.totals.notCheckedInGuests],
    ["Attendance rate", `${Math.round(dashboard.totals.attendanceRate * 100)}%`],
    ["VIP checked in", `${dashboard.totals.vipCheckedIn}/${dashboard.totals.vipTotal}`],
  ];

  return (
    <section className="mt-6 space-y-6">
      {pendingSyncCount > 0 ? (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          This device has {pendingSyncCount} pending offline check-ins.
        </p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-slate-200 bg-white p-4"
          >
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-lg font-semibold">Check-ins by category</h2>
          <div className="mt-4 space-y-3">
            {Object.entries(dashboard.categorySummary).map(
              ([category, summary]) => (
                <div
                  key={category}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="font-medium">{category}</span>
                  <span className="text-slate-600">
                    {summary.checkedIn}/{summary.total}
                  </span>
                </div>
              ),
            )}
          </div>
        </section>
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-lg font-semibold">Latest check-ins</h2>
          <div className="mt-4 space-y-3">
            {dashboard.latestCheckins.length === 0 ? (
              <p className="text-sm text-slate-500">No check-ins yet.</p>
            ) : (
              dashboard.latestCheckins.map((checkin) => (
                <div
                  key={checkin.id}
                  className="border-b border-slate-100 pb-3 text-sm last:border-0 last:pb-0"
                >
                  <p className="font-medium">{checkin.guest.name}</p>
                  <p className="mt-1 text-slate-500">
                    {checkin.guest.category} / {checkin.gateName ?? "-"} /{" "}
                    {new Date(checkin.checkedInAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
