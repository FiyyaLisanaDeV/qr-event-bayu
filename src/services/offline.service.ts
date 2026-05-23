import { prisma } from "@/lib/prisma";

export async function getOfflineBundle(eventId: string) {
  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
    select: {
      id: true,
      name: true,
      startDate: true,
      venue: true,
      guests: {
        orderBy: {
          name: "asc",
        },
        select: {
          id: true,
          name: true,
          category: true,
          qrToken: true,
          tableNumber: true,
          companionAllowed: true,
          rsvpStatus: true,
          checkinStatus: true,
        },
      },
    },
  });

  if (!event) {
    return null;
  }

  return {
    event: {
      id: event.id,
      name: event.name,
      startDate: event.startDate.toISOString(),
      venue: event.venue,
    },
    guests: event.guests,
    downloadedAt: new Date().toISOString(),
  };
}
