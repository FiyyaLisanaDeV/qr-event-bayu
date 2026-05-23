# User Roles

- SUPER_ADMIN
- EVENT_MANAGER
- SCANNER_STAFF
- CLIENT_VIEWER

Access summary:

- `SUPER_ADMIN`: all events and all data.
- `EVENT_MANAGER`: own events, guests, QR, scanner, souvenir counter, offline data, reports.
- `SCANNER_STAFF`: scanner, check-in, and souvenir counter flows.
- `CLIENT_VIEWER`: dashboard and reports only.

Mutation rules:

- Event and guest mutation requires `SUPER_ADMIN` or `EVENT_MANAGER` access.
- Scanner staff cannot delete events or guests.
- Scanner staff can scan QR for check-in and souvenir redemption.
- Client viewer cannot mutate data.
