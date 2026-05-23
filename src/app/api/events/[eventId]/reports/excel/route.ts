import { jsonError } from "../../../../_shared";
import { getCurrentUserFromSession } from "@/lib/auth";
import { canReadReports } from "@/lib/permissions";
import { createExcelReport, getReportData } from "@/services/report.service";

type ReportRouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

export async function GET(request: Request, context: ReportRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) return jsonError("Unauthenticated.", 401);
  if (!canReadReports(user.role)) {
    return jsonError("You do not have permission to export reports.", 403);
  }

  const url = new URL(request.url);
  const { eventId } = await context.params;
  const report = await getReportData(eventId, {
    category: url.searchParams.get("category"),
    checkinStatus: url.searchParams.get("checkinStatus"),
  });

  if (!report) return jsonError("Event not found.", 404);

  const file = createExcelReport(report);

  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${report.event.name}-attendance.xlsx"`,
    },
  });
}
