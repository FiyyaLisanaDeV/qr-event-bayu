import { jsonData, jsonError } from "../../../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canReadReports, canScanGuests } from "@/lib/permissions";
import { getSouvenirSummary } from "@/services/souvenir.service";

type SouvenirSummaryRouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

export async function GET(
  _request: Request,
  context: SouvenirSummaryRouteContext,
) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canReadReports(user.role) && !canScanGuests(user.role)) {
    return jsonError("You do not have permission to read souvenir data.", 403);
  }

  const { eventId } = await context.params;
  const summary = await getSouvenirSummary(eventId);

  if (!summary) {
    return jsonError("Event not found.", 404);
  }

  return jsonData(summary);
}
