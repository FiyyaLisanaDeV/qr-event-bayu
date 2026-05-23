import { jsonData, jsonError } from "../../../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canScanGuests } from "@/lib/permissions";
import {
  syncOfflineCheckins,
  type OfflineSyncItem,
} from "@/services/checkin.service";

type SyncRouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

type SyncPayload = {
  deviceId?: unknown;
  checkins?: unknown;
};

export async function POST(request: Request, context: SyncRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canScanGuests(user.role)) {
    return jsonError("You do not have permission to sync check-ins.", 403);
  }

  const payload = (await request.json().catch(() => null)) as SyncPayload | null;

  if (!payload || typeof payload.deviceId !== "string") {
    return jsonError("deviceId is required.");
  }

  if (!Array.isArray(payload.checkins)) {
    return jsonError("checkins must be an array.");
  }

  const checkins = payload.checkins.filter(
    (item): item is OfflineSyncItem =>
      typeof item === "object" &&
      item !== null &&
      "localCheckinId" in item &&
      "eventId" in item &&
      "guestId" in item &&
      "qrToken" in item &&
      "checkedInAt" in item,
  );

  const { eventId } = await context.params;
  const result = await syncOfflineCheckins(
    eventId,
    user.id,
    payload.deviceId,
    checkins,
  );

  return jsonData(result);
}
