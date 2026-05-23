import { jsonData, jsonError } from "../../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canScanGuests } from "@/lib/permissions";
import { validateSouvenirToken } from "@/services/souvenir.service";

export async function GET(request: Request) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canScanGuests(user.role)) {
    return jsonError("You do not have permission to scan souvenirs.", 403);
  }

  const url = new URL(request.url);
  const eventId = url.searchParams.get("eventId");
  const token = url.searchParams.get("token")?.trim();

  if (!eventId || !token) {
    return jsonError("eventId and token are required.");
  }

  const guest = await validateSouvenirToken(eventId, token);

  if (!guest) {
    return jsonError("QR token is invalid for this event.", 404);
  }

  return jsonData(guest);
}
