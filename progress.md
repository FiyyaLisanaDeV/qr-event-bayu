# EventPass QR Progress

Tracking pengerjaan project berdasarkan `../project.md`.

Status:

- `[x]` selesai
- `[~]` sedang berjalan / sebagian selesai
- `[ ]` belum dikerjakan

---

## Current Phase

```text
Phase       : Documentation and Deployment Prep
Status      : Core MVP plus online/offline Souvenir Counter implemented and smoke-tested
Next step   : Browser/manual QA for camera, offline IndexedDB, and role-specific workflows
Dev server  : http://localhost:3000
```

---

## Foundation

- [x] Buat dokumen project utama di `../project.md`
- [x] Initialize Next.js App Router project `eventpass-qr`
- [x] Gunakan TypeScript
- [x] Gunakan Tailwind CSS
- [x] Gunakan `src/` directory
- [x] Setup ESLint
- [x] Install dependency inti
- [x] Initialize Prisma untuk PostgreSQL
- [x] Tambahkan `.env.example`
- [x] Tambahkan README skeleton
- [x] Tambahkan folder `docs/`
- [x] Tambahkan folder `components/`, `lib/`, `services/`, dan `types/`
- [x] Tambahkan route page skeleton
- [x] Tambahkan API route placeholder
- [x] Tambahkan `prisma/seed.ts` skeleton
- [x] Jalankan Prisma format
- [x] Jalankan Prisma validate
- [x] Jalankan typecheck
- [x] Jalankan lint
- [x] Jalankan build

---

## Step Checklist

### Step 1 - Initialize Project

- [x] Create Next.js project
- [x] Setup TypeScript
- [x] Setup Tailwind CSS
- [x] Setup App Router
- [x] Setup `src/` directory
- [x] Setup Prisma
- [x] Setup `.env.example`
- [x] Setup README
- [x] Setup target folder structure
- [x] Verify `npm run lint`
- [x] Verify `npm run build`

### Step 2 - Add Prisma Schema

- [x] Add `User` model
- [x] Add `Event` model
- [x] Add `Guest` model
- [x] Add `Checkin` model
- [x] Add `OfflineDevice` model
- [x] Add `UserRole` enum
- [x] Add `EventStatus` enum
- [x] Add `GuestCategory` enum
- [x] Add `RsvpStatus` enum
- [x] Add `CheckinStatus` enum
- [x] Add `SyncSource` enum
- [x] Add `SyncStatus` enum
- [x] Add unique `qrToken`
- [x] Add unique check-in per `eventId` and `guestId`
- [x] Add cascade deletes
- [x] Add required indexes
- [x] Run `npx prisma format`
- [x] Run `npx prisma validate`
- [x] Run `npx prisma generate`
- [x] Generate initial migration SQL
- [x] Run migration or database push

### Step 3 - Seed Data

- [x] Seed SUPER_ADMIN user
- [x] Seed EVENT_MANAGER user
- [x] Seed SCANNER_STAFF user
- [x] Seed CLIENT_VIEWER user
- [x] Hash passwords with bcrypt
- [x] Seed sample event
- [x] Seed 20 sample guests
- [x] Use mixed guest categories
- [x] Generate unique `qrToken` per guest
- [x] Verify `npx prisma db seed`

### Step 4 - Auth System

- [x] Build `/login` page
- [x] Add email/password login
- [x] Add bcrypt password check
- [x] Add session handling
- [x] Add `getCurrentUser()`
- [x] Add `requireAuth()`
- [x] Add `requireRole()`
- [x] Add `canManageEvent()`
- [x] Add logout
- [x] Protect dashboard routes
- [x] Protect event routes
- [x] Protect scanner/offline/report routes
- [x] Verify seeded user can login
- [x] Verify authenticated user can access dashboard

### Step 5 - App Layout

- [x] Build authenticated layout
- [x] Add sidebar navigation
- [x] Add topbar
- [x] Show current user name
- [x] Show current user role
- [x] Add Dashboard link
- [x] Add Events link
- [x] Add Reports link
- [x] Add responsive behavior
- [x] Add loading states
- [~] Add empty states

### Step 6 - Event CRUD

- [x] Build `/events`
- [x] Build `/events/new`
- [x] Build `/events/[id]`
- [x] Build `/events/[id]/settings`
- [x] Create event
- [x] Edit event
- [x] Delete event
- [x] View event detail
- [x] Filter by status
- [x] Search by name/clientName
- [x] Validate required fields
- [x] Enforce unique slug
- [x] Runtime verify event create/edit/delete with PostgreSQL

### Step 7 - Guest CRUD

