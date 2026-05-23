"use client";

import { useEffect, useState } from "react";
import {
  clearOfflineEvent,
  getOfflineEvent,
  getPendingCheckins,
  getPendingSouvenirRedemptions,
  saveOfflineBundle,
  type OfflineBundle,
} from "@/lib/indexeddb";
import {
  syncPendingCheckins,
  syncPendingSouvenirRedemptions,
  type SouvenirSyncResult,
  type SyncResult,
} from "@/lib/sync";

type OfflineDataPanelProps = {
  eventId: string;
};

type OfflineState = {
  eventName: string;
  totalGuests: number;
  lastDownloaded: string | null;
  lastSyncedAt: string | null;
  pendingSyncCount: number;
  pendingSouvenirSyncCount: number;
};

export function OfflineDataPanel({ eventId }: OfflineDataPanelProps) {
  const [state, setState] = useState<OfflineState>({
    eventName: "",
    totalGuests: 0,
    lastDownloaded: null,
    lastSyncedAt: null,
    pendingSyncCount: 0,
    pendingSouvenirSyncCount: 0,
  });
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [souvenirSyncResult, setSouvenirSyncResult] =
    useState<SouvenirSyncResult | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function refreshLocalState() {
    const offlineEvent = await getOfflineEvent(eventId);
    const pendingCheckins = await getPendingCheckins(eventId);
    const pendingSouvenirs = await getPendingSouvenirRedemptions(eventId);

    setState({
      eventName: offlineEvent?.event.name ?? "",
      totalGuests: offlineEvent?.guests.length ?? 0,
      lastDownloaded: offlineEvent?.event.downloadedAt ?? null,
      lastSyncedAt: offlineEvent?.event.lastSyncedAt ?? null,
      pendingSyncCount: pendingCheckins.length,
      pendingSouvenirSyncCount: pendingSouvenirs.length,
    });
  }

  useEffect(() => {
    queueMicrotask(() => {
      refreshLocalState();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  async function downloadOfflineData() {
    setIsBusy(true);
    setError("");
    setStatus("Downloading offline data...");

    const response = await fetch(`/api/events/${eventId}/offline-bundle`);
    const result = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      data?: OfflineBundle;
    } | null;

    if (!response.ok || !result?.ok || !result.data) {
      setError(result?.error ?? "Failed to download offline data.");
      setStatus("");
      setIsBusy(false);
      return;
    }

    await saveOfflineBundle(eventId, result.data);
    await refreshLocalState();
    setStatus("Offline data saved on this device.");
    setIsBusy(false);
  }

  async function clearLocalData() {
    if (!window.confirm("Clear offline data for this event on this device?")) {
      return;
    }

    setIsBusy(true);
    await clearOfflineEvent(eventId);
    await refreshLocalState();
    setStatus("Offline data cleared.");
    setIsBusy(false);
  }

  async function syncNow() {
    setIsBusy(true);
    setError("");
    setStatus("Syncing pending check-ins and souvenirs...");

    try {
      const [result, souvenirResult] = await Promise.all([
        syncPendingCheckins(eventId),
        syncPendingSouvenirRedemptions(eventId),
      ]);
      setSyncResult(result);
      setSouvenirSyncResult(souvenirResult);
      await refreshLocalState();
      setStatus("Sync completed.");
    } catch (syncError) {
      setError(syncError instanceof Error ? syncError.message : "Sync failed.");
      setStatus("");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <section className="mt-6 max-w-3xl rounded-lg border border-slate-200 bg-white p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-slate-500">Event</p>
          <p className="mt-1 text-lg font-semibold">
            {state.eventName || "No offline data downloaded"}
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Stored guests</p>
          <p className="mt-1 text-lg font-semibold">{state.totalGuests}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Last downloaded</p>
          <p className="mt-1 text-sm text-slate-700">
            {state.lastDownloaded
              ? new Date(state.lastDownloaded).toLocaleString()
              : "-"}
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Last synced</p>
          <p className="mt-1 text-sm text-slate-700">
            {state.lastSyncedAt
              ? new Date(state.lastSyncedAt).toLocaleString()
              : "-"}
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Pending sync</p>
          <p className="mt-1 text-lg font-semibold">{state.pendingSyncCount}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">
            Pending souvenir sync
          </p>
          <p className="mt-1 text-lg font-semibold">
            {state.pendingSouvenirSyncCount}
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          className="inline-flex h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          onClick={downloadOfflineData}
          disabled={isBusy}
        >
          Download Offline Data
        </button>
        <button
          className="inline-flex h-10 items-center justify-center rounded-md bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          onClick={syncNow}
          disabled={isBusy}
        >
          Sync Now
        </button>
        <button
          className="inline-flex h-10 items-center justify-center rounded-md border border-slate-300 px-4 text-sm font-medium transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          onClick={refreshLocalState}
          disabled={isBusy}
        >
          Refresh Local Status
        </button>
        <button
          className="inline-flex h-10 items-center justify-center rounded-md border border-red-300 px-4 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          onClick={clearLocalData}
          disabled={isBusy}
        >
          Clear Local Data
        </button>
      </div>
      {status ? (
        <p className="mt-4 rounded-md bg-cyan-50 px-3 py-2 text-sm text-cyan-800">
          {status}
        </p>
      ) : null}
      {syncResult ? (
        <div className="mt-4 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">
          <p>
            Check-ins: synced {syncResult.synced.length}, conflicts{" "}
            {syncResult.conflicts.length}, failed {syncResult.failed.length}.
          </p>
          {syncResult.conflicts.length ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-700">
              {syncResult.conflicts.map((conflict) => (
                <li key={conflict.localCheckinId}>
                  {conflict.localCheckinId}: {conflict.reason}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      {souvenirSyncResult ? (
        <div className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          <p>
            Souvenirs: synced {souvenirSyncResult.synced.length}, conflicts{" "}
            {souvenirSyncResult.conflicts.length}, failed{" "}
            {souvenirSyncResult.failed.length}.
          </p>
          {souvenirSyncResult.conflicts.length ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-700">
              {souvenirSyncResult.conflicts.map((conflict) => (
                <li key={conflict.localRedemptionId}>
                  {conflict.localRedemptionId}: {conflict.reason}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      {error ? (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </section>
  );
}
