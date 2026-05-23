import {
  CheckinStatus,
  GuestCategory,
  Prisma,
  RsvpStatus,
  type Guest,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { createGuestQrToken } from "@/lib/qr";

export type GuestListFilters = {
  eventId: string;
  search?: string;
  category?: GuestCategory;
  rsvpStatus?: RsvpStatus;
  checkinStatus?: CheckinStatus;
};

export type GuestInput = {
  name: string;
  phone?: string | null;
  email?: string | null;
  institution?: string | null;
  category?: GuestCategory;
  tableNumber?: string | null;
  companionAllowed?: number;
  rsvpStatus?: RsvpStatus;
  notes?: string | null;
};

export type GuestImportRow = GuestInput & {
  rowNumber: number;
};

export type GuestImportWarning = {
  rowNumber: number;
  message: string;
};

export type GuestImportSummary = {
  totalRows: number;
  importedRows: number;
  skippedRows: number;
  warnings: GuestImportWarning[];
};

export type GuestListItem = Pick<
  Guest,
  | "id"
  | "eventId"
  | "name"
  | "phone"
  | "email"
  | "institution"
  | "category"
  | "tableNumber"
  | "companionAllowed"
  | "rsvpStatus"
  | "checkinStatus"
  | "qrToken"
  | "notes"
  | "createdAt"
  | "updatedAt"
>;

export function parseGuestCategory(value: unknown): GuestCategory | undefined {
  if (
    typeof value === "string" &&
    Object.values(GuestCategory).includes(value as GuestCategory)
  ) {
    return value as GuestCategory;
  }

  return undefined;
}

export function parseRsvpStatus(value: unknown): RsvpStatus | undefined {
  if (
    typeof value === "string" &&
    Object.values(RsvpStatus).includes(value as RsvpStatus)
  ) {
    return value as RsvpStatus;
  }

  return undefined;
}

export function parseCheckinStatus(value: unknown): CheckinStatus | undefined {
  if (
    typeof value === "string" &&
    Object.values(CheckinStatus).includes(value as CheckinStatus)
  ) {
    return value as CheckinStatus;
  }

  return undefined;
}

export async function listGuests(filters: GuestListFilters) {
  const search = filters.search?.trim();

  return prisma.guest.findMany({
    where: {
      eventId: filters.eventId,
      ...(filters.category
        ? {
            category: filters.category,
          }
        : {}),
      ...(filters.rsvpStatus
        ? {
            rsvpStatus: filters.rsvpStatus,
          }
        : {}),
      ...(filters.checkinStatus
        ? {
            checkinStatus: filters.checkinStatus,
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
                phone: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                email: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                institution: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    },
    orderBy: {
      name: "asc",
    },
  });
}

export async function getGuestById(guestId: string) {
  return prisma.guest.findUnique({
    where: {
      id: guestId,
    },
  });
}

export async function createGuest(eventId: string, input: GuestInput) {
  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
    select: {
      slug: true,
    },
  });

  if (!event) {
    return null;
  }

  return prisma.guest.create({
    data: {
      eventId,
      name: input.name,
      phone: input.phone,
      email: input.email,
      institution: input.institution,
      category: input.category ?? GuestCategory.REGULAR,
      tableNumber: input.tableNumber,
      companionAllowed: input.companionAllowed ?? 0,
      rsvpStatus: input.rsvpStatus ?? RsvpStatus.INVITED,
      notes: input.notes,
      qrToken: createGuestQrToken(event.slug),
    },
  });
}

export async function updateGuest(guestId: string, input: GuestInput) {
  const guest = await getGuestById(guestId);

  if (!guest) {
    return null;
  }

  return prisma.guest.update({
    where: {
      id: guestId,
    },
    data: {
      name: input.name,
      phone: input.phone,
      email: input.email,
      institution: input.institution,
      category: input.category ?? GuestCategory.REGULAR,
      tableNumber: input.tableNumber,
      companionAllowed: input.companionAllowed ?? 0,
      rsvpStatus: input.rsvpStatus ?? RsvpStatus.INVITED,
      notes: input.notes,
    },
  });
}

export async function deleteGuest(guestId: string) {
  const guest = await getGuestById(guestId);

  if (!guest) {
    return null;
  }

  return prisma.guest.delete({
    where: {
      id: guestId,
    },
  });
}

export async function importGuests(eventId: string, rows: GuestImportRow[]) {
  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
    select: {
      slug: true,
    },
  });

  if (!event) {
    return null;
  }

  const warnings: GuestImportWarning[] = [];
  const validRows = rows.filter((row) => {
    if (!row.name.trim()) {
      warnings.push({
        rowNumber: row.rowNumber,
        message: "Guest name is required.",
      });
      return false;
    }

    return true;
  });

  const phones = validRows
    .map((row) => row.phone)
    .filter((phone): phone is string => Boolean(phone));
  const emails = validRows
    .map((row) => row.email)
    .filter((email): email is string => Boolean(email));

  const duplicateConditions: Prisma.GuestWhereInput[] = [];

  if (phones.length) {
    duplicateConditions.push({
      phone: {
        in: phones,
      },
    });
  }

  if (emails.length) {
    duplicateConditions.push({
      email: {
        in: emails,
      },
    });
  }

  const existingDuplicates = duplicateConditions.length
    ? await prisma.guest.findMany({
        where: {
          eventId,
          OR: duplicateConditions,
        },
        select: {
          phone: true,
          email: true,
        },
      })
    : [];

  validRows.forEach((row) => {
    if (
      row.phone &&
      existingDuplicates.some((guest) => guest.phone === row.phone)
    ) {
      warnings.push({
        rowNumber: row.rowNumber,
        message: `Phone ${row.phone} already exists in this event.`,
      });
    }

    if (
      row.email &&
      existingDuplicates.some((guest) => guest.email === row.email)
    ) {
      warnings.push({
        rowNumber: row.rowNumber,
        message: `Email ${row.email} already exists in this event.`,
      });
    }
  });

  const seenPhones = new Map<string, number>();
  const seenEmails = new Map<string, number>();

  validRows.forEach((row) => {
    if (row.phone) {
      const firstRow = seenPhones.get(row.phone);

      if (firstRow) {
        warnings.push({
          rowNumber: row.rowNumber,
          message: `Phone duplicates row ${firstRow}.`,
        });
      } else {
        seenPhones.set(row.phone, row.rowNumber);
      }
    }

    if (row.email) {
      const firstRow = seenEmails.get(row.email);

      if (firstRow) {
        warnings.push({
          rowNumber: row.rowNumber,
          message: `Email duplicates row ${firstRow}.`,
        });
      } else {
        seenEmails.set(row.email, row.rowNumber);
      }
    }
  });

  if (validRows.length > 0) {
    await prisma.guest.createMany({
      data: validRows.map((row) => ({
        eventId,
        name: row.name,
        phone: row.phone,
        email: row.email,
        institution: row.institution,
        category: row.category ?? GuestCategory.REGULAR,
        tableNumber: row.tableNumber,
        companionAllowed: row.companionAllowed ?? 0,
        rsvpStatus: row.rsvpStatus ?? RsvpStatus.INVITED,
        notes: row.notes,
        qrToken: createGuestQrToken(event.slug),
      })),
    });
  }

  return {
    totalRows: rows.length,
    importedRows: validRows.length,
    skippedRows: rows.length - validRows.length,
    warnings,
  } satisfies GuestImportSummary;
}
