import { jsonData, jsonError } from "../../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canMutateEvents } from "@/lib/permissions";
import {
  deleteEvent,
  getEventById,
  normalizeSlug,
  parseEventStatus,
  updateEvent,
  type EventInput,
} from "@/services/event.service";
import type { EventPayload } from "@/types";

type EventRouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

function parseEventInput(payload: EventPayload): EventInput | string {
  const name = payload.name?.trim();
  const startDate = new Date(payload.startDate);
  const endDate = payload.endDate ? new Date(payload.endDate) : null;
  const status = parseEventStatus(payload.status);
  const slug = normalizeSlug(payload.slug || name || "");

  if (!name) {
    return "Event name is required.";
  }

  if (!slug) {
    return "Event slug is required.";
  }

  if (Number.isNaN(startDate.getTime())) {
    return "Valid startDate is required.";
  }

  if (payload.endDate && Number.isNaN(endDate?.getTime())) {
    return "endDate must be a valid date.";
  }

  return {
    name,
    slug,
    clientName: payload.clientName?.trim() || null,
    venue: payload.venue?.trim() || null,
    address: payload.address?.trim() || null,
    description: payload.description?.trim() || null,
    startDate,
    endDate,
    status,
  };
}

export async function GET(_request: Request, context: EventRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  const { eventId } = await context.params;
  const event = await getEventById(eventId, user.id, user.role);

  if (!event) {
    return jsonError("Event not found.", 404);
  }

  return jsonData(event);
}

export async function PATCH(request: Request, context: EventRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canMutateEvents(user.role)) {
    return jsonError("You do not have permission to update events.", 403);
  }

  const payload = (await request.json().catch(() => null)) as EventPayload | null;

  if (!payload) {
    return jsonError("Invalid JSON payload.");
  }

  const input = parseEventInput(payload);

  if (typeof input === "string") {
    return jsonError(input);
  }

  const { eventId } = await context.params;

  try {
    const event = await updateEvent(eventId, input, user.id, user.role);

    if (!event) {
      return jsonError("Event not found.", 404);
    }

    return jsonData(event);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.toLowerCase().includes("unique")
    ) {
      return jsonError("Event slug must be unique.", 409);
    }

    throw error;
  }
}

export async function DELETE(_request: Request, context: EventRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canMutateEvents(user.role)) {
    return jsonError("You do not have permission to delete events.", 403);
  }

  const { eventId } = await context.params;
  const event = await deleteEvent(eventId, user.id, user.role);

  if (!event) {
    return jsonError("Event not found.", 404);
  }

  return jsonData(event);
}
