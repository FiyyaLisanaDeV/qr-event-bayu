import { jsonData, jsonError } from "../../_shared";
import { canManageEvent, getCurrentUserFromSession } from "@/lib/auth";
import { canMutateEvents } from "@/lib/permissions";
import {
  deleteGuest,
  getGuestById,
  parseGuestCategory,
  parseRsvpStatus,
  updateGuest,
  type GuestInput,
} from "@/services/guest.service";
import type { GuestPayload } from "@/types";

type GuestRouteContext = {
  params: Promise<{
    id: string;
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

export async function GET(_request: Request, context: GuestRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  const { id } = await context.params;
  const guest = await getGuestById(id);

  if (!guest) {
    return jsonError("Guest not found.", 404);
  }

  if (!(await canManageEvent(user, guest.eventId)) && user.role !== "SCANNER_STAFF") {
    return jsonError("You do not have access to this guest.", 403);
  }

  return jsonData(guest);
}

export async function PATCH(request: Request, context: GuestRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canMutateEvents(user.role)) {
    return jsonError("You do not have permission to update guests.", 403);
  }

  const payload = (await request.json().catch(() => null)) as GuestPayload | null;

  if (!payload) {
    return jsonError("Invalid JSON payload.");
  }

  const input = parseGuestInput(payload);

  if (typeof input === "string") {
    return jsonError(input);
  }

  const { id } = await context.params;
  const existingGuest = await getGuestById(id);

  if (!existingGuest) {
    return jsonError("Guest not found.", 404);
  }

  if (!(await canManageEvent(user, existingGuest.eventId))) {
    return jsonError("You do not have access to mutate this guest.", 403);
  }

  const guest = await updateGuest(id, input);

  if (!guest) {
    return jsonError("Guest not found.", 404);
  }

  return jsonData(guest);
}

export async function DELETE(_request: Request, context: GuestRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canMutateEvents(user.role)) {
    return jsonError("You do not have permission to delete guests.", 403);
  }

  const { id } = await context.params;
  const existingGuest = await getGuestById(id);

  if (!existingGuest) {
    return jsonError("Guest not found.", 404);
  }

  if (!(await canManageEvent(user, existingGuest.eventId))) {
    return jsonError("You do not have access to mutate this guest.", 403);
  }

  const guest = await deleteGuest(id);

  if (!guest) {
    return jsonError("Guest not found.", 404);
  }

  return jsonData(guest);
}
