import { jsonData, jsonError } from "../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canMutateEvents } from "@/lib/permissions";
import {
  createEvent,
  listEvents,
  normalizeSlug,
  parseEventStatus,
  type EventInput,
} from "@/services/event.service";
import type { EventPayload } from "@/types";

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

export async function GET(request: Request) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  const url = new URL(request.url);
  const status = parseEventStatus(url.searchParams.get("status"));
  const search = url.searchParams.get("search") ?? undefined;

  const events = await listEvents({
    search,
    status,
    userId: user.id,
    role: user.role,
  });

  return jsonData(events);
}

export async function POST(request: Request) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canMutateEvents(user.role)) {
    return jsonError("You do not have permission to create events.", 403);
  }

  const payload = (await request.json().catch(() => null)) as EventPayload | null;

  if (!payload) {
    return jsonError("Invalid JSON payload.");
  }

  const input = parseEventInput(payload);

  if (typeof input === "string") {
    return jsonError(input);
  }

  try {
    const event = await createEvent(input, user.id);

    return jsonData(event, 201);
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
