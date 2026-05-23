import { openDB, type DBSchema, type IDBPDatabase } from "idb";

export const indexedDbName = "eventpass-qr";
const indexedDbVersion = 2;

export type OfflineStoreName =
  | "offlineEvents"
  | "offlineGuests"
  | "qrTokenIndex"
  | "localCheckinQueue"
  | "localSouvenirQueue"
  | "syncLogs";

export type OfflineEvent = {
  id: string;
  name: string;
  startDate: string;
  venue: string | null;
  downloadedAt: string;
  lastSyncedAt?: string | null;
};

export type OfflineGuest = {
  id: string;
  eventId: string;
  name: string;
  category: string;
  qrToken: string;
  tableNumber: string | null;
  companionAllowed: number;
  rsvpStatus: string;
  checkinStatus: "NOT_CHECKED_IN" | "CHECKED_IN";
  souvenirStatus?: "NOT_REDEEMED" | "REDEEMED";
};

export type OfflineBundle = {
  event: Omit<OfflineEvent, "downloadedAt" | "lastSyncedAt">;
  guests: Omit<OfflineGuest, "eventId">[];
  downloadedAt: string;
};

export type QrTokenIndexRecord = {
  key: string;
  eventId: string;
  qrToken: string;
  guestId: string;
};

export type LocalCheckin = {
  localCheckinId: string;
  eventId: string;
  guestId: string;
  qrToken: string;
  checkedInAt: string;
  scannedById: string;
  gateName: string | null;
  deviceId: string;
  syncStatus: "PENDING" | "SYNCED" | "FAILED" | "CONFLICT";
  conflictReason?: string | null;
};

export type LocalSouvenirRedemption = {
  localRedemptionId: string;
  eventId: string;
  guestId: string;
  qrToken: string;
  redeemedAt: string;
  scannedById: string;
  counterName: string | null;
  deviceId: string;
  syncStatus: "PENDING" | "SYNCED" | "FAILED" | "CONFLICT";
  conflictReason?: string | null;
};

export type SyncLog = {
  id: string;
  eventId: string;
  createdAt: string;
  message: string;
};

type EventPassDb = DBSchema & {
  offlineEvents: {
    key: string;
    value: OfflineEvent;
  };
  offlineGuests: {
    key: string;
    value: OfflineGuest;
    indexes: {
      "by-event": string;
    };
  };
  qrTokenIndex: {
    key: string;
    value: QrTokenIndexRecord;
    indexes: {
      "by-event": string;
    };
  };
  localCheckinQueue: {
    key: string;
    value: LocalCheckin;
    indexes: {
      "by-event": string;
      "by-status": string;
    };
  };
  localSouvenirQueue: {
    key: string;
    value: LocalSouvenirRedemption;
    indexes: {
      "by-event": string;
      "by-status": string;
    };
  };
  syncLogs: {
    key: string;
    value: SyncLog;
    indexes: {
      "by-event": string;
    };
  };
};

let dbPromise: Promise<IDBPDatabase<EventPassDb>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<EventPassDb>(indexedDbName, indexedDbVersion, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("offlineEvents")) {
          db.createObjectStore("offlineEvents", {
            keyPath: "id",
          });
        }

        if (!db.objectStoreNames.contains("offlineGuests")) {
          const store = db.createObjectStore("offlineGuests", {
            keyPath: "id",
          });
          store.createIndex("by-event", "eventId");
        }

        if (!db.objectStoreNames.contains("qrTokenIndex")) {
          const store = db.createObjectStore("qrTokenIndex", {
            keyPath: "key",
          });
          store.createIndex("by-event", "eventId");
        }

        if (!db.objectStoreNames.contains("localCheckinQueue")) {
          const store = db.createObjectStore("localCheckinQueue", {
            keyPath: "localCheckinId",
          });
          store.createIndex("by-event", "eventId");
          store.createIndex("by-status", "syncStatus");
        }

        if (!db.objectStoreNames.contains("localSouvenirQueue")) {
          const store = db.createObjectStore("localSouvenirQueue", {
            keyPath: "localRedemptionId",
          });
          store.createIndex("by-event", "eventId");
          store.createIndex("by-status", "syncStatus");
        }

        if (!db.objectStoreNames.contains("syncLogs")) {
          const store = db.createObjectStore("syncLogs", {
            keyPath: "id",
          });
          store.createIndex("by-event", "eventId");
        }
      },
    });
  }

  return dbPromise;
}

