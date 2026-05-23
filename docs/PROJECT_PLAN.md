# Project Plan

EventPass QR is built incrementally:

1. Initialize the Next.js skeleton.
2. Add Prisma schema.
3. Add seed data.
4. Implement auth and role access.
5. Build event, guest, QR, scanner, offline sync, dashboard, and reports.

Current implementation status is tracked in `../progress.md`.

Primary MVP path:

1. Configure PostgreSQL `DATABASE_URL`.
2. Run migration and seed.
3. Verify login with seeded users.
4. Verify event and guest CRUD.
5. Verify online scan and check-in.
6. Verify offline bundle download.
7. Verify offline scan, pending queue, and sync.
8. Verify dashboard and exports.