- [x] Build guest table
- [x] Add guest
- [x] Edit guest
- [x] Delete guest
- [x] Search guest
- [x] Filter by category
- [x] Filter by RSVP status
- [x] Filter by check-in status
- [x] Auto-generate `qrToken`
- [x] Reject empty guest name
- [x] Runtime verify guest create/edit/delete with PostgreSQL

### Step 8 - Guest Import CSV/XLSX

- [x] Upload CSV file
- [x] Upload XLSX file
- [x] Parse supported columns
- [x] Skip empty rows
- [x] Reject rows without name
- [x] Warn duplicate phone/email within event
- [x] Generate `qrToken` for imported guests
- [x] Show import summary
- [ ] Runtime verify CSV/XLSX import with PostgreSQL

### Step 9 - QR Generator

- [x] Generate QR from `qrToken` only
- [x] Show QR preview in guest detail
- [x] Download QR per guest
- [x] Add print-friendly QR layout
- [x] Add practical bulk QR print/export layout
- [x] Runtime verify QR generation with PostgreSQL

### Step 10 - Online QR Scanner

- [x] Build `/events/[id]/scanner`
- [x] Integrate `html5-qrcode`
- [x] Scan `qrToken`
- [x] Validate token against event
- [x] Show guest data
- [x] Show check-in button
- [x] Warn already checked-in guest
- [x] Show invalid token error
- [x] Add manual token fallback
- [ ] Runtime verify camera scan with seeded guests

### Step 11 - Online Check-in Logic

- [x] Build `POST /api/checkins`
- [x] Validate `eventId`
- [x] Validate `qrToken`
- [x] Reject token from other event
- [x] Reject duplicate check-in
- [x] Create `Checkin`
- [x] Update `Guest.checkinStatus`
- [x] Store `scannedById`
- [x] Store `checkedInAt`
- [x] Store `gateName`
- [x] Store `deviceId`
- [x] Use database transaction
- [x] Return check-in result
- [x] Runtime verify double-check-in rejection with PostgreSQL

### Step 12 - PWA Setup

- [x] Add web app manifest
- [x] Add service worker
- [x] Cache scanner/offline app shell
- [x] Add online/offline indicator
- [ ] Verify scanner/offline page can reload after first visit

### Step 13 - IndexedDB Local Storage

- [x] Implement `src/lib/indexeddb.ts`
- [x] Add `offlineEvents` store
- [x] Add `offlineGuests` store
- [x] Add `qrTokenIndex` store
- [x] Add `localCheckinQueue` store
- [x] Add `syncLogs` store
- [x] Add `saveOfflineBundle`
- [x] Add `getOfflineEvent`
- [x] Add `findGuestByQrToken`
- [x] Add `markGuestCheckedInLocally`
- [x] Add `addPendingCheckin`
- [x] Add `getPendingCheckins`
- [x] Add `markCheckinSynced`
- [x] Add `markCheckinConflict`
- [x] Add `clearOfflineEvent`
- [ ] Browser runtime verify IndexedDB storage

### Step 14 - Offline Data Page

- [x] Build `/events/[id]/offline`
- [x] Add Download Offline Data button
- [x] Show event name
- [x] Show total locally stored guests
- [x] Show last downloaded time
- [x] Show pending sync count
- [x] Show last synced time
- [x] Add Sync Now button
- [x] Add Clear Local Data button
- [x] Add online/offline indicator
- [ ] Runtime verify offline data download and clear

### Step 15 - Offline Bundle API

- [x] Build `GET /api/events/:eventId/offline-bundle`
- [x] Require auth
- [x] Enforce event access
- [x] Return minimal event data
- [x] Return minimal guest data
- [x] Exclude unnecessary sensitive data
- [x] Include `downloadedAt`
- [x] Runtime verify bundle response with seeded event

### Step 16 - Offline Scanner Mode

- [x] Detect online/offline status
- [x] Use server validation when online
- [x] Use IndexedDB validation when offline
- [x] Show local guest data when offline
- [x] Mark guest checked in locally
- [x] Save pending local check-in
- [x] Prevent same-device offline double check-in
- [x] Show pending sync count
- [ ] Runtime verify offline scan/check-in with browser IndexedDB

### Step 17 - Sync Pending Check-ins API

- [x] Build `POST /api/events/:eventId/sync-checkins`
- [x] Require auth
- [x] Validate `deviceId`
- [x] Validate each check-in item
- [x] Verify `qrToken` belongs to event
- [x] Verify `guestId` belongs to event
- [x] Return conflict for duplicate check-in
- [x] Create valid check-ins
- [x] Update guest status
- [x] Return `synced`, `conflicts`, and `failed`
- [ ] Runtime verify sync success/conflict with PostgreSQL

### Step 18 - Sync Client Logic

