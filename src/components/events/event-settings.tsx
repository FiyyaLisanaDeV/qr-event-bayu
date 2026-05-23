"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EventForm } from "@/components/events/event-form";
import type { EventPayload } from "@/types";

type EventSettingsProps = {
  eventId: string;
};

type EventApiData = EventPayload & {
  id: string;
};

function toDateTimeLocal(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().slice(0, 16);
}

export function EventSettings({ eventId }: EventSettingsProps) {
  const router = useRouter();
  const [event, setEvent] = useState<EventPayload | null>(null);
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetch(`/api/events/${eventId}`)
      .then(async (response) => {
        const result = (await response.json()) as {
          ok: boolean;
          error?: string;
          data?: EventApiData;
        };

        if (!response.ok || !result.ok || !result.data) {
          throw new Error(result.error ?? "Failed to load event.");
        }

        setEvent({
          ...result.data,
          startDate: toDateTimeLocal(result.data.startDate),
          endDate: toDateTimeLocal(result.data.endDate),
        });
      })
      .catch((eventError: Error) => setError(eventError.message));
  }, [eventId]);

  async function deleteCurrentEvent() {
    if (!window.confirm("Delete this event and all related guests/check-ins?")) {
      return;
    }

    setIsDeleting(true);
    const response = await fetch(`/api/events/${eventId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const result = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(result?.error ?? "Failed to delete event.");
      setIsDeleting(false);
      return;
    }

    router.push("/events");
    router.refresh();
  }

  if (error) {
    return (
      <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
        {error}
      </p>
    );
  }

  if (!event) {
    return <p className="mt-6 text-sm text-slate-600">Loading settings...</p>;
  }

  return (
    <section>
      <EventForm mode="edit" eventId={eventId} initialValues={event} />
      <div className="mt-8 border-t border-slate-200 pt-6">
        <button
          className="inline-flex h-10 items-center justify-center rounded-md border border-red-300 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          onClick={deleteCurrentEvent}
          disabled={isDeleting}
        >
          {isDeleting ? "Deleting..." : "Delete event"}
        </button>
      </div>
    </section>
  );
}
