"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type EventDetailProps = {
  eventId: string;
};

type EventDetailData = {
  id: string;
  name: string;
  slug: string;
  clientName: string | null;
  venue: string | null;
  address: string | null;
  description: string | null;
  startDate: string;
  endDate: string | null;
  status: string;
};

export function EventDetail({ eventId }: EventDetailProps) {
  const [event, setEvent] = useState<EventDetailData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/events/${eventId}`)
      .then(async (response) => {
        const result = (await response.json()) as {
          ok: boolean;
          error?: string;
          data?: EventDetailData;
        };

        if (!response.ok || !result.ok || !result.data) {
          throw new Error(result.error ?? "Failed to load event.");
        }

        setEvent(result.data);
      })
      .catch((eventError: Error) => setError(eventError.message));
  }, [eventId]);

  if (error) {
    return (
      <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
        {error}
      </p>
    );
  }

  if (!event) {
    return <p className="mt-6 text-sm text-slate-600">Loading event...</p>;
  }

  return (
    <section className="mt-6 max-w-3xl rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h2 className="text-xl font-semibold">{event.name}</h2>
          <p className="mt-1 text-sm text-slate-500">{event.slug}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/events/${event.id}/guests`}
            className="inline-flex h-9 items-center justify-center rounded-md border border-slate-300 px-3 text-sm font-medium hover:bg-slate-50"
          >
            Guests
          </Link>
          <Link
            href={`/events/${event.id}/scanner`}
            className="inline-flex h-9 items-center justify-center rounded-md border border-slate-300 px-3 text-sm font-medium hover:bg-slate-50"
          >
            Scanner
          </Link>
          <Link
            href={`/events/${event.id}/souvenirs`}
            className="inline-flex h-9 items-center justify-center rounded-md border border-emerald-300 px-3 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
          >
            Souvenir
          </Link>
          <Link
            href={`/events/${event.id}/settings`}
            className="inline-flex h-9 items-center justify-center rounded-md border border-slate-300 px-3 text-sm font-medium hover:bg-slate-50"
          >
            Settings
          </Link>
        </div>
      </div>
      <dl className="mt-6 grid gap-4 text-sm md:grid-cols-2">
        <div>
          <dt className="font-medium text-slate-500">Client</dt>
          <dd>{event.clientName ?? "-"}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-500">Venue</dt>
          <dd>{event.venue ?? "-"}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-500">Status</dt>
          <dd>{event.status}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-500">Start</dt>
          <dd>{new Date(event.startDate).toLocaleString()}</dd>
        </div>
        <div className="md:col-span-2">
          <dt className="font-medium text-slate-500">Address</dt>
          <dd>{event.address ?? "-"}</dd>
        </div>
        <div className="md:col-span-2">
          <dt className="font-medium text-slate-500">Description</dt>
          <dd>{event.description ?? "-"}</dd>
        </div>
      </dl>
    </section>
  );
}
