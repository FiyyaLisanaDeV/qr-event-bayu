import { jsonData, jsonError } from "../../../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canScanGuests } from "@/lib/permissions";
import { getOfflineBundle } from "@/services/offline.service";

type OfflineBundleRouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

export async function GET(_request: Request, context: OfflineBundleRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  if (!canScanGuests(user.role)) {
    return jsonError("You do not have permission to download offline data.", 403);
  }

  const { eventId } = await context.params;
  const bundle = await getOfflineBundle(eventId);

  if (!bundle) {
    return jsonError("Event not found.", 404);
  }

  return jsonData(bundle);
}
