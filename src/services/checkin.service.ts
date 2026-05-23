import {
  CheckinStatus,
  Prisma,
  SyncSource,
  SyncStatus,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type CheckinInput = {
  eventId: string;
  qrToken: string;
  scannedById: string;
  gateName?: string | null;
  deviceId?: string | null;
};

export type OfflineSyncItem = {
  localCheckinId: string;
  eventId: string;
  guestId: string;
  qrToken: string;
  checkedInAt: string;
  gateName?: string | null;
};

export type OfflineSyncResult = {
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

export function validateOfflineSyncItem(eventId: string, item: OfflineSyncItem) {
  if (!item.localCheckinId) {
    return {
      localCheckinId: "unknown",
      reason: "localCheckinId is required.",
    };
  }

  if (item.eventId !== eventId) {
    return {
      localCheckinId: item.localCheckinId,
      reason: "Check-in eventId does not match sync event.",
    };
  }

  const checkedInAt = new Date(item.checkedInAt);

  if (Number.isNaN(checkedInAt.getTime())) {
    return {
      localCheckinId: item.localCheckinId,
      reason: "checkedInAt is invalid.",
    };
  }

  return null;
}

export async function validateQrToken(eventId: string, qrToken: string) {
  const guest = await prisma.guest.findFirst({
    where: {
      eventId,
      qrToken,
    },
    select: {
      id: true,
      eventId: true,
      name: true,
      category: true,
      tableNumber: true,
      companionAllowed: true,
      rsvpStatus: true,
      checkinStatus: true,
      qrToken: true,
      checkins: {
        orderBy: {
          checkedInAt: "desc",
        },
        take: 1,
        select: {
          checkedInAt: true,
          gateName: true,
          deviceId: true,
        },
      },
    },
  });

  if (!guest) {
    return null;
  }

  return {
    ...guest,
    lastCheckin: guest.checkins[0] ?? null,
    checkins: undefined,
  };
}

export async function createOnlineCheckin(input: CheckinInput) {
  const guest = await prisma.guest.findFirst({
    where: {
      eventId: input.eventId,
      qrToken: input.qrToken,
    },
  });

  if (!guest) {
    return {
      ok: false as const,
      status: 404,
      error: "QR token is invalid for this event.",
    };
  }

  if (guest.checkinStatus === CheckinStatus.CHECKED_IN) {
    return {
      ok: false as const,
      status: 409,
      error: "Guest already checked in.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const updatedGuest = await tx.guest.updateMany({
        where: {
          id: guest.id,
          eventId: input.eventId,
          checkinStatus: CheckinStatus.NOT_CHECKED_IN,
        },
        data: {
          checkinStatus: CheckinStatus.CHECKED_IN,
        },
      });

      if (updatedGuest.count !== 1) {
        throw new Error("Guest already checked in.");
      }

      const checkin = await tx.checkin.create({
        data: {
          eventId: input.eventId,
          guestId: guest.id,
          scannedById: input.scannedById,
          gateName: input.gateName,
          deviceId: input.deviceId,
          syncSource: SyncSource.ONLINE,
          syncStatus: SyncStatus.SYNCED,
        },
        include: {
          guest: true,
        },
      });

      return checkin;
    });

    return {
      ok: true as const,
      data: result,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        ok: false as const,
        status: 409,
        error: "Guest already checked in.",
      };
    }

    if (
      error instanceof Error &&
      error.message === "Guest already checked in."
    ) {
      return {
        ok: false as const,
        status: 409,
        error: error.message,
      };
    }

    throw error;
  }
}

export async function syncOfflineCheckins(
  eventId: string,
  scannedById: string,
  deviceId: string,
  checkins: OfflineSyncItem[],
) {
  const result: OfflineSyncResult = {
    synced: [],
    conflicts: [],
    failed: [],
  };

  for (const item of checkins) {
    const validationError = validateOfflineSyncItem(eventId, item);

    if (validationError) {
      result.failed.push(validationError);
      continue;
    }

    const checkedInAt = new Date(item.checkedInAt);

    const guest = await prisma.guest.findFirst({
      where: {
        id: item.guestId,
        eventId,
        qrToken: item.qrToken,
      },
    });

    if (!guest) {
      result.failed.push({
        localCheckinId: item.localCheckinId,
        reason: "Guest or QR token is invalid for this event.",
      });
      continue;
    }

    if (guest.checkinStatus === CheckinStatus.CHECKED_IN) {
      result.conflicts.push({
        localCheckinId: item.localCheckinId,
        reason: "Guest already checked in.",
      });
      continue;
    }

    try {
      await prisma.$transaction(async (tx) => {
        const updatedGuest = await tx.guest.updateMany({
          where: {
            id: guest.id,
            eventId,
            checkinStatus: CheckinStatus.NOT_CHECKED_IN,
          },
          data: {
            checkinStatus: CheckinStatus.CHECKED_IN,
          },
        });

        if (updatedGuest.count !== 1) {
          throw new Error("Guest already checked in.");
        }

        await tx.checkin.create({
          data: {
            eventId,
            guestId: guest.id,
            scannedById,
            gateName: item.gateName ?? null,
            deviceId,
            localCheckinId: item.localCheckinId,
            syncSource: SyncSource.OFFLINE,
            syncStatus: SyncStatus.SYNCED,
            checkedInAt,
          },
        });
      });

      result.synced.push(item.localCheckinId);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        result.conflicts.push({
          localCheckinId: item.localCheckinId,
          reason: "Guest already checked in.",
        });
        continue;
      }

      if (
        error instanceof Error &&
        error.message === "Guest already checked in."
      ) {
        result.conflicts.push({
          localCheckinId: item.localCheckinId,
          reason: error.message,
        });
        continue;
      }

      result.failed.push({
        localCheckinId: item.localCheckinId,
        reason: error instanceof Error ? error.message : "Sync failed.",
      });
    }
  }

  return result;
}
