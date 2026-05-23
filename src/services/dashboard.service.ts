import { CheckinStatus, RsvpStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

type DashboardCategoryItem = {
  category: string;
  checkinStatus: string;
  _count: number;
};

export function buildAttendanceTotals(input: {
  totalGuests: number;
  confirmedRsvp: number;
  checkedInGuests: number;
  vipTotal: number;
  vipCheckedIn: number;
}) {
  return {
    totalGuests: input.totalGuests,
    confirmedRsvp: input.confirmedRsvp,
    checkedInGuests: input.checkedInGuests,
    notCheckedInGuests: input.totalGuests - input.checkedInGuests,
    attendanceRate: input.totalGuests
      ? input.checkedInGuests / input.totalGuests
      : 0,
    vipTotal: input.vipTotal,
    vipCheckedIn: input.vipCheckedIn,
  };
}

export function buildCategorySummary(items: DashboardCategoryItem[]) {
  return items.reduce<Record<string, { total: number; checkedIn: number }>>(
    (summary, item) => {
      const current = summary[item.category] ?? {
        total: 0,
        checkedIn: 0,
      };
      current.total += item._count;

      if (item.checkinStatus === CheckinStatus.CHECKED_IN) {
        current.checkedIn += item._count;
      }

      summary[item.category] = current;
      return summary;
    },
    {},
  );
}

export async function getEventDashboard(eventId: string) {
  const [
    event,
    totalGuests,
    confirmedRsvp,
    checkedInGuests,
    vipTotal,
    vipCheckedIn,
    guestsByCategory,
    latestCheckins,
  ] = await Promise.all([
    prisma.event.findUnique({
      where: {
        id: eventId,
      },
      select: {
        id: true,
        name: true,
        venue: true,
        startDate: true,
      },
    }),
    prisma.guest.count({
      where: {
        eventId,
      },
    }),
    prisma.guest.count({
      where: {
        eventId,
        rsvpStatus: RsvpStatus.CONFIRMED,
      },
    }),
    prisma.guest.count({
      where: {
        eventId,
        checkinStatus: CheckinStatus.CHECKED_IN,
      },
    }),
    prisma.guest.count({
      where: {
        eventId,
        category: {
          in: ["VIP", "VVIP"],
        },
      },
    }),
    prisma.guest.count({
      where: {
        eventId,
        category: {
          in: ["VIP", "VVIP"],
        },
        checkinStatus: CheckinStatus.CHECKED_IN,
      },
    }),
    prisma.guest.groupBy({
      by: ["category", "checkinStatus"],
      where: {
        eventId,
      },
      _count: true,
    }),
    prisma.checkin.findMany({
      where: {
        eventId,
      },
      orderBy: {
        checkedInAt: "desc",
      },
      take: 10,
      select: {
        id: true,
        checkedInAt: true,
        gateName: true,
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
    event: {
      ...event,
      startDate: event.startDate.toISOString(),
    },
    totals: buildAttendanceTotals({
      totalGuests,
      confirmedRsvp,
      checkedInGuests,
      vipTotal,
      vipCheckedIn,
    }),
    categorySummary: buildCategorySummary(guestsByCategory),
    latestCheckins: latestCheckins.map((checkin) => ({
      ...checkin,
      checkedInAt: checkin.checkedInAt.toISOString(),
    })),
  };
}
