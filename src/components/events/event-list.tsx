"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type EventItem = {
  id: string;
  name: string;
  clientName: string | null;
  venue: string | null;
  startDate: string;
  status: string;
};

export function EventList() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();

    if (search) params.set("search", search);
    if (status) params.set("status", status);

    fetch(`/api/events?${params.toString()}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = (await response.json()) as {
          ok: boolean;
          error?: string;
          data?: EventItem[];
        };

        if (!response.ok || !result.ok) {
          throw new Error(result.error ?? "Failed to load events.");
        }

        setEvents(result.data ?? []);
        setError("");
        setHasLoaded(true);
      })
      .catch((eventError: Error) => {
        if (eventError.name !== "AbortError") {
          setError(eventError.message);
          setHasLoaded(true);
        }
      });

    return () => controller.abort();
  }, [search, status]);

  return (
    <section className="mt-6 space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <input
          className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm md:max-w-xs"
          placeholder="Search name or client"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className="h-10 rounded-md border border-slate-300 px-3 text-sm"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="DRAFT">DRAFT</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>
      {error ? (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {error}
        </p>
      ) : null}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Venue</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Start</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!hasLoaded ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={5}>
                  Loading events...
                </td>
              </tr>
            ) : events.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-slate-500" colSpan={5}>
                  No events found.
                </td>
              </tr>
            ) : (
              events.map((event) => (
                <tr key={event.id}>
                  <td className="px-4 py-3 font-medium">
                    <Link className="hover:underline" href={`/events/${event.id}`}>
                      {event.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{event.clientName ?? "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{event.venue ?? "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{event.status}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(event.startDate).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
