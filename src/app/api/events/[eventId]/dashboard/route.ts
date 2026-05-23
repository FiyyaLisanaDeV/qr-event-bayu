import { jsonData, jsonError } from "../../../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { getEventDashboard } from "@/services/dashboard.service";

type DashboardRouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

export async function GET(_request: Request, context: DashboardRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  const { eventId } = await context.params;
  const dashboard = await getEventDashboard(eventId);

  if (!dashboard) {
    return jsonError("Event not found.", 404);
  }

  return jsonData(dashboard);
}
