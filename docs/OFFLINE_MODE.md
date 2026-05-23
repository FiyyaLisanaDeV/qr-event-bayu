# Offline Mode

Offline mode uses IndexedDB for:

- Downloaded event data
- Minimal guest records
- QR token index
- Local pending check-in queue
- Local pending souvenir redemption queue
- Sync logs

Operational flow:

1. Open `/events/[id]/offline` while online.
2. Click `Download Offline Data`.
3. The browser stores minimal event and guest data in IndexedDB.
4. Open `/events/[id]/scanner`.
5. If the browser is offline, scanner validation uses IndexedDB.
6. Offline check-in updates the local guest and appends to `localCheckinQueue`.
7. Open `/events/[id]/souvenirs` for offline souvenir redemption if needed.
8. Offline souvenir redemption updates the local guest and appends to `localSouvenirQueue`.
9. When internet is available, open offline page and click `Sync Now`.

Sync behavior:

- Check-ins are sent to `POST /api/events/[eventId]/sync-checkins`.
- Souvenir redemptions are sent to `POST /api/events/[eventId]/sync-souvenirs`.
- Valid items become `SYNCED`.
- Duplicate items from another device become `CONFLICT`.
- Invalid or rejected items become `FAILED`.

Stored guest fields are intentionally minimal:

- `id`
- `name`
- `category`
- `qrToken`
- `tableNumber`
- `companionAllowed`
- `rsvpStatus`
- `checkinStatus`
- `souvenirStatus`
