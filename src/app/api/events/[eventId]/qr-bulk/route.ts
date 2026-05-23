import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { jsonError } from "../../../_shared";
import { canManageEvent, getCurrentUserFromSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type BulkQrRouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

function escapeHtml(value: string | null | undefined) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function GET(_request: Request, context: BulkQrRouteContext) {
  const user = await getCurrentUserFromSession();

  if (!user) {
    return jsonError("Unauthenticated.", 401);
  }

  const { eventId } = await context.params;

  if (!(await canManageEvent(user, eventId))) {
    return jsonError("You do not have access to this event QR export.", 403);
  }

  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
    select: {
      name: true,
      venue: true,
      startDate: true,
      guests: {
        orderBy: {
          name: "asc",
        },
        select: {
          id: true,
          name: true,
          category: true,
          tableNumber: true,
          qrToken: true,
        },
      },
    },
  });

  if (!event) {
    return jsonError("Event not found.", 404);
  }

  const qrCards = await Promise.all(
    event.guests.map(async (guest) => {
      const dataUrl = await QRCode.toDataURL(guest.qrToken, {
        errorCorrectionLevel: "M",
        margin: 2,
        scale: 6,
      });

      return `
        <article class="card" id="${escapeHtml(guest.id)}">
          <img src="${dataUrl}" alt="QR code for ${escapeHtml(guest.name)}" />
          <h2>${escapeHtml(guest.name)}</h2>
          <p class="meta">${escapeHtml(guest.category)}${
            guest.tableNumber ? ` · Table ${escapeHtml(guest.tableNumber)}` : ""
          }</p>
          <p class="token">${escapeHtml(guest.qrToken)}</p>
        </article>
      `;
    }),
  );

  const html = `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(event.name)} - Bulk QR</title>
    <style>
      * { box-sizing: border-box; }
      body { font-family: Arial, sans-serif; margin: 24px; color: #0f172a; }
      header { align-items: flex-start; display: flex; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
      h1 { font-size: 24px; margin: 0 0 6px; }
      .event-meta { color: #475569; font-size: 13px; margin: 0; }
      button { background: #020617; border: 0; border-radius: 6px; color: white; cursor: pointer; font-weight: 700; height: 40px; padding: 0 16px; }
      .grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
      .card { border: 1px solid #cbd5e1; border-radius: 8px; break-inside: avoid; padding: 16px; text-align: center; }
      img { height: 160px; width: 160px; }
      h2 { font-size: 16px; margin: 10px 0 4px; }
      .meta { color: #475569; font-size: 12px; margin: 0 0 8px; }
      .token { color: #334155; font-family: Consolas, monospace; font-size: 10px; overflow-wrap: anywhere; }
      @media print {
        body { margin: 10mm; }
        button { display: none; }
        .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .card { page-break-inside: avoid; }
      }
    </style>
  </head>
  <body>
    <header>
      <div>
        <h1>${escapeHtml(event.name)}</h1>
        <p class="event-meta">${escapeHtml(event.venue)} · ${escapeHtml(
          event.startDate.toISOString().slice(0, 10),
        )} · ${event.guests.length} guests</p>
      </div>
      <button type="button" onclick="window.print()">Print / Save PDF</button>
    </header>
    <main class="grid">${qrCards.join("")}</main>
  </body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
