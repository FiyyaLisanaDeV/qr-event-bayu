import * as XLSX from "xlsx";
import { jsonData, jsonError } from "../../../../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canMutateEvents } from "@/lib/permissions";
import {
  importGuests,
  parseGuestCategory,
  parseRsvpStatus,
  type GuestImportRow,
} from "@/services/guest.service";

type ImportRouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

type RawImportRow = Record<string, unknown>;

const supportedColumns = [
  "name",
  "phone",
  "email",
  "institution",
  "category",
  "tableNumber",
  "companionAllowed",
  "rsvpStatus",
  "notes",
];

function cleanCell(value: unknown) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
}

function normalizeRow(row: RawImportRow, rowNumber: number): GuestImportRow {
  const companionAllowed = Number(cleanCell(row.companionAllowed) || 0);

  return {
    rowNumber,
    name: cleanCell(row.name),
    phone: cleanCell(row.phone) || null,
    email: cleanCell(row.email).toLowerCase() || null,
    institution: cleanCell(row.institution) || null,
    category: parseGuestCategory(cleanCell(row.category)),
    tableNumber: cleanCell(row.tableNumber) || null,
    companionAllowed: Number.isFinite(companionAllowed) ? companionAllowed : 0,
    rsvpStatus: parseRsvpStatus(cleanCell(row.rsvpStatus)),
    notes: cleanCell(row.notes) || null,
  };
}

function parseWorkbook(buffer: ArrayBuffer) {
  const workbook = XLSX.read(buffer, {
    type: "array",
    cellDates: false,
  });
  const firstSheetName = workbook.SheetNames[0];

  if (!firstSheetName) {
    return [];
  }

  const worksheet = workbook.Sheets[firstSheetName];

  return XLSX.utils.sheet_to_json<RawImportRow>(worksheet, {
    defval: "",
    raw: false,
  });
}

export async function POST(request: Request, context: ImportRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canMutateEvents(user.role)) {
    return jsonError("You do not have permission to import guests.", 403);
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return jsonError("Import file is required.");
  }

  const filename = file.name.toLowerCase();

  if (
    !filename.endsWith(".csv") &&
    !filename.endsWith(".xlsx") &&
    !filename.endsWith(".xls")
  ) {
    return jsonError("Only CSV, XLSX, and XLS files are supported.");
  }

  const rows = parseWorkbook(await file.arrayBuffer())
    .filter((row) =>
      supportedColumns.some((column) => cleanCell(row[column]).length > 0),
    )
    .map((row, index) => normalizeRow(row, index + 2));

  const { eventId } = await context.params;
  const summary = await importGuests(eventId, rows);

  if (!summary) {
    return jsonError("Event not found.", 404);
  }

  return jsonData(summary, 201);
}
