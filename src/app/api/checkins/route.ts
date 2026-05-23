import { jsonData, jsonError } from "../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canScanGuests } from "@/lib/permissions";
import { checkRateLimit } from "@/lib/rate-limit";
import { createOnlineCheckin } from "@/services/checkin.service";
import type { CheckinPayload } from "@/types";

export async function POST(request: Request) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canScanGuests(user.role)) {
    return jsonError("You do not have permission to check in guests.", 403);
  }

  const payload = (await request.json().catch(() => null)) as
    | CheckinPayload
    | null;

  if (!payload?.eventId || !payload.qrToken) {
    return jsonError("eventId and qrToken are required.");
  }

  const rateLimitKey = [
    "checkin",
    payload.eventId,
    user.id,
    payload.deviceId?.trim() || request.headers.get("x-forwarded-for") || "unknown",
  ].join(":");
  const rateLimit = checkRateLimit(rateLimitKey, {
    limit: 30,
    windowMs: 60_000,
  });

  if (!rateLimit.allowed) {
    return jsonError("Too many check-in attempts. Please wait a moment.", 429);
  }

  const result = await createOnlineCheckin({
    eventId: payload.eventId,
    qrToken: payload.qrToken.trim(),
    scannedById: user.id,
    gateName: payload.gateName?.trim() || null,
    deviceId: payload.deviceId?.trim() || null,
  });

  if (!result.ok) {
    return jsonError(result.error, result.status);
  }

  return jsonData(result.data, 201);
}
