import { jsonData, jsonError } from "../../../_shared";
import { canManageEvent, getCurrentUserFromSession } from "@/lib/auth";
import { canMutateEvents } from "@/lib/permissions";
import {
  createGuest,
  listGuests,
  parseCheckinStatus,
  parseGuestCategory,
  parseRsvpStatus,
  type GuestInput,
} from "@/services/guest.service";
import type { GuestPayload } from "@/types";

type GuestsRouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

function parseGuestInput(payload: GuestPayload): GuestInput | string {
  const name = payload.name?.trim();
  const category = parseGuestCategory(payload.category);
  const rsvpStatus = parseRsvpStatus(payload.rsvpStatus);
  const companionAllowed = Number(payload.companionAllowed ?? 0);

  if (!name) {
    return "Guest name is required.";
  }

  if (!Number.isInteger(companionAllowed) || companionAllowed < 0) {
    return "Companion allowed must be a non-negative integer.";
  }

  return {
    name,
    phone: payload.phone?.trim() || null,
    email: payload.email?.trim().toLowerCase() || null,
    institution: payload.institution?.trim() || null,
    category,
    tableNumber: payload.tableNumber?.trim() || null,
    companionAllowed,
    rsvpStatus,
    notes: payload.notes?.trim() || null,
  };
}

export async function GET(request: Request, context: GuestsRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  const { eventId } = await context.params;

  if (!(await canManageEvent(user, eventId)) && user.role !== "SCANNER_STAFF") {
    return jsonError("You do not have access to this event.", 403);
  }

  const url = new URL(request.url);
  const guests = await listGuests({
    eventId,
    search: url.searchParams.get("search") ?? undefined,
    category: parseGuestCategory(url.searchParams.get("category")),
    rsvpStatus: parseRsvpStatus(url.searchParams.get("rsvpStatus")),
    checkinStatus: parseCheckinStatus(url.searchParams.get("checkinStatus")),
  });

  return jsonData(guests);
}

export async function POST(request: Request, context: GuestsRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canMutateEvents(user.role)) {
    return jsonError("You do not have permission to create guests.", 403);
  }

  const payload = (await request.json().catch(() => null)) as GuestPayload | null;

  if (!payload) {
    return jsonError("Invalid JSON payload.");
  }

  const input = parseGuestInput(payload);

  if (typeof input === "string") {
    return jsonError(input);
  }

  const { eventId } = await context.params;

  if (!(await canManageEvent(user, eventId))) {
    return jsonError("You do not have access to mutate this event.", 403);
  }

  const guest = await createGuest(eventId, input);

  if (!guest) {
    return jsonError("Event not found.", 404);
  }

  return jsonData(guest, 201);
}
