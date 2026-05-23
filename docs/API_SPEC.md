# API Spec

Planned modules:

- Auth
- Events
- Guests
- QR
- Check-ins
- Offline bundle and sync
- Dashboard
- Reports
- Souvenirs

Implemented route groups:

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET/POST /api/events`
- `GET/PATCH/DELETE /api/events/[eventId]`
- `GET/POST /api/events/[eventId]/guests`
- `POST /api/events/[eventId]/guests/import`
- `GET/PATCH/DELETE /api/guests/[id]`
- `GET /api/guests/[id]/qr`
- `GET /api/qr/validate`
- `POST /api/checkins`
- `GET /api/events/[eventId]/offline-bundle`
- `POST /api/events/[eventId]/sync-checkins`
- `GET /api/events/[eventId]/dashboard`
- `GET /api/events/[eventId]/reports/summary`
- `GET /api/events/[eventId]/reports/excel`
- `GET /api/events/[eventId]/reports/pdf`
- `GET /api/events/[eventId]/souvenirs`
- `GET /api/souvenirs/validate`
- `POST /api/souvenirs/redeem`
- `POST /api/events/[eventId]/sync-souvenirs`
