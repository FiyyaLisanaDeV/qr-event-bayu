"use client";

import { useEffect, useState } from "react";

type ReportsPanelProps = {
  eventId: string;
};

type ReportData = {
  event: {
    name: string;
    clientName: string | null;
    venue: string | null;
    startDate: string;
  };
  summary: {
    totalGuests: number;
    checkedIn: number;
    notCheckedIn: number;
    attendanceRate: number;
    categorySummary: Record<string, number>;
  };
  rows: {
    name: string;
    phone: string | null;
    email: string | null;
    institution: string | null;
    category: string;
    tableNumber: string | null;
    rsvpStatus: string;
    checkinStatus: string;
    checkedInAt: string | null;
    gateName: string | null;
    scannedBy: string | null;
  }[];
};

const categories = [
  "REGULAR",
  "VIP",
  "VVIP",
  "MEDIA",
  "VENDOR",
  "STAFF",
  "FAMILY",
  "SPONSOR",
];

const checkinStatuses = ["NOT_CHECKED_IN", "CHECKED_IN"];

export function ReportsPanel({ eventId }: ReportsPanelProps) {
  const [category, setCategory] = useState("");
  const [checkinStatus, setCheckinStatus] = useState("");
  const [report, setReport] = useState<ReportData | null>(null);
  const [error, setError] = useState("");

  const query = new URLSearchParams();
  if (category) query.set("category", category);
  if (checkinStatus) query.set("checkinStatus", checkinStatus);
  const queryString = query.toString();

  useEffect(() => {
    fetch(`/api/events/${eventId}/reports/summary?${queryString}`)
      .then(async (response) => {
        const result = (await response.json()) as {
          ok: boolean;
          error?: string;
          data?: ReportData;
        };

        if (!response.ok || !result.ok || !result.data) {
          throw new Error(result.error ?? "Failed to load report.");
        }

        setReport(result.data);
        setError("");
      })
      .catch((reportError: Error) => setError(reportError.message));
  }, [eventId, queryString]);

  const excelUrl = `/api/events/${eventId}/reports/excel?${queryString}`;
  const pdfUrl = `/api/events/${eventId}/reports/pdf?${queryString}`;

  return (
    <section className="mt-6 space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-3 md:flex-row">
          <select
            className="h-10 rounded-md border border-slate-300 px-3 text-sm"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            className="h-10 rounded-md border border-slate-300 px-3 text-sm"
            value={checkinStatus}
            onChange={(event) => setCheckinStatus(event.target.value)}
          >
            <option value="">All check-ins</option>
            {checkinStatuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <a
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-300 px-4 text-sm font-medium hover:bg-slate-50"
            href={excelUrl}
          >
            Export Excel
          </a>
          <a
            className="inline-flex h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-slate-800"
            href={pdfUrl}
          >
            Export PDF
          </a>
        </div>
      </div>
      {error ? (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {error}
        </p>
      ) : null}
      {report ? (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">Total</p>
              <p className="mt-2 text-2xl font-semibold">
                {report.summary.totalGuests}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">Checked in</p>
              <p className="mt-2 text-2xl font-semibold">
                {report.summary.checkedIn}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">Not checked in</p>
              <p className="mt-2 text-2xl font-semibold">
                {report.summary.notCheckedIn}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">Attendance</p>
              <p className="mt-2 text-2xl font-semibold">
                {Math.round(report.summary.attendanceRate * 100)}%
              </p>
            </div>
          </div>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">RSVP</th>
                  <th className="px-4 py-3 font-medium">Check-in</th>
                  <th className="px-4 py-3 font-medium">Gate</th>
                  <th className="px-4 py-3 font-medium">Scanned by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.rows.map((row) => (
                  <tr key={`${row.name}-${row.email}`}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{row.name}</p>
                      <p className="text-xs text-slate-500">
                        {row.phone ?? "-"} / {row.email ?? "-"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{row.category}</td>
                    <td className="px-4 py-3 text-slate-600">{row.rsvpStatus}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.checkinStatus}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.gateName ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.scannedBy ?? "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="text-sm text-slate-600">Loading report...</p>
      )}
    </section>
  );
}
