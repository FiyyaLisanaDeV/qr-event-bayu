import {
  getLocalCheckins,
  getLocalSouvenirRedemptions,
  getPendingCheckins,
  getPendingSouvenirRedemptions,
  markCheckinConflict,
  markCheckinFailed,
  markCheckinSynced,
  markSouvenirRedemptionConflict,
  markSouvenirRedemptionFailed,
  markSouvenirRedemptionSynced,
  updateOfflineEventLastSyncedAt,
} from "@/lib/indexeddb";

export type SyncSummary = {
  pending: number;
  synced: number;
  conflicts: number;
  failed: number;
};

export type SyncResult = {
  synced: string[];
  conflicts: {
    localCheckinId: string;
    reason: string;
  }[];
  failed: {
    localCheckinId: string;
    reason: string;
  }[];
};

export type SouvenirSyncResult = {
  synced: string[];
  conflicts: {
    localRedemptionId: string;
    reason: string;
  }[];
  failed: {
    localRedemptionId: string;
    reason: string;
  }[];
};

export function emptySyncSummary(): SyncSummary {
  return {
    pending: 0,
    synced: 0,
    conflicts: 0,
    failed: 0,
  };
}

function getDeviceId() {
  const savedDeviceId =
    window.localStorage.getItem("eventpass-device-id") ??
    `device-${crypto.randomUUID()}`;
  window.localStorage.setItem("eventpass-device-id", savedDeviceId);

  return savedDeviceId;
}

export async function syncPendingCheckins(eventId: string) {
  const pendingCheckins = await getPendingCheckins(eventId);

  if (pendingCheckins.length === 0) {
    return {
      synced: [],
      conflicts: [],
      failed: [],
    } satisfies SyncResult;
  }

  const response = await fetch(`/api/events/${eventId}/sync-checkins`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      deviceId: getDeviceId(),
      checkins: pendingCheckins,
    }),
  });

  const result = (await response.json().catch(() => null)) as {
    ok?: boolean;
    error?: string;
    data?: SyncResult;
  } | null;

  if (!response.ok || !result?.ok || !result.data) {
    await Promise.all(
      pendingCheckins.map((checkin) =>
        markCheckinFailed(checkin.localCheckinId, result?.error ?? "Sync failed."),
      ),
    );
    throw new Error(result?.error ?? "Sync failed.");
  }

  await Promise.all([
    ...result.data.synced.map((localCheckinId) =>
      markCheckinSynced(localCheckinId),
    ),
    ...result.data.conflicts.map((conflict) =>
      markCheckinConflict(conflict.localCheckinId, conflict.reason),
    ),
    ...result.data.failed.map((failed) =>
      markCheckinFailed(failed.localCheckinId, failed.reason),
    ),
  ]);

  await updateOfflineEventLastSyncedAt(eventId);

  return result.data;
}

export async function syncPendingSouvenirRedemptions(eventId: string) {
  const pendingRedemptions = await getPendingSouvenirRedemptions(eventId);

  if (pendingRedemptions.length === 0) {
    return {
      synced: [],
      conflicts: [],
      failed: [],
    } satisfies SouvenirSyncResult;
  }

  const response = await fetch(`/api/events/${eventId}/sync-souvenirs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      deviceId: getDeviceId(),
      redemptions: pendingRedemptions,
    }),
  });

  const result = (await response.json().catch(() => null)) as {
    ok?: boolean;
    error?: string;
    data?: SouvenirSyncResult;
  } | null;

  if (!response.ok || !result?.ok || !result.data) {
    await Promise.all(
      pendingRedemptions.map((redemption) =>
        markSouvenirRedemptionFailed(
          redemption.localRedemptionId,
          result?.error ?? "Sync failed.",
        ),
      ),
    );
    throw new Error(result?.error ?? "Sync failed.");
  }

  await Promise.all([
    ...result.data.synced.map((localRedemptionId) =>
      markSouvenirRedemptionSynced(localRedemptionId),
    ),
    ...result.data.conflicts.map((conflict) =>
      markSouvenirRedemptionConflict(
        conflict.localRedemptionId,
        conflict.reason,
      ),
    ),
    ...result.data.failed.map((failed) =>
      markSouvenirRedemptionFailed(failed.localRedemptionId, failed.reason),
    ),
  ]);

  await updateOfflineEventLastSyncedAt(eventId);

  return result.data;
}

export function autoSyncWhenOnline(
  eventId: string,
  onSync?: (result: SyncResult) => void,
  onError?: (error: Error) => void,
) {
  async function handleOnline() {
    try {
      const result = await syncPendingCheckins(eventId);
      onSync?.(result);
    } catch (error) {
      onError?.(error instanceof Error ? error : new Error("Auto sync failed."));
    }
  }

  window.addEventListener("online", handleOnline);

  if (navigator.onLine) {
    queueMicrotask(handleOnline);
  }

  return () => window.removeEventListener("online", handleOnline);
}

export async function getSyncSummary(eventId: string) {
  const checkins = await getLocalCheckins(eventId);

  return checkins.reduce<SyncSummary>((summary, checkin) => {
    if (checkin.syncStatus === "PENDING") summary.pending += 1;
    if (checkin.syncStatus === "SYNCED") summary.synced += 1;
    if (checkin.syncStatus === "CONFLICT") summary.conflicts += 1;
    if (checkin.syncStatus === "FAILED") summary.failed += 1;

    return summary;
  }, emptySyncSummary());
}

export async function getSouvenirSyncSummary(eventId: string) {
  const redemptions = await getLocalSouvenirRedemptions(eventId);

  return redemptions.reduce<SyncSummary>((summary, redemption) => {
    if (redemption.syncStatus === "PENDING") summary.pending += 1;
    if (redemption.syncStatus === "SYNCED") summary.synced += 1;
    if (redemption.syncStatus === "CONFLICT") summary.conflicts += 1;
    if (redemption.syncStatus === "FAILED") summary.failed += 1;

    return summary;
  }, emptySyncSummary());
}
