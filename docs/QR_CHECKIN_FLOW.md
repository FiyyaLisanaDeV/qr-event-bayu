# QR Check-in Flow

1. Generate one unique QR token per guest.
2. QR code stores only the token.
3. Scanner validates token against the selected event.
4. Check-in records gate, device, staff, and timestamp.
5. Offline scans are synced when internet returns.

Online check-in:

1. Scanner reads QR content.
2. QR content is treated as `qrToken`.
3. API validates `qrToken` and `eventId`.
4. If valid and not checked in, staff clicks Check in.
5. Server creates `Checkin` and updates `Guest.checkinStatus`.

Offline check-in:

1. Scanner reads QR content.
2. Browser looks up `qrToken` in IndexedDB.
3. If valid and not locally checked in, staff clicks Check in.
4. Browser marks guest checked in locally.
5. Browser writes a `PENDING` local check-in.
6. Sync later sends pending items to the server.
