"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { GuestPayload } from "@/types";

type GuestManagerProps = {
  eventId: string;
};

type GuestItem = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  institution: string | null;
  category: string;
  tableNumber: string | null;
  companionAllowed: number;
  rsvpStatus: string;
  checkinStatus: string;
  qrToken: string;
  notes: string | null;
};

type ImportSummary = {
  totalRows: number;
  importedRows: number;
  skippedRows: number;
  warnings: {
    rowNumber: number;
    message: string;
  }[];
};

type QrPreview = {
  guestId: string;
  guestName: string;
  qrToken: string;
  dataUrl: string;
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

const rsvpStatuses = ["INVITED", "CONFIRMED", "DECLINED", "PENDING"];
const checkinStatuses = ["NOT_CHECKED_IN", "CHECKED_IN"];

const emptyForm: GuestPayload = {
  name: "",
  phone: "",
  email: "",
  institution: "",
  category: "REGULAR",
  tableNumber: "",
  companionAllowed: 0,
  rsvpStatus: "INVITED",
  notes: "",
};

export function GuestManager({ eventId }: GuestManagerProps) {
  const [guests, setGuests] = useState<GuestItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState("");
  const [checkinStatus, setCheckinStatus] = useState("");
  const [form, setForm] = useState<GuestPayload>(emptyForm);
  const [editingGuestId, setEditingGuestId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null);
  const [qrPreview, setQrPreview] = useState<QrPreview | null>(null);
  const [toast, setToast] = useState("");

  function loadGuests() {
    const params = new URLSearchParams();

    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (rsvpStatus) params.set("rsvpStatus", rsvpStatus);
    if (checkinStatus) params.set("checkinStatus", checkinStatus);

    fetch(`/api/events/${eventId}/guests?${params.toString()}`)
      .then(async (response) => {
        const result = (await response.json()) as {
          ok: boolean;
          error?: string;
          data?: GuestItem[];
        };

        if (!response.ok || !result.ok) {
          throw new Error(result.error ?? "Failed to load guests.");
        }

        setGuests(result.data ?? []);
        setError("");
      })
      .catch((guestError: Error) => setError(guestError.message))
      .finally(() => setHasLoaded(true));
  }

  useEffect(() => {
    loadGuests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, search, category, rsvpStatus, checkinStatus]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timeout = window.setTimeout(() => setToast(""), 3000);

    return () => window.clearTimeout(timeout);
  }, [toast]);

  function updateField(field: keyof GuestPayload, value: string | number) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function editGuest(guest: GuestItem) {
    setEditingGuestId(guest.id);
    setForm({
      name: guest.name,
      phone: guest.phone ?? "",
      email: guest.email ?? "",
      institution: guest.institution ?? "",
      category: guest.category,
      tableNumber: guest.tableNumber ?? "",
      companionAllowed: guest.companionAllowed,
      rsvpStatus: guest.rsvpStatus,
      notes: guest.notes ?? "",
    });
  }

  function resetForm() {
    setEditingGuestId(null);
    setForm(emptyForm);
  }

  async function submitGuest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    const response = await fetch(
      editingGuestId
        ? `/api/guests/${editingGuestId}`
        : `/api/events/${eventId}/guests`,
      {
        method: editingGuestId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      },
    );

    if (!response.ok) {
      const result = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(result?.error ?? "Failed to save guest.");
      setIsSubmitting(false);
      return;
    }

    resetForm();
    setIsSubmitting(false);
    setToast(editingGuestId ? "Guest updated." : "Guest added.");
    loadGuests();
  }

  async function deleteGuest(guestId: string) {
    if (!window.confirm("Delete this guest?")) {
      return;
    }

    const response = await fetch(`/api/guests/${guestId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const result = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(result?.error ?? "Failed to delete guest.");
      return;
    }

    setToast("Guest deleted.");
    loadGuests();
  }

  async function importGuests(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setIsImporting(true);
    setImportSummary(null);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`/api/events/${eventId}/guests/import`, {
      method: "POST",
      body: formData,
    });

    const result = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      data?: ImportSummary;
    } | null;

    if (!response.ok || !result?.ok || !result.data) {
      setError(result?.error ?? "Failed to import guests.");
      setIsImporting(false);
      event.target.value = "";
      return;
    }

    setImportSummary(result.data);
    setIsImporting(false);
    setToast(`Imported ${result.data.importedRows} guests.`);
    event.target.value = "";
    loadGuests();
  }

  async function previewQr(guestId: string) {
    setError("");
    const response = await fetch(`/api/guests/${guestId}/qr`);
    const result = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      data?: QrPreview;
    } | null;

    if (!response.ok || !result?.ok || !result.data) {
      setError(result?.error ?? "Failed to generate QR.");
      return;
    }

    setQrPreview(result.data);
  }

  function downloadQr() {
    if (!qrPreview) {
      return;
    }

    const link = document.createElement("a");
    link.href = qrPreview.dataUrl;
    link.download = `${qrPreview.guestName.replace(/[^a-z0-9]+/gi, "-")}-qr.png`;
    link.click();
  }

  function printQr() {
    window.print();
  }

  function openBulkQr() {
    window.open(`/api/events/${eventId}/qr-bulk`, "_blank", "noopener,noreferrer");
  }

  return (
    <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {toast ? (
        <div className="fixed right-4 top-4 z-[60] rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-sm no-print">
          {toast}
        </div>
      ) : null}
      <div className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-base font-semibold">Import guests</h2>
              <p className="mt-1 text-sm text-slate-500">
                Upload CSV/XLSX with columns: name, phone, email, institution,
                category, tableNumber, companionAllowed, rsvpStatus, notes.
              </p>
            </div>
            <label className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-slate-300 px-4 text-sm font-medium hover:bg-slate-50">
              {isImporting ? "Importing..." : "Upload file"}
              <input
                className="sr-only"
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={importGuests}
                disabled={isImporting}
              />
            </label>
            <button
              className="inline-flex h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
              type="button"
              onClick={openBulkQr}
            >
              Print all QR
            </button>
          </div>
          {importSummary ? (
            <div className="mt-4 rounded-md bg-slate-50 p-3 text-sm text-slate-700">
              <p>
                Imported {importSummary.importedRows} of{" "}
                {importSummary.totalRows} rows. Skipped{" "}
                {importSummary.skippedRows}.
              </p>
              {importSummary.warnings.length ? (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-700">
                  {importSummary.warnings.slice(0, 5).map((warning) => (
                    <li key={`${warning.rowNumber}-${warning.message}`}>
                      Row {warning.rowNumber}: {warning.message}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <input
            className="h-10 rounded-md border border-slate-300 px-3 text-sm md:col-span-1"
            placeholder="Search guests"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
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
            value={rsvpStatus}
            onChange={(event) => setRsvpStatus(event.target.value)}
          >
            <option value="">All RSVP</option>
            {rsvpStatuses.map((item) => (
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
        {error ? (
          <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            {error}
          </p>
        ) : null}
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">RSVP</th>
                <th className="px-4 py-3 font-medium">Check-in</th>
                <th className="px-4 py-3 font-medium">QR token</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!hasLoaded ? (
                <tr>
                  <td className="px-4 py-6 text-slate-500" colSpan={6}>
                    Loading guests...
                  </td>
                </tr>
              ) : guests.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-slate-500" colSpan={6}>
                    No guests found.
                  </td>
                </tr>
              ) : (
                guests.map((guest) => (
                  <tr key={guest.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{guest.name}</p>
                      <p className="text-xs text-slate-500">
                        {guest.phone ?? "-"} / {guest.email ?? "-"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{guest.category}</td>
                    <td className="px-4 py-3 text-slate-600">{guest.rsvpStatus}</td>
                    <td className="px-4 py-3 text-slate-600">{guest.checkinStatus}</td>
                    <td className="max-w-48 truncate px-4 py-3 font-mono text-xs text-slate-500">
                      {guest.qrToken}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium hover:bg-slate-50"
                          type="button"
                          onClick={() => previewQr(guest.id)}
                        >
                          QR
                        </button>
                        <button
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium hover:bg-slate-50"
                          type="button"
                          onClick={() => editGuest(guest)}
                        >
                          Edit
                        </button>
                        <button
                          className="rounded-md border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                          type="button"
                          onClick={() => deleteGuest(guest.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <form
        className="rounded-lg border border-slate-200 bg-white p-4"
        onSubmit={submitGuest}
      >
        <h2 className="text-lg font-semibold">
          {editingGuestId ? "Edit guest" : "Add guest"}
        </h2>
        <div className="mt-4 space-y-3">
          <input
            className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            placeholder="Name"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            required
          />
          <input
            className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            placeholder="Phone"
            value={form.phone ?? ""}
            onChange={(event) => updateField("phone", event.target.value)}
          />
          <input
            className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            placeholder="Email"
            type="email"
            value={form.email ?? ""}
            onChange={(event) => updateField("email", event.target.value)}
          />
          <input
            className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
            placeholder="Institution"
            value={form.institution ?? ""}
            onChange={(event) => updateField("institution", event.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              className="h-10 rounded-md border border-slate-300 px-3 text-sm"
              value={form.category}
              onChange={(event) => updateField("category", event.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select
              className="h-10 rounded-md border border-slate-300 px-3 text-sm"
              value={form.rsvpStatus}
              onChange={(event) => updateField("rsvpStatus", event.target.value)}
            >
              {rsvpStatuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              className="h-10 rounded-md border border-slate-300 px-3 text-sm"
              placeholder="Table"
              value={form.tableNumber ?? ""}
              onChange={(event) => updateField("tableNumber", event.target.value)}
            />
            <input
              className="h-10 rounded-md border border-slate-300 px-3 text-sm"
              min={0}
              type="number"
              value={form.companionAllowed ?? 0}
              onChange={(event) =>
                updateField("companionAllowed", Number(event.target.value))
              }
            />
          </div>
          <textarea
            className="min-h-20 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="Notes"
            value={form.notes ?? ""}
            onChange={(event) => updateField("notes", event.target.value)}
          />
        </div>
        <div className="mt-4 flex gap-2">
          <button
            className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving..." : editingGuestId ? "Save" : "Add guest"}
          </button>
          {editingGuestId ? (
            <button
              className="inline-flex h-10 items-center justify-center rounded-md border border-slate-300 px-4 text-sm font-medium hover:bg-slate-50"
              type="button"
              onClick={resetForm}
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>
      {qrPreview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <section className="qr-print-card w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-4 no-print">
              <div>
                <h2 className="text-lg font-semibold">{qrPreview.guestName}</h2>
                <p className="mt-1 break-all font-mono text-xs text-slate-500">
                  {qrPreview.qrToken}
                </p>
              </div>
              <button
                className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium hover:bg-slate-50"
                type="button"
                onClick={() => setQrPreview(null)}
              >
                Close
              </button>
            </div>
            <Image
              className="mx-auto mt-5 h-56 w-56"
              src={qrPreview.dataUrl}
              alt={`QR code for ${qrPreview.guestName}`}
              width={224}
              height={224}
              unoptimized
            />
            <div className="hidden text-center print:block">
              <h1 className="mt-4 text-2xl font-bold">{qrPreview.guestName}</h1>
              <p className="mt-2 break-all font-mono text-sm">
                {qrPreview.qrToken}
              </p>
              <p className="mt-4 text-sm text-slate-600">
                Show this QR code at the event gate.
              </p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2 no-print">
              <button
                className="inline-flex h-10 items-center justify-center rounded-md border border-slate-300 px-4 text-sm font-medium transition hover:bg-slate-50"
                type="button"
                onClick={printQr}
              >
                Print QR
              </button>
              <button
                className="inline-flex h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                type="button"
                onClick={downloadQr}
              >
                Download QR
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}
