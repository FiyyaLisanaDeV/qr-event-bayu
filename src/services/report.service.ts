import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import {
  parseCheckinStatus,
  parseGuestCategory,
} from "@/services/guest.service";

export type ReportFilters = {
  category?: string | null;
  checkinStatus?: string | null;
};

type ReportSummaryGuest = {
  category: string;
  checkinStatus: string;
};

function reportWhere(eventId: string, filters: ReportFilters) {
  return {
    eventId,
    ...(parseGuestCategory(filters.category)
      ? {
          category: parseGuestCategory(filters.category),
        }
      : {}),
    ...(parseCheckinStatus(filters.checkinStatus)
      ? {
          checkinStatus: parseCheckinStatus(filters.checkinStatus),
        }
      : {}),
  };
}

export function buildReportSummary(guests: ReportSummaryGuest[]) {
  const checkedIn = guests.filter(
    (guest) => guest.checkinStatus === "CHECKED_IN",
  ).length;
  const categorySummary = guests.reduce<Record<string, number>>((summary, guest) => {
    summary[guest.category] = (summary[guest.category] ?? 0) + 1;
    return summary;
  }, {});

  return {
    totalGuests: guests.length,
    checkedIn,
    notCheckedIn: guests.length - checkedIn,
    attendanceRate: guests.length ? checkedIn / guests.length : 0,
    categorySummary,
  };
}

export async function getReportData(eventId: string, filters: ReportFilters) {
  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
    select: {
      id: true,
      name: true,
      clientName: true,
      venue: true,
      startDate: true,
    },
  });

  if (!event) {
    return null;
  }

  const guests = await prisma.guest.findMany({
    where: reportWhere(eventId, filters),
    orderBy: {
      name: "asc",
    },
    select: {
      name: true,
      phone: true,
      email: true,
      institution: true,
      category: true,
      tableNumber: true,
      rsvpStatus: true,
      checkinStatus: true,
      checkins: {
        orderBy: {
          checkedInAt: "desc",
        },
        take: 1,
        select: {
          checkedInAt: true,
          gateName: true,
          scannedBy: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  return {
    event: {
      ...event,
      startDate: event.startDate.toISOString(),
    },
    summary: buildReportSummary(guests),
    rows: guests.map((guest) => {
      const checkin = guest.checkins[0];

      return {
        name: guest.name,
        phone: guest.phone,
        email: guest.email,
        institution: guest.institution,
        category: guest.category,
        tableNumber: guest.tableNumber,
        rsvpStatus: guest.rsvpStatus,
        checkinStatus: guest.checkinStatus,
        checkedInAt: checkin?.checkedInAt.toISOString() ?? null,
        gateName: checkin?.gateName ?? null,
        scannedBy: checkin?.scannedBy.name ?? null,
      };
    }),
  };
}

export function createExcelReport(report: NonNullable<Awaited<ReturnType<typeof getReportData>>>) {
  const worksheet = XLSX.utils.json_to_sheet(report.rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");

  return XLSX.write(workbook, {
    type: "buffer",
    bookType: "xlsx",
  }) as Buffer;
}

function escapePdfText(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

export function createSimplePdfReport(
  report: NonNullable<Awaited<ReturnType<typeof getReportData>>>,
) {
  const lines = [
    `Event: ${report.event.name}`,
    `Client: ${report.event.clientName ?? "-"}`,
    `Venue: ${report.event.venue ?? "-"}`,
    `Total guests: ${report.summary.totalGuests}`,
    `Checked in: ${report.summary.checkedIn}`,
    `Not checked in: ${report.summary.notCheckedIn}`,
    `Attendance rate: ${Math.round(report.summary.attendanceRate * 100)}%`,
    "",
    "Category summary:",
    ...Object.entries(report.summary.categorySummary).map(
      ([category, count]) => `${category}: ${count}`,
    ),
  ];

  const content = lines
    .map((line, index) => `BT /F1 11 Tf 50 ${760 - index * 18} Td (${escapePdfText(line)}) Tj ET`)
    .join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    `5 0 obj << /Length ${Buffer.byteLength(content)} >> stream\n${content}\nendstream endobj`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  for (const object of objects) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${object}\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf);
}