- [x] Implement `src/lib/sync.ts`
- [x] Add `syncPendingCheckins(eventId)`
- [x] Add `autoSyncWhenOnline(eventId)`
- [x] Add `getSyncSummary(eventId)`
- [x] Read pending check-ins from IndexedDB
- [x] Send pending check-ins to sync API
- [x] Mark synced items
- [x] Mark conflict items
- [x] Mark failed items
- [x] Show sync result to user
- [ ] Runtime verify Sync Now and auto sync

### Step 19 - Dashboard

- [x] Build event dashboard
- [x] Show total guests
- [x] Show confirmed RSVP
- [x] Show checked-in guests
- [x] Show not checked-in guests
- [x] Show attendance rate
- [x] Show VIP checked-in vs total VIP
- [x] Show check-ins by category
- [x] Show latest check-ins
- [x] Show pending offline sync warning
- [x] Ensure data comes from database
- [x] Runtime verify dashboard values after online check-in

### Step 20 - Reports

- [x] Build `/events/[id]/reports`
- [x] Show event summary
- [x] Show attendance table
- [x] Filter by category
- [x] Filter by check-in status
- [x] Export Excel
- [x] Export PDF
- [x] Ensure report data comes from database
- [x] Runtime verify Excel/PDF downloads with PostgreSQL

### Step 21 - UI Polish

- [x] Standardize responsive layout
- [x] Standardize buttons
- [x] Standardize tables
- [x] Add search inputs
- [x] Add filter dropdowns
- [x] Add empty states
- [x] Add loading states
- [x] Add error states
- [x] Add toast notifications
- [x] Add delete confirmation dialogs
- [x] Polish offline/online indicator
- [x] Polish sync status labels

### Step 22 - Security Hardening

- [x] Validate all API inputs
- [x] Enforce role access on protected routes
- [x] Never expose password hashes
- [x] Ensure QR contains token only
- [x] Prevent unauthorized event access
- [x] Prevent unauthorized guest QR access
- [x] Sanitize imported spreadsheet values
- [x] Add basic check-in endpoint protection if practical
- [ ] Runtime verify role restrictions

### Step 23 - Testing

- [x] Test QR token generation uniqueness
- [x] Test check-in rate limiter
- [ ] Test guest creation
- [ ] Test online check-in success
- [ ] Test double check-in rejection
- [ ] Test invalid QR token rejection
- [ ] Test offline check-in local queue
- [x] Test offline sync item validation
- [ ] Test sync success
- [ ] Test sync conflict
- [x] Test dashboard calculation
- [x] Test report summary calculation
- [ ] Test report data generation
- [x] Verify `npm test`
- [x] Verify `npm run lint`
- [x] Verify `npm run build`
- [ ] Add database integration tests after PostgreSQL is active

### Step 24 - Documentation

- [x] Create `docs/PROJECT_PLAN.md`
- [x] Create `docs/DATABASE_SCHEMA.md`
- [x] Create `docs/API_SPEC.md`
- [x] Create `docs/USER_ROLES.md`
- [x] Create `docs/BUSINESS_RULES.md`
- [x] Create `docs/OFFLINE_MODE.md`
- [x] Create `docs/QR_CHECKIN_FLOW.md`
- [x] Create `docs/DEPLOYMENT.md`
- [x] Create `docs/TESTING.md`
- [x] Create `docs/LOCAL_DATABASE.md`
- [x] Create `workflow.md`
- [x] Expand run instructions
- [x] Expand seed instructions
- [x] Expand test instructions
- [x] Expand deployment instructions
- [x] Expand offline mode instructions
- [x] Expand sync instructions

### Step 25 - Deployment Prep

- [x] Add `.env.example`
- [x] Add production README
- [x] Add database migration instructions
- [x] Add seed instructions
- [x] Add local PostgreSQL troubleshooting notes
- [x] Document build command
- [x] Document start command
- [x] Add Vercel deployment notes
- [x] Add VPS deployment notes
- [x] Add PWA production notes
- [x] Add offline mode checklist
- [x] Verify production build

### Scope Addition - Souvenir Counter

- [x] Add souvenir counter workflow to project scope
- [x] Add `SouvenirRedemption` Prisma model
- [x] Add unique souvenir redemption per `eventId` and `guestId`
- [x] Cascade delete souvenir redemptions with event/guest
- [x] Add souvenir validation API
- [x] Add souvenir redeem API
- [x] Add event souvenir summary API
- [x] Add `/events/[id]/souvenirs` page
- [x] Add camera/manual token UI for souvenir counter
- [x] Add duplicate souvenir redemption rejection
- [x] Runtime verify souvenir validate/redeem/duplicate/summary with PostgreSQL
- [x] Add offline souvenir queue in IndexedDB
- [x] Add sync API for offline souvenir redemptions
- [x] Wire Sync Now to check-in and souvenir queues
- [x] Runtime verify offline souvenir sync success/conflict with PostgreSQL
- [x] Update docs, `project.md`, and `workflow.md`
- [ ] Browser/manual verify offline souvenir queue in IndexedDB

