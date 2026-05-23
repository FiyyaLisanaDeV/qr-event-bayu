# Database Schema

The Prisma schema currently includes:

- `User`
- `Event`
- `Guest`
- `Checkin`
- `OfflineDevice`
- `SouvenirRedemption`

Core integrity rules:

- `User.email` is unique.
- `Event.slug` is unique.
- `Guest.qrToken` is unique.
- `Checkin` is unique per `eventId` and `guestId`.
- `SouvenirRedemption` is unique per `eventId` and `guestId`.
- Deleting an event cascades to guests, check-ins, offline devices, and souvenir redemptions.
- Guest lookup is indexed by `eventId` and `qrToken`.
- Souvenir redemption lookup is indexed by `eventId` and `guestId`.

See `../prisma/schema.prisma`.