function qrIndexKey(eventId: string, qrToken: string) {
  return `${eventId}:${qrToken}`;
}

export async function saveOfflineBundle(eventId: string, bundle: OfflineBundle) {
  const db = await getDb();
  const tx = db.transaction(
    ["offlineEvents", "offlineGuests", "qrTokenIndex"],
    "readwrite",
  );

  await tx.objectStore("offlineEvents").put({
    ...bundle.event,
    id: eventId,
    downloadedAt: bundle.downloadedAt,
    lastSyncedAt: null,
  });

  const guestsStore = tx.objectStore("offlineGuests");
  const indexStore = tx.objectStore("qrTokenIndex");

  for (const guest of bundle.guests) {
    const offlineGuest: OfflineGuest = {
      ...guest,
      eventId,
      souvenirStatus: "NOT_REDEEMED",
    };

    await guestsStore.put(offlineGuest);
    await indexStore.put({
      key: qrIndexKey(eventId, guest.qrToken),
      eventId,
      qrToken: guest.qrToken,
      guestId: guest.id,
    });
  }

  await tx.done;
}

export async function getOfflineEvent(eventId: string) {
  const db = await getDb();
  const event = await db.get("offlineEvents", eventId);

  if (!event) {
    return null;
  }

  const guests = await db.getAllFromIndex("offlineGuests", "by-event", eventId);

  return {
    event,
    guests,
  };
}

export async function findGuestByQrToken(eventId: string, qrToken: string) {
  const db = await getDb();
  const indexRecord = await db.get(
    "qrTokenIndex",
    qrIndexKey(eventId, qrToken),
  );

  if (!indexRecord) {
    return null;
  }

  return db.get("offlineGuests", indexRecord.guestId);
}

export async function markGuestCheckedInLocally(
  eventId: string,
  guestId: string,
) {
  const db = await getDb();
  const guest = await db.get("offlineGuests", guestId);

  if (!guest || guest.eventId !== eventId) {
    return null;
  }

  const updatedGuest: OfflineGuest = {
    ...guest,
    checkinStatus: "CHECKED_IN",
  };

  await db.put("offlineGuests", updatedGuest);

  return updatedGuest;
}

export async function markGuestSouvenirRedeemedLocally(
  eventId: string,
  guestId: string,
) {
  const db = await getDb();
  const guest = await db.get("offlineGuests", guestId);

  if (!guest || guest.eventId !== eventId) {
    return null;
  }

  const updatedGuest: OfflineGuest = {
    ...guest,
    souvenirStatus: "REDEEMED",
  };

  await db.put("offlineGuests", updatedGuest);

  return updatedGuest;
}

export async function addPendingCheckin(checkin: LocalCheckin) {
  const db = await getDb();

  await db.put("localCheckinQueue", {
    ...checkin,
    syncStatus: "PENDING",
  });
}

export async function getPendingCheckins(eventId: string) {
  const db = await getDb();
  const checkins = await db.getAllFromIndex(
    "localCheckinQueue",
    "by-event",
    eventId,
  );

  return checkins.filter((checkin) => checkin.syncStatus === "PENDING");
}

export async function getLocalCheckins(eventId: string) {
  const db = await getDb();

  return db.getAllFromIndex("localCheckinQueue", "by-event", eventId);
}

export async function addPendingSouvenirRedemption(
  redemption: LocalSouvenirRedemption,
) {
  const db = await getDb();

  await db.put("localSouvenirQueue", {
    ...redemption,
    syncStatus: "PENDING",
  });
}

export async function getPendingSouvenirRedemptions(eventId: string) {
  const db = await getDb();
  const redemptions = await db.getAllFromIndex(
    "localSouvenirQueue",
    "by-event",
    eventId,
  );

  return redemptions.filter((redemption) => redemption.syncStatus === "PENDING");
}

export async function getLocalSouvenirRedemptions(eventId: string) {
  const db = await getDb();

  return db.getAllFromIndex("localSouvenirQueue", "by-event", eventId);
}