---

## Verification Log

### 2026-05-21 - Skeleton

Commands run:

```bash
npm run prisma:format
npm run prisma:validate
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Prisma format   : passed
Prisma validate : passed
Typecheck       : passed
Lint            : passed
Build           : passed
Smoke test /    : HTTP 200
Smoke API       : /api/events returns HTTP 501 placeholder
```

Notes:

```text
Dev server runs at http://localhost:3000.
npm audit reports dependency vulnerabilities that need a later security pass.
git command is not available in PATH on this machine.
```

### 2026-05-21 - Prisma Schema

Commands run:

```bash
npm run prisma:format
npm run prisma:validate
npm run typecheck
npm run lint
npm run build
npm run prisma:generate
```

Result:

```text
Prisma schema   : added User, Event, Guest, Checkin, OfflineDevice, and enums
Prisma format   : passed
Prisma validate : passed
Prisma generate : passed
Typecheck       : passed
Lint            : passed
Build           : passed
```

Notes:

```text
Migration/database push is still pending because no active PostgreSQL DATABASE_URL has been confirmed.
OfflineDevice is related to Event with cascade delete for referential integrity.
```

### 2026-05-21 - Seed Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Seed file      : added users, sample event, and 20 guests
Prisma helper  : added server-side Prisma client with PostgreSQL adapter
Typecheck      : passed
Lint           : passed
Build          : passed
```

Notes:

```text
Seed execution is pending until DATABASE_URL points to an active PostgreSQL database and migration/database push has been run.
Default seed password is Password123!.
```

### 2026-05-21 - Auth Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Smoke checks:

```text
GET /dashboard without session : 307 redirect to /login?next=%2Fdashboard
GET /login                     : 200
GET /api/auth/me without session: 401
```

Result:

```text
Login page      : added email/password form
Login API       : validates email/password with bcrypt
Logout API      : clears session cookie
Current user API: returns session user or 401
Session helper  : signed HTTP-only cookie
Route guard     : Next.js 16 proxy redirects protected pages
Typecheck       : passed
Lint            : passed
Build           : passed
```

Notes:

```text
Full login verification is pending until DATABASE_URL points to an active PostgreSQL database, migration/database push has run, and seed users exist.
Next.js 16 uses proxy.ts instead of middleware.ts for request interception.
```

### 2026-05-21 - App Layout

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Smoke checks:

```text
GET /events without session : 307 redirect to /login?next=%2Fevents
```

Result:

```text
App shell       : added sidebar and topbar
User chrome     : shows current session name and role
Navigation      : dashboard, events, reports links added
Logout control  : added client logout button
Protected pages : dashboard and event skeleton pages wrapped in app shell
Typecheck       : passed
Lint            : passed
Build           : passed
```

Notes:

```text
Layout reads the signed session cookie to avoid requiring database access during skeleton page rendering.
Full authenticated page verification is pending seeded users in a real database.
```

### 2026-05-21 - Migration Prep

Commands run:

```bash
npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script --output prisma/migrations/20260521000000_init/migration.sql
npm run prisma:validate
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Initial migration SQL : generated
Database scripts      : added db:migrate, db:deploy, db:push
Build pre-step        : added prebuild prisma generate
README                : updated database and seed instructions
Deployment docs       : updated migration and seed commands
Prisma validate       : passed
Typecheck             : passed
Lint                  : passed
Build                 : passed
```

Notes:

```text
No local PostgreSQL, Docker, psql, or PostgreSQL Windows service was detected.
Migration SQL is ready but not applied.
Seed execution is still pending an active PostgreSQL DATABASE_URL.
```

### 2026-05-21 - Event CRUD Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Event service    : added list/get/create/update/delete helpers
Event API        : implemented GET/POST /api/events
Event API        : implemented GET/PATCH/DELETE /api/events/[eventId]
Event list UI    : added search and status filter
Event form UI    : added create/edit form
Event detail UI  : added event detail panel
Event settings   : added edit and delete workflow
Typecheck        : passed
Lint             : passed
Build            : passed
```

Notes:

```text
Runtime CRUD verification is pending an active PostgreSQL DATABASE_URL, applied migration, and seeded login user.
Client viewer and scanner staff are blocked from event mutations by role checks.
Event delete relies on Prisma cascade rules for guests, check-ins, and offline devices.
```

