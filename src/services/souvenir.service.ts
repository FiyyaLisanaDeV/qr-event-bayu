import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type SouvenirRedeemInput = {
  eventId: string;
  qrToken: string;
  scannedById: string;
  counterName?: string | null;
  deviceId?: string | null;
  notes?: string | null;
};

export type OfflineSouvenirSyncItem = {
  localRedemptionId: string;
  eventId: string;
  guestId: string;
  qrToken: string;
  redeemedAt: string;
  counterName?: string | null;
};

export type OfflineSouvenirSyncResult = {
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

export async function validateSouvenirToken(eventId: string, qrToken: string) {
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
      souvenirRedemptions: {
        orderBy: {
          redeemedAt: "desc",
        },
        take: 1,
        select: {
          redeemedAt: true,
          counterName: true,
          deviceId: true,
          scannedBy: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  if (!guest) {
    return null;
  }

  return {
    ...guest,
    souvenirRedeemed: guest.souvenirRedemptions.length > 0,
    lastSouvenirRedemption: guest.souvenirRedemptions[0] ?? null,
    souvenirRedemptions: undefined,
  };
}

export async function redeemSouvenir(input: SouvenirRedeemInput) {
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

  const existingRedemption = await prisma.souvenirRedemption.findUnique({
    where: {
      eventId_guestId: {
        eventId: input.eventId,
        guestId: guest.id,
      },
    },
    select: {
      redeemedAt: true,
      counterName: true,
    },
  });

  if (existingRedemption) {
    return {
      ok: false as const,
      status: 409,
      error: "Souvenir already redeemed for this guest.",
    };
  }

  try {
    const redemption = await prisma.souvenirRedemption.create({
      data: {
        eventId: input.eventId,
        guestId: guest.id,
        scannedById: input.scannedById,
        counterName: input.counterName,
        deviceId: input.deviceId,
        notes: input.notes,
      },
      include: {
        guest: true,
        scannedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return {
      ok: true as const,
      data: redemption,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        ok: false as const,
        status: 409,
        error: "Souvenir already redeemed for this guest.",
      };
    }

    throw error;
  }
}

export async function getSouvenirSummary(eventId: string) {
  const [event, totalGuests, redeemedCount, latestRedemptions] =
    await Promise.all([
      prisma.event.findUnique({
        where: {
          id: eventId,
        },
        select: {
          id: true,
          name: true,
        },
      }),
      prisma.guest.count({
        where: {
          eventId,
        },
      }),
      prisma.souvenirRedemption.count({
        where: {
          eventId,
        },
      }),
      prisma.souvenirRedemption.findMany({
        where: {
          eventId,
        },
        orderBy: {
          redeemedAt: "desc",
        },
        take: 10,
        select: {
          id: true,
          redeemedAt: true,
          counterName: true,
          deviceId: true,
          guest: {
            select: {
              name: true,
              category: true,
              tableNumber: true,
            },
          },
          scannedBy: {
            select: {
              name: true,
            },
          },
        },
      }),
    ]);

  if (!event) {
    return null;
  }

  return {
    event,
    totals: {
      totalGuests,
      redeemedCount,
      notRedeemedCount: totalGuests - redeemedCount,
      redemptionRate: totalGuests ? redeemedCount / totalGuests : 0,
    },
    latestRedemptions: latestRedemptions.map((redemption) => ({
      ...redemption,
      redeemedAt: redemption.redeemedAt.toISOString(),
    })),
  };
}

export async function syncOfflineSouvenirRedemptions(
  eventId: string,
  scannedById: string,
  deviceId: string,
  redemptions: OfflineSouvenirSyncItem[],
) {
  const result: OfflineSouvenirSyncResult = {
    synced: [],
    conflicts: [],
    failed: [],
  };

  for (const item of redemptions) {
    if (!item.localRedemptionId) {
      result.failed.push({
        localRedemptionId: "unknown",
        reason: "localRedemptionId is required.",
      });
      continue;
    }

    if (item.eventId !== eventId) {
      result.failed.push({
        localRedemptionId: item.localRedemptionId,
        reason: "Redemption eventId does not match sync event.",
      });
      continue;
    }

    const redeemedAt = new Date(item.redeemedAt);

    if (Number.isNaN(redeemedAt.getTime())) {
      result.failed.push({
        localRedemptionId: item.localRedemptionId,
        reason: "redeemedAt is invalid.",
      });
      continue;
    }

    const guest = await prisma.guest.findFirst({
      where: {
        id: item.guestId,
        eventId,
        qrToken: item.qrToken,
      },
      select: {
        id: true,
      },
    });

    if (!guest) {
      result.failed.push({
        localRedemptionId: item.localRedemptionId,
        reason: "Guest or QR token is invalid for this event.",
      });
      continue;
    }

    try {
      await prisma.souvenirRedemption.create({
        data: {
          eventId,
          guestId: guest.id,
          scannedById,
          counterName: item.counterName ?? null,
          deviceId,
          redeemedAt,
        },
      });

      result.synced.push(item.localRedemptionId);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        result.conflicts.push({
          localRedemptionId: item.localRedemptionId,
          reason: "Souvenir already redeemed for this guest.",
        });
        continue;
      }

      result.failed.push({
        localRedemptionId: item.localRedemptionId,
        reason: error instanceof Error ? error.message : "Sync failed.",
      });
    }
  }

  return result;
}
