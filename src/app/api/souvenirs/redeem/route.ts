import { jsonData, jsonError } from "../../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canScanGuests } from "@/lib/permissions";
import { redeemSouvenir } from "@/services/souvenir.service";
import type { SouvenirRedeemPayload } from "@/types";

export async function POST(request: Request) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canScanGuests(user.role)) {
    return jsonError("You do not have permission to redeem souvenirs.", 403);
  }

  const payload = (await request.json().catch(() => null)) as
    | SouvenirRedeemPayload
    | null;

  if (!payload?.eventId || !payload.qrToken) {
    return jsonError("eventId and qrToken are required.");
  }

  const result = await redeemSouvenir({
    eventId: payload.eventId,
    qrToken: payload.qrToken.trim(),
    scannedById: user.id,
    counterName: payload.counterName?.trim() || null,
    deviceId: payload.deviceId?.trim() || null,
    notes: payload.notes?.trim() || null,
  });

  if (!result.ok) {
    return jsonError(result.error, result.status);
  }

  return jsonData(result.data, 201);
}