### 2026-05-21 - Guest CRUD Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
QR helper       : added unique guest QR token generator
Guest service   : added list/get/create/update/delete helpers
Guest API       : implemented GET/POST /api/events/[eventId]/guests
Guest API       : implemented GET/PATCH/DELETE /api/guests/[id]
Guest UI        : added table, search, filters, add/edit form, delete action
Typecheck       : passed
Lint            : passed
Build           : passed
```

Notes:

```text
Runtime Guest CRUD verification is pending an active PostgreSQL DATABASE_URL, applied migration, and seeded login user.
Guest create auto-generates qrToken and rejects empty names.
Duplicate phone/email warnings are planned for Step 8 import flow and deeper guest validation.
```

### 2026-05-21 - Guest Import Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Import service : added CSV/XLSX row validation and batch insert
Import API     : added POST /api/events/[eventId]/guests/import
Import UI      : added upload panel and import summary
Validation     : skips empty rows and rejects rows without name
Warnings       : duplicate phone/email warning support added
QR tokens      : generated per imported guest
Typecheck      : passed
Lint           : passed
Build          : passed
```

Notes:

```text
Runtime import verification is pending an active PostgreSQL DATABASE_URL, applied migration, and seeded login user.
The import parser expects headers: name, phone, email, institution, category, tableNumber, companionAllowed, rsvpStatus, notes.
```

### 2026-05-21 - QR Generator Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
QR API       : added GET /api/guests/[id]/qr
QR content   : uses qrToken only
Guest UI     : added QR preview modal
Download     : added per-guest QR PNG download
Typecheck    : passed
Lint         : passed with one QR data URL img warning
Build        : passed
```

Notes:

```text
Runtime QR verification is pending an active PostgreSQL DATABASE_URL, applied migration, and guest records.
Print-friendly and bulk QR layouts remain open.
```

### 2026-05-21 - Online Scanner and Check-in Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
QR validate API : added GET /api/qr/validate
Check-in API    : added POST /api/checkins
Check-in service: validates event/token and writes transactionally
Scanner UI      : added camera scanner, manual token fallback, gate/device data
Duplicate guard : uses guest status update and unique eventId/guestId check-in
Typecheck       : passed
Lint            : passed with one QR data URL img warning
Build           : passed
```

Notes:

```text
Runtime scanner/check-in verification is pending active PostgreSQL, seeded guests, and browser camera permission.
Offline scanner mode is not implemented yet.
```

### 2026-05-21 - PWA Setup Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Manifest       : added public/manifest.webmanifest
Service worker : added public/sw.js
Registration   : added client service worker registration
Indicator      : added online/offline status in app shell
Cache shell    : caches root, login, dashboard, events, manifest
Typecheck      : passed
Lint           : passed with one QR data URL img warning
Build          : passed
```

Notes:

```text
Browser offline reload verification is pending because authenticated scanner/offline pages need a seeded session.
Next themeColor warning was fixed by moving themeColor to viewport export.
```

### 2026-05-21 - IndexedDB Local Storage Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
IndexedDB schema : added offlineEvents, offlineGuests, qrTokenIndex, localCheckinQueue, syncLogs
Offline bundle   : added save/get/clear utilities
QR lookup        : added findGuestByQrToken
Local check-in   : added local mark and pending queue utilities
Sync status      : added synced/conflict/failed status helpers
Typecheck        : passed
Lint             : passed with one QR data URL img warning
Build            : passed
```

Notes:

```text
Browser runtime verification is pending seeded event data and offline page wiring.
```

### 2026-05-21 - Offline Data Page and Bundle API Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Offline bundle service : returns minimal event and guest data
Offline bundle API     : added GET /api/events/[eventId]/offline-bundle
Offline page UI        : added download, local status, refresh, clear local data
IndexedDB wiring       : saves bundle and reads local counts
Typecheck              : passed
Lint                   : passed with one QR data URL img warning
Build                  : passed
```

Notes:

```text
Runtime offline data verification is pending active PostgreSQL, seeded guests, and browser IndexedDB access.
Sync Now is planned for Step 18 after sync API/client logic exists.
```

### 2026-05-21 - Offline Scanner Mode Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Scanner mode      : detects online/offline
Online validation : uses /api/qr/validate
Offline validation: uses IndexedDB QR token lookup
Offline check-in  : marks local guest checked in and queues pending sync
Pending count     : shown on scanner page
Typecheck         : passed
Lint              : passed with one QR data URL img warning
Build             : passed
```

Notes:

```text
Runtime offline scanner verification is pending downloaded offline data in browser IndexedDB.
Server sync for pending offline check-ins is still Step 17/18.
```

