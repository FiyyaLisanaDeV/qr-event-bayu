import { EventStatus, type Event } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { normalizeSlug } from "@/lib/slug";
import type { AppRole } from "@/lib/permissions";

export type EventListFilters = {
  search?: string;
  status?: EventStatus;
  userId: string;
  role: AppRole;
};

export type EventInput = {
  name: string;
  slug: string;
  clientName?: string | null;
  venue?: string | null;
  address?: string | null;
  description?: string | null;
  startDate: Date;
  endDate?: Date | null;
  status?: EventStatus;
};

export type EventListItem = Pick<
  Event,
  | "id"
  | "name"
  | "slug"
  | "clientName"
  | "venue"
  | "startDate"
  | "endDate"
  | "status"
  | "ownerId"
  | "createdAt"
  | "updatedAt"
>;

export { normalizeSlug };

export function parseEventStatus(value: unknown): EventStatus | undefined {
  if (
    typeof value === "string" &&
    Object.values(EventStatus).includes(value as EventStatus)
  ) {
    return value as EventStatus;
  }

  return undefined;
}

function eventAccessWhere(userId: string, role: AppRole) {
  if (role === "SUPER_ADMIN") {
    return {};
  }

  return {
    ownerId: userId,
  };
}

export async function listEvents(filters: EventListFilters) {
  const search = filters.search?.trim();

  return prisma.event.findMany({
    where: {
      ...eventAccessWhere(filters.userId, filters.role),
      ...(filters.status
        ? {
            status: filters.status,
          }
        : {}),
      ...(search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                clientName: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    },
    orderBy: {
      startDate: "desc",
    },
  });
}

export async function getEventById(
  eventId: string,
  userId: string,
  role: AppRole,
) {
  return prisma.event.findFirst({
    where: {
      id: eventId,
      ...eventAccessWhere(userId, role),
    },
  });
}

export async function createEvent(input: EventInput, ownerId: string) {
  return prisma.event.create({
    data: {
      ...input,
      ownerId,
      status: input.status ?? EventStatus.DRAFT,
    },
  });
}

export async function updateEvent(
  eventId: string,
  input: EventInput,
  userId: string,
  role: AppRole,
) {
  const existingEvent = await getEventById(eventId, userId, role);

  if (!existingEvent) {
    return null;
  }

  return prisma.event.update({
    where: {
      id: eventId,
    },
    data: input,
  });
}

export async function deleteEvent(
  eventId: string,
  userId: string,
  role: AppRole,
) {
  const existingEvent = await getEventById(eventId, userId, role);

  if (!existingEvent) {
    return null;
  }

  return prisma.event.delete({
    where: {
      id: eventId,
    },
  });
}
