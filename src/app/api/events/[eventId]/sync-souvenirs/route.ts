import { jsonData, jsonError } from "../../../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canScanGuests } from "@/lib/permissions";
import {
  syncOfflineSouvenirRedemptions,
  type OfflineSouvenirSyncItem,
} from "@/services/souvenir.service";

type SyncSouvenirRouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

type SyncSouvenirPayload = {
  deviceId?: unknown;
  redemptions?: unknown;
};

export async function POST(
  request: Request,
  context: SyncSouvenirRouteContext,
) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canScanGuests(user.role)) {
    return jsonError("You do not have permission to sync souvenirs.", 403);
  }

  const payload = (await request.json().catch(() => null)) as
    | SyncSouvenirPayload
    | null;

  if (!payload?.deviceId || typeof payload.deviceId !== "string") {
    return jsonError("deviceId is required.");
  }

  if (!Array.isArray(payload.redemptions)) {
    return jsonError("redemptions must be an array.");
  }

  const redemptions = payload.redemptions.filter(
    (item): item is OfflineSouvenirSyncItem =>
      Boolean(
        item &&
          typeof item === "object" &&
          "localRedemptionId" in item &&
          "eventId" in item &&
          "guestId" in item &&
          "qrToken" in item &&
          "redeemedAt" in item,
      ),
  );

  const { eventId } = await context.params;
  const result = await syncOfflineSouvenirRedemptions(
    eventId,
    user.id,
    payload.deviceId,
    redemptions,
  );

  return jsonData(result);
}