### 2026-05-21 - Sync Pending Check-ins API Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Sync API       : added POST /api/events/[eventId]/sync-checkins
Validation     : validates deviceId and item shape
Integrity      : verifies guestId and qrToken belong to event
Conflict logic : duplicate check-ins return conflict per localCheckinId
Batch behavior : failed item does not stop full batch
Typecheck      : passed
Lint           : passed with one QR data URL img warning
Build          : passed
```

Notes:

```text
Runtime sync success/conflict verification is pending active PostgreSQL and offline pending queue data.
```

### 2026-05-21 - Sync Client Logic Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Sync client    : added syncPendingCheckins, autoSyncWhenOnline, getSyncSummary
IndexedDB      : added local check-in status summary and lastSyncedAt helper
Offline UI     : added Sync Now button, last synced timestamp, sync result summary
Status updates : marks SYNCED, CONFLICT, FAILED in local queue
Typecheck      : passed
Lint           : passed with one QR data URL img warning
Build          : passed
```

Notes:

```text
Runtime Sync Now and auto-sync verification is pending active PostgreSQL and browser offline queue data.
```

### 2026-05-21 - Dashboard Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Dashboard API  : added GET /api/events/[eventId]/dashboard
Dashboard data : computes totals, RSVP, attendance, VIP, category summary, latest check-ins
Dashboard UI   : added event dashboard panel to /events/[id]
Offline warning: reads local pending sync count from IndexedDB
Typecheck      : passed
Lint           : passed with one QR data URL img warning
Build          : passed
```

Notes:

```text
Runtime dashboard value verification is pending active PostgreSQL and seeded/check-in data.
```

### 2026-05-21 - Reports Code

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Report service : added report query, Excel workbook export, simple PDF export
Summary API    : added GET /api/events/[eventId]/reports/summary
Excel API      : added GET /api/events/[eventId]/reports/excel
PDF API        : added GET /api/events/[eventId]/reports/pdf
Reports UI     : added filters, summary cards, attendance table, export links
Typecheck      : passed
Lint           : passed with one QR data URL img warning
Build          : passed
```

Notes:

```text
Runtime report/export verification is pending active PostgreSQL and seeded/check-in data.
PDF export is a simple generated PDF; richer formatting can be improved in UI polish/report hardening.
```

### 2026-05-21 - UI Polish and Security Hardening

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

```text
UI helpers       : added reusable EmptyState and StatusMessage components
Permissions      : hardened guest read/mutate access checks
Role enforcement : blocks guest mutation unless user can manage event
Input safety     : existing API validators retained across event, guest, import, scanner, sync, reports
Typecheck        : passed
Lint             : passed with one QR data URL img warning
Build            : passed
```

Notes:

```text
Toast notifications and rate limiting remain open.
Runtime role verification is pending active PostgreSQL and seeded users.
```

### 2026-05-21 - Testing Foundation

Commands run:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Test runner     : added Vitest
QR tests        : token prefix and uniqueness
Event util tests: slug normalization
Utility tests   : percentage formatting
Sync tests      : empty sync summary
Test result     : 4 files, 6 tests passed
Typecheck       : passed
Lint            : passed with one QR data URL img warning
Build           : passed
```

Notes:

```text
Database integration tests for guest creation, check-in, sync, dashboard, and report data remain pending PostgreSQL availability.
```

### 2026-05-21 - Documentation and Deployment Prep

Commands run:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Docs expanded     : project plan, API, roles, business rules, offline mode, QR flow, testing, deployment
Deployment notes  : added Vercel, VPS, migration, seed, PWA/offline checklist
README            : already includes run, Prisma, migration, seed, and user credentials
Tests             : 4 files, 6 tests passed
Typecheck         : passed
Lint              : passed with one QR data URL img warning
Build             : passed
```

Remaining blockers:

```text
No local PostgreSQL, Docker, psql, or PostgreSQL Windows service is available in this machine context.
Migration, seed, login, CRUD, scanner, offline, sync, dashboard, and report runtime verification need an active PostgreSQL DATABASE_URL.
```

### 2026-05-21 - Final Polish Before DB Runtime

Commands run:

```bash
choco install postgresql16 --params '/Password:postgres /Port:5432' --ia '--enable-components server,commandlinetools' -y
npm test
npm run typecheck
npm run lint
npm run build
```

Result:

```text
PostgreSQL install : failed, shell is not elevated and Chocolatey ProgramData access was denied
QR print layout    : added print-friendly QR card from guest QR preview
Toast feedback     : added guest add/update/delete/import success toast
Rate limiting      : added in-memory basic protection to POST /api/checkins
Tests              : 5 files, 7 tests passed
Typecheck          : passed
Lint               : passed with one QR data URL img warning
Build              : passed
```

Remaining blockers:

```text
Runtime acceptance verification still needs an active PostgreSQL DATABASE_URL.
Local PostgreSQL install requires an elevated/admin PowerShell or an already available external PostgreSQL database.
```

### 2026-05-21 - Bulk QR and QR Access Hardening

