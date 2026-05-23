"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { EventPayload } from "@/types";

type EventFormProps = {
  mode: "create" | "edit";
  eventId?: string;
  initialValues?: Partial<EventPayload>;
};

const statuses = ["DRAFT", "ACTIVE", "COMPLETED", "CANCELLED"];

export function EventForm({ mode, eventId, initialValues }: EventFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<EventPayload>({
    name: initialValues?.name ?? "",
    slug: initialValues?.slug ?? "",
    clientName: initialValues?.clientName ?? "",
    venue: initialValues?.venue ?? "",
    address: initialValues?.address ?? "",
    description: initialValues?.description ?? "",
    startDate: initialValues?.startDate ?? "",
    endDate: initialValues?.endDate ?? "",
    status: initialValues?.status ?? "DRAFT",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof EventPayload, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const response = await fetch(
      mode === "create" ? "/api/events" : `/api/events/${eventId}`,
      {
        method: mode === "create" ? "POST" : "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      },
    );

    const result = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      data?: { id: string };
    } | null;

    if (!response.ok || !result?.ok || !result.data) {
      setError(result?.error ?? "Failed to save event.");
      setIsSubmitting(false);
      return;
    }

    router.push(`/events/${result.data.id}`);
    router.refresh();
  }

  return (
    <form className="mt-6 max-w-3xl space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Name</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            required
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Slug</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            value={form.slug ?? ""}
            onChange={(event) => updateField("slug", event.target.value)}
            placeholder="auto from name if blank"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Client</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            value={form.clientName ?? ""}
            onChange={(event) => updateField("clientName", event.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Venue</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            value={form.venue ?? ""}
            onChange={(event) => updateField("venue", event.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Start date</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            type="datetime-local"
            value={form.startDate}
            onChange={(event) => updateField("startDate", event.target.value)}
            required
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">End date</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            type="datetime-local"
            value={form.endDate ?? ""}
            onChange={(event) => updateField("endDate", event.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Status</span>
          <select
            className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            value={form.status}
            onChange={(event) => updateField("status", event.target.value)}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Address</span>
        <input
          className="mt-1 h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
          value={form.address ?? ""}
          onChange={(event) => updateField("address", event.target.value)}
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Description</span>
        <textarea
          className="mt-1 min-h-24 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          value={form.description ?? ""}
          onChange={(event) => updateField("description", event.target.value)}
        />
      </label>
      {error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <button
        className="inline-flex h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Saving..." : mode === "create" ? "Create event" : "Save event"}
      </button>
    </form>
  );
}
