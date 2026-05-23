import QRCode from "qrcode";
import { jsonData, jsonError } from "../../../_shared";
import { canManageEvent, getCurrentUserFromSession } from "@/lib/auth";
import { getGuestById } from "@/services/guest.service";

type GuestQrRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, context: GuestQrRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  const { id } = await context.params;
  const guest = await getGuestById(id);

  if (!guest) {
    return jsonError("Guest not found.", 404);
  }

  if (!(await canManageEvent(user, guest.eventId))) {
    return jsonError("You do not have access to this guest QR.", 403);
  }

  const dataUrl = await QRCode.toDataURL(guest.qrToken, {
    errorCorrectionLevel: "M",
    margin: 2,
    scale: 8,
  });

  return jsonData({
    guestId: guest.id,
    guestName: guest.name,
    qrToken: guest.qrToken,
    dataUrl,
  });
}