Commands run:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Bulk QR endpoint : added GET /api/events/[eventId]/qr-bulk printable HTML export
Guest QR security: per-guest QR endpoint now verifies event access
Guest UI         : added Print all QR action
Tests            : 5 files, 7 tests passed
Typecheck        : passed
Lint             : passed with one QR data URL img warning
Build            : passed
```

### 2026-05-21 - Lint Cleanup

Commands run:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Result:

```text
QR preview image : replaced raw img with Next Image in unoptimized mode for QR data URL
Tests            : 5 files, 7 tests passed
Typecheck        : passed
Lint             : passed with no warnings
Build            : passed
```

### 2026-05-21 - Route Loading States

Commands run:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Global loading UI : added app-level loading skeleton
Events loading UI : added events list loading skeleton
Event loading UI  : added event detail loading skeleton
Tests             : 5 files, 7 tests passed
Typecheck         : passed
Lint              : passed with no warnings
Build             : passed
```

### 2026-05-21 - Dev Server Run Attempt

Commands run:

```bash
npm run db:migrate -- --name init
npm run typecheck
npm run dev
npm run lint
```

Result:

```text
.env DATABASE_URL : set to postgresql://postgres:postgres@localhost:5432/eventpass_qr?schema=public
Migration         : failed because PostgreSQL is not running/listening at localhost:5432
Dev server        : running at http://localhost:3000
Login page        : HTTP 200
Dashboard route   : HTTP 307 redirect to /login while unauthenticated
Typecheck         : passed
Lint              : passed with no warnings
```

Remaining blocker:

```text
Login, seed data, dashboard data, CRUD, scanner, sync, and reports need PostgreSQL service/database to be active first.
```

### 2026-05-21 - Seed Env Fix

Commands run:

```bash
npm run typecheck
npm run lint
npm test
```

Result:

```text
Seed dotenv load : added import "dotenv/config" to prisma/seed.ts
Typecheck        : passed
Lint             : passed with no warnings
Tests            : 5 files, 7 tests passed
```

Notes:

```text
Seed still cannot complete until PostgreSQL is running at localhost:5432.
```

### 2026-05-21 - Additional Unit Coverage

Commands run:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Result:

```text
Check-in tests   : added offline sync item validation tests
Dashboard tests  : added attendance totals and category summary tests
Report tests     : added report summary calculation test
Vitest setup     : added dotenv setup for tests that import service modules
Tests            : 8 files, 12 tests passed
Typecheck        : passed
Lint             : passed with no warnings
Build            : passed
```

Notes:

```text
Full sync success/conflict, guest creation, online check-in, and report data integration tests still need PostgreSQL.
```

### 2026-05-21 - Local Database Documentation

Commands run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Result:

```text
Local DB docs : added docs/LOCAL_DATABASE.md
README        : linked local DB setup and troubleshooting
Deployment doc: linked local database setup
Tests         : 8 files, 12 tests passed
Lint          : passed with no warnings
Typecheck     : passed
Build         : passed
```

### 2026-05-21 - Database Runtime Verification

Commands run:

```bash
npm run db:check
npm run db:migrate -- --name init
npm run db:seed
npm test
npm run lint
npm run typecheck
npm run build
```

Runtime smoke checks:

```text
GET  /api/health                         : 200, database ok
POST /api/auth/login                     : 200 with manager seed user
GET  /api/auth/me                        : 200
GET  /dashboard                          : 200 after login
GET  /api/events                         : 200, seeded event returned
GET  /api/qr/validate                    : 200 for seeded guest QR
POST /api/checkins                       : 201 for first check-in
POST /api/checkins duplicate             : 409 duplicate rejected
GET  /api/events/[eventId]/dashboard     : 200, checked-in count updated
GET  /api/guests/[id]/qr                 : 200, QR data URL returned
GET  /api/events/[eventId]/offline-bundle: 200, 20 guests returned
GET  /api/events/[eventId]/reports/summary: 200
GET  /api/events/[eventId]/reports/excel : 200
GET  /api/events/[eventId]/reports/pdf   : 200
GET  /api/events/[eventId]/qr-bulk       : 200, printable HTML returned
```

Result:

```text
Database connection : passed
Migration           : passed, schema already in sync
Seed                : passed, 4 users, 1 event, 20 guests
Tests               : 8 files, 12 tests passed
Lint                : passed with no warnings
Typecheck           : passed
Build               : passed
Dev dashboard       : accessible at http://localhost:3000/dashboard after login
```

Notes:

```text
Smoke check-in mutated the sample database once, then db:seed was run again to reset demo data.
Camera scan and true offline IndexedDB behavior still need browser/manual QA.
```

### 2026-05-22 - Dashboard Hydration Fix

Commands run:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Browser QA:

```text
Route tested       : http://localhost:3000/dashboard
Issue              : OnlineStatus rendered different online/offline text between server and client
Fix                : switched OnlineStatus to useSyncExternalStore with stable server snapshot
Framework overlay  : not visible after reload
Dashboard content  : visible after reload
Tests              : 8 files, 12 tests passed
Typecheck          : passed
Lint               : passed with no warnings
Build              : passed
```

