# Business Rules

- QR contains only `qrToken`.
- A guest can check in only once per event.
- A guest can redeem souvenir only once per event.
- Offline check-ins are queued locally and synced later.
- Duplicate server check-ins become conflicts.

Implemented safeguards:

- Unique `Guest.qrToken`.
- Unique `Checkin` per `eventId` and `guestId`.
- Unique `SouvenirRedemption` per `eventId` and `guestId`.
- Online check-in uses a transaction.
- Souvenir counter rejects duplicate QR redemption.
- Offline souvenir redemptions are queued locally and synced later.
- Souvenir sync returns conflicts when another device already redeemed the same guest.
- Offline sync processes every item and returns `synced`, `conflicts`, and `failed`.
- Import rejects rows without `name`.
- Import warns duplicate phone/email within the event.
- QR API returns QR generated from `qrToken` only.