async function updateLocalSouvenirStatus(
  localRedemptionId: string,
  syncStatus: LocalSouvenirRedemption["syncStatus"],
  conflictReason: string | null,
) {
  const db = await getDb();
  const redemption = await db.get("localSouvenirQueue", localRedemptionId);

  if (!redemption) {
    return null;
  }

  const updatedRedemption: LocalSouvenirRedemption = {
    ...redemption,
    syncStatus,
    conflictReason,
  };

  await db.put("localSouvenirQueue", updatedRedemption);

  return updatedRedemption;
}

export async function markSouvenirRedemptionSynced(localRedemptionId: string) {
  return updateLocalSouvenirStatus(localRedemptionId, "SYNCED", null);
}

export async function markSouvenirRedemptionConflict(
  localRedemptionId: string,
  reason: string,
) {
  return updateLocalSouvenirStatus(localRedemptionId, "CONFLICT", reason);
}

export async function markSouvenirRedemptionFailed(
  localRedemptionId: string,
  reason: string,
) {
  return updateLocalSouvenirStatus(localRedemptionId, "FAILED", reason);
}

export async function markCheckinSynced(localCheckinId: string) {
  const db = await getDb();
  const checkin = await db.get("localCheckinQueue", localCheckinId);

  if (!checkin) {
    return null;
  }

  const updatedCheckin: LocalCheckin = {
    ...checkin,
    syncStatus: "SYNCED",
    conflictReason: null,
  };

  await db.put("localCheckinQueue", updatedCheckin);

  return updatedCheckin;
}

export async function markCheckinConflict(
  localCheckinId: string,
  reason: string,
) {
  const db = await getDb();
  const checkin = await db.get("localCheckinQueue", localCheckinId);

  if (!checkin) {
    return null;
  }

  const updatedCheckin: LocalCheckin = {
    ...checkin,
    syncStatus: "CONFLICT",
    conflictReason: reason,
  };

  await db.put("localCheckinQueue", updatedCheckin);

  return updatedCheckin;
}

export async function markCheckinFailed(
  localCheckinId: string,
  reason: string,
) {
  const db = await getDb();
  const checkin = await db.get("localCheckinQueue", localCheckinId);

  if (!checkin) {
    return null;
  }

  const updatedCheckin: LocalCheckin = {
    ...checkin,
    syncStatus: "FAILED",
    conflictReason: reason,
  };

  await db.put("localCheckinQueue", updatedCheckin);

  return updatedCheckin;
}

export async function updateOfflineEventLastSyncedAt(eventId: string) {
  const db = await getDb();
  const event = await db.get("offlineEvents", eventId);

  if (!event) {
    return null;
  }

  const updatedEvent: OfflineEvent = {
    ...event,
    lastSyncedAt: new Date().toISOString(),
  };

  await db.put("offlineEvents", updatedEvent);

  return updatedEvent;
}

export async function clearOfflineEvent(eventId: string) {
  const db = await getDb();
  const tx = db.transaction(
    [
      "offlineEvents",
      "offlineGuests",
      "qrTokenIndex",
      "localCheckinQueue",
      "localSouvenirQueue",
      "syncLogs",
    ],
    "readwrite",
  );

  await tx.objectStore("offlineEvents").delete(eventId);

  const guests = await tx
    .objectStore("offlineGuests")
    .index("by-event")
    .getAllKeys(eventId);
  const qrIndexes = await tx
    .objectStore("qrTokenIndex")
    .index("by-event")
    .getAllKeys(eventId);
  const checkins = await tx
    .objectStore("localCheckinQueue")
    .index("by-event")
    .getAllKeys(eventId);
  const souvenirRedemptions = await tx
    .objectStore("localSouvenirQueue")
    .index("by-event")
    .getAllKeys(eventId);
  const logs = await tx
    .objectStore("syncLogs")
    .index("by-event")
    .getAllKeys(eventId);

  await Promise.all([
    ...guests.map((key) => tx.objectStore("offlineGuests").delete(key)),
    ...qrIndexes.map((key) => tx.objectStore("qrTokenIndex").delete(key)),
    ...checkins.map((key) => tx.objectStore("localCheckinQueue").delete(key)),
    ...souvenirRedemptions.map((key) =>
      tx.objectStore("localSouvenirQueue").delete(key),
    ),
    ...logs.map((key) => tx.objectStore("syncLogs").delete(key)),
  ]);

  await tx.done;
}