Notes:

```text
Browser dev log still contains the previous hydration/clipboard messages from before the fix, but the page no longer shows the recoverable error overlay after reload.
The clipboard warning comes from the Next.js dev overlay attempting clipboard access, not from app code.
```

### 2026-05-22 - Guest CRUD Browser QA

Browser flow:

```text
/events/[eventId]/guests
Add guest -> Edit guest -> Delete guest
```

Result:

```text
Create guest : passed, QA Guest Codex appeared with generated QR token and success toast
Edit guest   : passed, guest name/phone/table updated and success toast appeared
Delete guest : passed, browser confirm accepted, guest removed and success toast appeared
Cleanup      : passed, API guest count is back to 20 and QA guest is absent
Overlay      : no framework error overlay visible
```

### 2026-05-22 - Event CRUD Runtime QA

Flow:

```text
POST /api/events -> PATCH /api/events/[eventId] -> DELETE /api/events/[eventId] -> browser verify /events
```

Result:

```text
Create event : passed, QA Event Codex created with slug qa-event-codex
Edit event   : passed, name/status updated to QA Event Codex Edited / COMPLETED
Delete event : passed, API returned 200 and event no longer exists
Cleanup      : passed, browser Events page only shows seeded Corporate Gathering 2026
Overlay      : no framework error overlay visible
```

Notes:

```text
Direct form typing in the in-app browser was blocked by the Browser runtime virtual clipboard, so this QA used authenticated API calls plus browser cleanup verification.
```

### 2026-05-22 - Workflow Documentation

Result:

```text
workflow.md : added end-to-end operational workflow from event planning to event closing
Coverage    : event setup, guest import, QR, offline preparation, online/offline scan, sync, dashboard, reports, closing
```

### 2026-05-22 - Souvenir Counter Addition

Commands run:

```bash
npm run prisma:format
npm run prisma:generate
npm run db:migrate -- --name add_souvenir_redemptions
npm run db:seed
npm test
npm run lint
npm run typecheck
npm run build
```

Runtime smoke checks:

```text
GET  /api/souvenirs/validate         : 200 for seeded guest QR
POST /api/souvenirs/redeem           : 201 first redemption
POST /api/souvenirs/redeem duplicate : 409 duplicate rejected
GET  /api/events/[eventId]/souvenirs : 200, redeemed count updated
Seed cleanup                         : passed, redeemed count reset to 0/20
```

Result:

```text
Prisma model : added SouvenirRedemption
Migration    : applied 20260521162342_add_souvenir_redemptions
API          : validate, redeem, and summary endpoints added
UI           : /events/[id]/souvenirs added with scanner/manual token controls
Docs         : API, schema, business rules, roles, project.md, and workflow.md updated
Tests        : 8 files, 12 tests passed
Lint         : passed with no warnings
Typecheck    : passed
Build        : passed
```

Notes:

```text
Souvenir counter now supports local offline queue and server sync. Browser/manual IndexedDB verification is still needed for the full offline UI path.
```

### 2026-05-22 - Offline Souvenir Queue and Sync

Commands run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
npm run db:seed
```

Runtime smoke checks:

```text
POST /api/events/[eventId]/sync-souvenirs valid     : synced local redemption
POST /api/events/[eventId]/sync-souvenirs duplicate : returned conflict
GET  /api/events/[eventId]/souvenirs                : redeemed count updated
Seed cleanup                                        : passed, demo data reset
```

Result:

```text
IndexedDB    : added localSouvenirQueue
Souvenir UI  : supports offline validation from downloaded guest data and local queueing
Offline page : Sync Now now syncs check-ins and souvenir redemptions
Sync API     : added POST /api/events/[eventId]/sync-souvenirs
Docs         : API, business rules, offline mode, workflow, and project scope updated
Tests        : 8 files, 12 tests passed
Lint         : passed with no warnings
Typecheck    : passed
Build        : passed
```

---

## Next Action

```text
Run browser/manual QA for scanner camera permission, offline data download, offline check-in queue, offline souvenir queue, and sync conflict workflow
```

---

### 2026-05-23 - Git Preparation

Commands run:

```bash
git init
git checkout -b codex/eventpass-qr-mvp
git status --short
```

Result:

```text
Git repository initialized locally.
Working branch created: codex/eventpass-qr-mvp.
.gitignore adjusted so .env remains ignored while .env.example and next-env.d.ts can be committed.
PROJECT.md copied into the repository root for version tracking.
Initial project commit created: Build EventPass QR MVP.
GitHub connector checked, but no Bayu Apps/EventPass repository was found yet.
```
