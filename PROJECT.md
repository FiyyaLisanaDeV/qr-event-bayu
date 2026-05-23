# PROJECT.md - EventPass QR

## Nama Project

**EventPass QR**

Aplikasi manajemen event dan tamu undangan berbasis QR Code untuk Event Organizer.

Target utama:

1. Membuat event.
2. Mengelola daftar tamu.
3. Generate QR Code unik per tamu.
4. Scan QR saat hari-H.
5. Check-in tamu secara online maupun offline.
6. Sync data check-in setelah internet tersedia.
7. Menampilkan dashboard kehadiran.
8. Export laporan Excel/PDF.
9. Mengelola counter souvenir dengan scan QR ulang jika souvenir dibagikan di akhir acara.

---

# 1. Prinsip Utama Project

Project ini harus dibangun sebagai **hybrid offline-ready web app**.

Artinya:

```text
Setup event       : Online
Import tamu       : Online
Generate QR       : Online
Download data     : Online sebelum acara
Scan QR hari-H    : Bisa offline
Sync check-in     : Online setelah internet tersedia
Report final      : Online
```

Jangan membangun aplikasi full online-only karena venue event sering memiliki sinyal buruk.

---

# 2. Stack Teknologi

Gunakan stack berikut:

```text
Frontend + Backend : Next.js App Router
Language           : TypeScript
Styling            : Tailwind CSS
Database           : PostgreSQL
ORM                : Prisma
Auth               : NextAuth / Auth.js atau session auth custom
Password Hash      : bcrypt
QR Generator       : qrcode
QR Scanner         : html5-qrcode
Offline Storage    : IndexedDB
PWA                : Service Worker
Excel Export       : xlsx
PDF Export         : pdfmake / react-pdf
Deployment         : Vercel atau VPS
```

---

# 3. Scope MVP

MVP wajib mencakup:

```text
Login
Role-based access
Event CRUD
Guest CRUD
Import tamu CSV/XLSX
Generate QR token unik
Generate QR Code
Scanner online
Scanner offline
Local check-in queue
Sync pending check-ins
Dashboard kehadiran
Export Excel
Export PDF
Souvenir counter
```

Fitur yang ditunda:

```text
AI recommendation
Face recognition
Payment gateway
Blockchain ticketing
Marketplace event
Mobile app native
WhatsApp API resmi
Complex drag-and-drop seating map
```

---

# 4. Role User

Gunakan role berikut:

```text
SUPER_ADMIN
EVENT_MANAGER
SCANNER_STAFF
CLIENT_VIEWER
```

Hak akses:

| Role | Akses |
|---|---|
| SUPER_ADMIN | Semua data dan semua event |
| EVENT_MANAGER | Kelola event, tamu, QR, report |
| SCANNER_STAFF | Scan QR dan check-in |
| CLIENT_VIEWER | Lihat dashboard dan laporan |

---

# 5. Business Rules

Wajib diterapkan:

```text
1. Setiap guest memiliki satu qrToken unik.
2. QR hanya berisi qrToken, bukan data pribadi lengkap.
3. QR hanya valid untuk event terkait.
4. Satu guest hanya boleh check-in satu kali.
5. Check-in harus mencatat waktu, petugas, gate, dan device.
6. Scanner offline harus membaca data dari IndexedDB.
7. Check-in offline harus disimpan di pending sync queue.
8. Saat sync, server harus menolak duplicate check-in.
9. Jika terjadi konflik, status local check-in menjadi CONFLICT.
10. Dashboard harus membaca data dari database, bukan hardcoded.
11. Import tamu harus menolak row tanpa nama.
12. Duplicate phone/email dalam satu event harus diberi warning.
13. Client viewer tidak boleh mengubah data.
14. Scanner staff tidak boleh menghapus guest atau event.
15. Delete event harus menghapus guest dan checkin terkait.
16. Satu guest hanya boleh redeem souvenir satu kali per event.
17. Souvenir redemption harus mencatat waktu, petugas, counter, dan device.
18. Souvenir QR tetap memakai qrToken yang sama dan harus divalidasi terhadap event.
```

---

# 6. Struktur Folder

Buat struktur project seperti ini:

```text
eventpass-qr/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── docs/
│   ├── PROJECT_PLAN.md
│   ├── DATABASE_SCHEMA.md
│   ├── API_SPEC.md
│   ├── USER_ROLES.md
│   ├── BUSINESS_RULES.md
│   ├── OFFLINE_MODE.md
│   ├── QR_CHECKIN_FLOW.md
│   ├── DEPLOYMENT.md
│   └── TESTING.md
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   ├── events/
│   │   │   ├── page.tsx
│   │   │   ├── new/
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       ├── guests/
│   │   │       ├── scanner/
│   │   │       ├── offline/
│   │   │       ├── reports/
│   │   │       └── settings/
│   │   ├── api/
│   │   │   ├── events/
│   │   │   ├── guests/
│   │   │   ├── checkins/
│   │   │   ├── qr/
│   │   │   ├── offline/
│   │   │   └── reports/
│   │   └── login/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── events/
│   │   ├── guests/
│   │   ├── scanner/
│   │   ├── offline/
│   │   └── dashboard/
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   ├── qr.ts
│   │   ├── permissions.ts
│   │   ├── indexeddb.ts
│   │   ├── sync.ts
│   │   └── utils.ts
│   ├── services/
│   │   ├── event.service.ts
│   │   ├── guest.service.ts
│   │   ├── checkin.service.ts
│   │   ├── offline.service.ts
│   │   └── report.service.ts
│   └── types/
│       └── index.ts
├── public/
├── .env.example
├── package.json
└── README.md
```

---

# 7. Database Schema

Buat schema Prisma berikut.

```prisma
model User {
  id        String   @id @default(cuid())
  name      String
  email     String   @unique
  password  String
  role      UserRole @default(EVENT_MANAGER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  events    Event[]  @relation("EventOwner")
  checkins  Checkin[]
}

model Event {
  id          String      @id @default(cuid())
  name        String
  slug        String      @unique
  clientName  String?
  venue       String?
  address     String?
  description String?
  startDate   DateTime
  endDate     DateTime?
  status      EventStatus @default(DRAFT)
  ownerId     String
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  owner       User        @relation("EventOwner", fields: [ownerId], references: [id])
  guests      Guest[]
  checkins    Checkin[]
}

model Guest {
  id                String        @id @default(cuid())
  eventId           String
  name              String
  phone             String?
  email             String?
  institution       String?
  category          GuestCategory @default(REGULAR)
  tableNumber       String?
  companionAllowed  Int           @default(0)
  rsvpStatus        RsvpStatus    @default(INVITED)
  checkinStatus     CheckinStatus @default(NOT_CHECKED_IN)
  qrToken           String        @unique
  notes             String?
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt

  event             Event         @relation(fields: [eventId], references: [id], onDelete: Cascade)
  checkins          Checkin[]

  @@index([eventId])
  @@index([qrToken])
}

model Checkin {
  id             String       @id @default(cuid())
  eventId        String
  guestId        String
  scannedById    String
  gateName       String?
  deviceId       String?
  localCheckinId String?
  syncSource     SyncSource   @default(ONLINE)
  syncStatus     SyncStatus   @default(SYNCED)
  checkedInAt    DateTime     @default(now())

  event          Event        @relation(fields: [eventId], references: [id], onDelete: Cascade)
  guest          Guest        @relation(fields: [guestId], references: [id], onDelete: Cascade)
  scannedBy      User         @relation(fields: [scannedById], references: [id])

  @@unique([eventId, guestId])
  @@index([eventId])
  @@index([guestId])
}

model OfflineDevice {
  id             String   @id @default(cuid())
  eventId        String
  deviceId       String
  deviceName     String?
  assignedGate   String?
  lastDownloaded DateTime?
  lastSyncedAt   DateTime?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@unique([eventId, deviceId])
}

enum UserRole {
  SUPER_ADMIN
  EVENT_MANAGER
  SCANNER_STAFF
  CLIENT_VIEWER
}

enum EventStatus {
  DRAFT
  ACTIVE
  COMPLETED
  CANCELLED
}

enum GuestCategory {
  REGULAR
  VIP
  VVIP
  MEDIA
  VENDOR
  STAFF
  FAMILY
  SPONSOR
}

enum RsvpStatus {
  INVITED
  CONFIRMED
  DECLINED
  PENDING
}

enum CheckinStatus {
  NOT_CHECKED_IN
  CHECKED_IN
}

enum SyncSource {
  ONLINE
  OFFLINE
}

enum SyncStatus {
  PENDING
  SYNCED
  FAILED
  CONFLICT
}
```

---

# 8. API Endpoint Plan

## Auth

```text
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

## Events

```text
GET    /api/events
POST   /api/events
GET    /api/events/:id
PATCH  /api/events/:id
DELETE /api/events/:id
```

## Guests

```text
GET    /api/events/:eventId/guests
POST   /api/events/:eventId/guests
POST   /api/events/:eventId/guests/import
GET    /api/guests/:id
PATCH  /api/guests/:id
DELETE /api/guests/:id
```

## QR

```text
GET /api/guests/:id/qr
GET /api/qr/validate?token=xxx&eventId=xxx
```

## Check-in

```text
POST /api/checkins
GET  /api/events/:eventId/checkins
```

## Souvenir

```text
GET  /api/events/:eventId/souvenirs
GET  /api/souvenirs/validate?token=xxx&eventId=xxx
POST /api/souvenirs/redeem
POST /api/events/:eventId/sync-souvenirs
```

## Offline

```text
GET  /api/events/:eventId/offline-bundle
POST /api/events/:eventId/sync-checkins
POST /api/events/:eventId/sync-souvenirs
POST /api/events/:eventId/register-device
```

## Dashboard

```text
GET /api/events/:eventId/dashboard
```

## Reports

```text
GET /api/events/:eventId/reports/summary
GET /api/events/:eventId/reports/excel
GET /api/events/:eventId/reports/pdf
```

---

# 9. Offline Bundle Format

Endpoint:

```text
GET /api/events/:eventId/offline-bundle
```

Response:

```json
{
  "event": {
    "id": "event_id",
    "name": "Corporate Gathering 2026",
    "startDate": "2026-05-21T10:00:00.000Z",
    "venue": "Hotel Example"
  },
  "guests": [
    {
      "id": "guest_id",
      "name": "Ahmad Fauzan",
      "category": "VIP",
      "qrToken": "EVT-001-GST-A8F7K2L9",
      "tableNumber": "A2",
      "companionAllowed": 1,
      "rsvpStatus": "CONFIRMED",
      "checkinStatus": "NOT_CHECKED_IN"
    }
  ],
  "downloadedAt": "2026-05-21T12:00:00.000Z"
}
```

Catatan:

```text
Offline bundle hanya menyimpan data minimum.
Jangan simpan data sensitif yang tidak perlu.
QR tetap hanya berisi qrToken.
```

---

# 10. Offline Check-in Queue Format

Data lokal di IndexedDB:

```json
{
  "localCheckinId": "local_abc123",
  "eventId": "event_id",
  "guestId": "guest_id",
  "qrToken": "EVT-001-GST-A8F7K2L9",
  "checkedInAt": "2026-05-21T19:35:00.000Z",
  "scannedById": "user_id",
  "gateName": "Gate 1",
  "deviceId": "gate-1-device-001",
  "syncStatus": "PENDING"
}
```

---

# 11. Sync Check-in Payload

Endpoint:

```text
POST /api/events/:eventId/sync-checkins
```

Payload:

```json
{
  "deviceId": "gate-1-device-001",
  "checkins": [
    {
      "localCheckinId": "local_abc123",
      "eventId": "event_id",
      "guestId": "guest_id",
      "qrToken": "EVT-001-GST-A8F7K2L9",
      "checkedInAt": "2026-05-21T19:35:00.000Z",
      "gateName": "Gate 1"
    }
  ]
}
```

Response:

```json
{
  "synced": ["local_abc123"],
  "conflicts": [],
  "failed": []
}
```

Jika duplicate check-in:

```json
{
  "synced": [],
  "conflicts": [
    {
      "localCheckinId": "local_abc123",
      "reason": "Guest already checked in"
    }
  ],
  "failed": []
}
```

---

# 12. Step-by-Step Eksekusi Codex

## Step 1 - Initialize Project

Prompt ke Codex:

```text
Create a new Next.js project named eventpass-qr using TypeScript, Tailwind CSS, App Router, Prisma, and PostgreSQL.

Set up:
- src directory
- Tailwind CSS
- Prisma
- .env.example
- README.md
- folder structure for app, components, lib, services, types, and docs

Do not build business features yet. Only initialize the project cleanly.
```

Acceptance criteria:

```text
Project bisa npm install.
Project bisa npm run dev.
Folder utama sudah sesuai struktur.
Tidak ada error TypeScript awal.
```

Command check:

```bash
npm run lint
npm run build
```

---

## Step 2 - Add Prisma Schema

Prompt ke Codex:

```text
Create Prisma schema for EventPass QR.

Use models:
- User
- Event
- Guest
- Checkin
- OfflineDevice

Use enums:
- UserRole
- EventStatus
- GuestCategory
- RsvpStatus
- CheckinStatus
- SyncSource
- SyncStatus

Requirements:
- Unique qrToken.
- Unique check-in per eventId and guestId.
- Cascade delete guests and checkins when event is deleted.
- Add indexes for eventId and qrToken.
- Add timestamps.
```

Acceptance criteria:

```text
schema.prisma valid.
Migration bisa dibuat.
Database bisa di-push/migrate.
```

Command check:

```bash
npx prisma format
npx prisma validate
npx prisma migrate dev --name init
```

---

## Step 3 - Seed Data

Prompt ke Codex:

```text
Create prisma/seed.ts.

Seed:
- one SUPER_ADMIN user
- one EVENT_MANAGER user
- one SCANNER_STAFF user
- one CLIENT_VIEWER user
- one sample event
- twenty sample guests
- mixed guest categories
- unique qrToken for every guest

Use bcrypt hashed password for all users.
Default password: Password123!
```

Acceptance criteria:

```text
Seed berhasil jalan.
Sample users bisa dipakai login.
Sample event memiliki sample guests.
Setiap guest punya qrToken unik.
```

Command check:

```bash
npx prisma db seed
npx prisma studio
```

---

## Step 4 - Auth System

Prompt ke Codex:

```text
Implement authentication and role-based access.

Requirements:
- Login page at /login
- Email/password login
- bcrypt password check
- session handling
- getCurrentUser() helper
- requireAuth() helper
- requireRole() helper
- canManageEvent() helper
- logout action

Protect:
- /dashboard
- /events
- /events/[id]
- /events/[id]/guests
- /events/[id]/scanner
- /events/[id]/offline
- /events/[id]/reports
```

Acceptance criteria:

```text
Unauthenticated user diarahkan ke /login.
Authenticated user bisa masuk dashboard.
Role helper tersedia.
Logout bekerja.
```

---

## Step 5 - App Layout

Prompt ke Codex:

```text
Build the authenticated app layout.

Requirements:
- Sidebar navigation
- Topbar with current user name and role
- Links to Dashboard, Events, Reports
- Responsive layout
- Clean Tailwind UI
- Basic loading and empty states
```

Acceptance criteria:

```text
Layout tampil konsisten.
Sidebar bisa digunakan.
Current user tampil.
Mobile tidak rusak total.
```

---

## Step 6 - Event CRUD

Prompt ke Codex:

```text
Build Event CRUD.

Pages:
- /events
- /events/new
- /events/[id]
- /events/[id]/settings

Fields:
- name
- slug
- clientName
- venue
- address
- startDate
- endDate
- status
- description

Requirements:
- Create event
- Edit event
- Delete event
- View event detail
- Filter by status
- Search by name/clientName
- Validate required fields
```

Acceptance criteria:

```text
Event bisa dibuat.
Event bisa diedit.
Event bisa dihapus.
Event detail bisa dibuka.
Slug unik.
```

---

## Step 7 - Guest CRUD

Prompt ke Codex:

```text
Build Guest Management for each event.

Page:
- /events/[id]/guests

Features:
- Guest table
- Add guest
- Edit guest
- Delete guest
- Search guest by name, phone, email, institution
- Filter by category
- Filter by RSVP status
- Filter by check-in status

Fields:
- name
- phone
- email
- institution
- category
- tableNumber
- companionAllowed
- rsvpStatus
- notes

System must auto-generate unique qrToken when creating guest.
Do not allow empty guest name.
```

Acceptance criteria:

```text
Tamu bisa ditambah.
Tamu bisa diedit.
Tamu bisa dihapus.
Tamu otomatis punya qrToken.
Filter dan search bekerja.
```

---

## Step 8 - Guest Import CSV/XLSX

Prompt ke Codex:

```text
Add guest import feature for CSV and Excel.

Requirements:
- Upload CSV/XLSX file
- Parse columns:
  name, phone, email, institution, category, tableNumber, companionAllowed, rsvpStatus, notes
- Validate each row
- Skip empty rows
- Reject row without name
- Warn duplicate phone/email within same event
- Auto-generate qrToken for every imported guest
- Show import summary:
  total rows, imported rows, skipped rows, warnings
```

Acceptance criteria:

```text
CSV bisa diimport.
XLSX bisa diimport.
Row tanpa nama tidak masuk.
Setiap imported guest punya qrToken.
Import summary tampil.
```

---

## Step 9 - QR Generator

Prompt ke Codex:

```text
Implement QR Code generation.

Requirements:
- QR content must contain only qrToken.
- Show QR preview in guest detail.
- Add download QR button per guest.
- Add bulk QR download for event guests if practical.
- Add print-friendly QR layout.
```

Acceptance criteria:

```text
QR bisa tampil.
QR bisa didownload.
QR hanya berisi token.
QR bisa discan oleh scanner page.
```

---

## Step 10 - Online QR Scanner

Prompt ke Codex:

```text
Build online QR scanner at /events/[id]/scanner.

Requirements:
- Use browser camera with html5-qrcode.
- Scan qrToken.
- Validate token against selected event.
- Show guest data:
  name, category, tableNumber, companionAllowed, rsvpStatus, checkinStatus.
- If guest is not checked in, show Check-in button.
- If guest already checked in, show warning with previous check-in time.
- If token invalid, show error.
- Add manual token input fallback.
```

Acceptance criteria:

```text
Scanner bisa membaca QR.
QR valid menampilkan data tamu.
QR invalid ditolak.
Manual token input bekerja.
```

---

## Step 11 - Online Check-in Logic

Prompt ke Codex:

```text
Implement online check-in API and transaction-safe business logic.

Endpoint:
POST /api/checkins

Rules:
- Validate eventId and qrToken.
- Reject token if it does not belong to selected event.
- Reject if guest is already CHECKED_IN.
- Create Checkin record.
- Update Guest.checkinStatus to CHECKED_IN.
- Store scannedById, checkedInAt, gateName, and deviceId.
- Use database transaction.
- Return full check-in result.
```

Acceptance criteria:

```text
Valid QR bisa check-in.
QR yang sudah dipakai ditolak.
Double click cepat tidak membuat dua check-in.
Checkin record tercatat.
Guest status berubah menjadi CHECKED_IN.
```

---

## Step 12 - PWA Setup

Prompt ke Codex:

```text
Add PWA support.

Requirements:
- Service worker
- Web app manifest
- Cache app shell for scanner/offline page
- Show online/offline indicator
- Ensure scanner page can load when offline after first visit
```

Acceptance criteria:

```text
Aplikasi punya manifest.
Service worker aktif.
Halaman scanner/offline bisa dibuka setelah pernah dimuat online.
Online/offline indicator bekerja.
```

---

## Step 13 - IndexedDB Local Storage

Prompt ke Codex:

```text
Implement IndexedDB local storage utilities.

Create src/lib/indexeddb.ts.

Store:
- offlineEvents
- offlineGuests
- qrTokenIndex
- localCheckinQueue
- syncLogs

Functions:
- saveOfflineBundle(eventId, bundle)
- getOfflineEvent(eventId)
- findGuestByQrToken(eventId, qrToken)
- markGuestCheckedInLocally(eventId, guestId)
- addPendingCheckin(checkin)
- getPendingCheckins(eventId)
- markCheckinSynced(localCheckinId)
- markCheckinConflict(localCheckinId, reason)
- clearOfflineEvent(eventId)
```

Acceptance criteria:

```text
Offline bundle bisa disimpan.
Guest bisa dicari berdasarkan qrToken.
Pending check-in bisa disimpan.
Pending check-in bisa diubah statusnya.
Data event offline bisa dihapus.
```

---

## Step 14 - Offline Data Page

Prompt ke Codex:

```text
Create offline management page at /events/[id]/offline.

Features:
- Download Offline Data button
- Show event name
- Show total guests stored locally
- Show last downloaded time
- Show pending sync count
- Show last synced time
- Sync Now button
- Clear Local Data button
- Online/offline indicator
```

Acceptance criteria:

```text
Admin/staff bisa download offline data.
Data tersimpan di IndexedDB.
Pending sync count tampil.
Clear local data bekerja.
```

---

## Step 15 - Offline Bundle API

Prompt ke Codex:

```text
Create API endpoint:
GET /api/events/:eventId/offline-bundle

Requirements:
- Auth required.
- User must have access to event.
- Return minimal event data.
- Return guest data needed for offline scan.
- Do not return unnecessary sensitive data.
- Include downloadedAt timestamp.
```

Acceptance criteria:

```text
Endpoint mengembalikan event dan guests.
Data bisa disimpan di IndexedDB.
Unauthorized user ditolak.
```

---

## Step 16 - Offline Scanner Mode

Prompt ke Codex:

```text
Modify scanner page to support offline mode.

Requirements:
- Detect online/offline status.
- If online, use server validation by default.
- If offline, use IndexedDB validation.
- When offline QR is valid, show guest data from local database.
- When offline check-in is confirmed, mark guest checked in locally.
- Save check-in to local pending sync queue.
- Prevent same device from checking in the same guest twice offline.
- Show pending sync count.
```

Acceptance criteria:

```text
Scanner tetap bisa scan saat offline.
QR valid dari local data bisa check-in.
QR invalid ditolak.
QR yang sudah local checked-in ditolak.
Pending sync bertambah setelah offline check-in.
```

---

## Step 17 - Sync Pending Check-ins API

Prompt ke Codex:

```text
Create API endpoint:
POST /api/events/:eventId/sync-checkins

Requirements:
- Auth required.
- Validate deviceId.
- Validate every check-in item.
- For each item:
  - Verify qrToken belongs to event.
  - Verify guestId belongs to event.
  - If guest already checked in, return conflict for that localCheckinId.
  - If valid, create Checkin record and update Guest.checkinStatus.
- Use transaction where appropriate.
- Return synced, conflicts, and failed arrays.
```

Acceptance criteria:

```text
Pending check-ins bisa disync.
Valid check-ins masuk database.
Duplicate check-in menjadi conflict.
Failed item tidak menghentikan seluruh sync batch.
Response jelas.
```

---

## Step 18 - Sync Client Logic

Prompt ke Codex:

```text
Implement client-side sync logic.

Create src/lib/sync.ts.

Functions:
- syncPendingCheckins(eventId)
- autoSyncWhenOnline(eventId)
- getSyncSummary(eventId)

Requirements:
- Read pending check-ins from IndexedDB.
- Send to sync API.
- Mark synced items as SYNCED.
- Mark conflict items as CONFLICT with reason.
- Mark failed items as FAILED.
- Show sync result to user.
```

Acceptance criteria:

```text
Sync Now button bekerja.
Saat internet kembali, auto sync bisa jalan.
Status pending berubah menjadi SYNCED/CONFLICT/FAILED.
User melihat hasil sync.
```

---

## Step 19 - Dashboard

Prompt ke Codex:

```text
Build event dashboard at /events/[id].

Show:
- total guests
- confirmed RSVP
- checked-in guests
- not checked-in guests
- attendance rate
- VIP checked-in vs total VIP
- check-ins by category
- latest check-ins
- pending offline sync warning if current device has unsynced data

Data must come from database for online dashboard.
Do not hardcode dashboard data.
```

Acceptance criteria:

```text
Dashboard menampilkan data benar.
Angka berubah setelah check-in online.
Setelah sync offline, angka dashboard ikut berubah.
Latest check-ins tampil.
```

---

## Step 20 - Reports

Prompt ke Codex:

```text
Build Reports page at /events/[id]/reports.

Features:
- event summary
- attendance table
- filter by category
- filter by check-in status
- export Excel
- export PDF

Excel export columns:
name, phone, email, institution, category, tableNumber, rsvpStatus, checkinStatus, checkedInAt, gateName, scannedBy

PDF export content:
event info, attendance summary, attendance rate, category summary, and check-in summary.
```

Acceptance criteria:

```text
Report page tampil.
Filter bekerja.
Excel bisa diunduh.
PDF bisa diunduh.
Data report berasal dari database.
```

---

## Step 21 - UI Polish

Prompt ke Codex:

```text
Polish the UI for production use.

Requirements:
- Clean responsive layout
- Consistent buttons
- Consistent tables
- Search inputs
- Filter dropdowns
- Empty states
- Loading states
- Error states
- Success/error toast notifications
- Confirmation dialog for delete
- Clear offline/online indicator
- Clear sync status labels
```

Acceptance criteria:

```text
UI mudah dipakai petugas lapangan.
Scanner page tidak ramai.
Tombol check-in jelas.
Error QR invalid jelas.
Status offline/sync jelas.
```

---

## Step 22 - Security Hardening

Prompt ke Codex:

```text
Apply basic security hardening.

Requirements:
- Validate all API inputs.
- Enforce role-based access on all protected routes.
- Never expose password hashes.
- QR must contain token only.
- Prevent unauthorized event access.
- Sanitize imported spreadsheet values.
- Add rate limit or basic protection for check-in endpoint if practical.
```

Acceptance criteria:

```text
Unauthorized access ditolak.
Client viewer tidak bisa mutate data.
Scanner staff hanya bisa scan/check-in.
Import aman dari data kosong/aneh.
```

---

## Step 23 - Testing

Prompt ke Codex:

```text
Add basic tests for core logic.

Test:
- QR token generation uniqueness
- guest creation
- online check-in success
- double check-in rejection
- invalid QR token rejection
- offline check-in local queue
- sync success
- sync conflict
- dashboard calculation
- report data generation
```

Acceptance criteria:

```text
Core tests tersedia.
Test bisa dijalankan.
Logic check-in dan sync tercover.
```

Command check:

```bash
npm test
npm run lint
npm run build
```

---

## Step 24 - Documentation

Prompt ke Codex:

```text
Create documentation files inside /docs.

Files:
- PROJECT_PLAN.md
- DATABASE_SCHEMA.md
- API_SPEC.md
- USER_ROLES.md
- BUSINESS_RULES.md
- OFFLINE_MODE.md
- QR_CHECKIN_FLOW.md
- DEPLOYMENT.md
- TESTING.md

Use concise markdown.
Explain how to run, seed, test, deploy, download offline data, scan offline, and sync check-ins.
```

Acceptance criteria:

```text
Docs tersedia.
Developer baru bisa memahami project.
Cara offline mode jelas.
Cara deployment jelas.
```

---

## Step 25 - Deployment Prep

Prompt ke Codex:

```text
Prepare project for deployment.

Add:
- .env.example
- production README
- database migration instructions
- seed instructions
- build command
- start command
- deployment notes for Vercel
- deployment notes for VPS
- PWA production notes
- offline mode checklist
```

Acceptance criteria:

```text
Project bisa build production.
Environment variables terdokumentasi.
Migration terdokumentasi.
Deployment steps jelas.
```

Command check:

```bash
npm run lint
npm run build
```

---

# 13. Master Prompt untuk Codex

Gunakan ini sebagai prompt awal di Codex setelah repository siap.

```text
You are building EventPass QR, a hybrid offline-ready event guest management web application.

The app is for Event Organizers to manage events, invited guests, QR code invitations, QR-based guest check-in, offline scanner mode, sync pending check-ins, real-time attendance dashboard, and event reports.

Tech stack:
- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL
- bcrypt
- qrcode
- html5-qrcode
- IndexedDB
- PWA service worker
- xlsx for Excel export
- PDF export library

Core modules:
1. Authentication and role-based access
2. Event management
3. Guest management
4. CSV/Excel guest import
5. Unique QR token generation
6. QR code preview and download
7. Online QR scanner check-in
8. Offline scanner using IndexedDB
9. Pending check-in sync
10. Real-time event dashboard
11. Excel/PDF reports

Roles:
- SUPER_ADMIN
- EVENT_MANAGER
- SCANNER_STAFF
- CLIENT_VIEWER

Business rules:
- QR token must be unique.
- QR token must belong to the selected event.
- QR content must contain only qrToken, not full personal data.
- A guest can only be checked in once on the server.
- Offline device must prevent local double check-in.
- Server sync must detect duplicate check-in conflict.
- Check-in must record scannedById, checkedInAt, gateName, and deviceId.
- Dashboard data must be calculated from database.
- Report export must use real database data.
- Do not hardcode business data except seed data.
- Do not create unnecessary AI, blockchain, payment, or facial recognition features.

Build incrementally.
After each phase, run lint, typecheck, and build.
Fix all errors before continuing.
Prioritize stable MVP.
```

---

# 14. Prompt Kontrol Setelah Setiap Step

Setiap selesai satu step, jalankan prompt ini di Codex:

```text
Before moving to the next phase:
1. Run typecheck.
2. Run lint.
3. Run build.
4. Fix all errors.
5. Summarize changed files.
6. Explain remaining risks.
```

Command:

```bash
npm run lint
npm run build
```

Jika ada test:

```bash
npm test
```

---

# 15. Acceptance Criteria Final MVP

Project dianggap MVP selesai jika:

```text
1. User bisa login sesuai role.
2. Admin bisa membuat event.
3. Admin bisa menambah/import tamu.
4. Sistem membuat QR token unik untuk setiap tamu.
5. QR Code bisa ditampilkan dan diunduh.
6. Petugas bisa scan QR secara online.
7. Petugas bisa download offline data sebelum acara.
8. Petugas bisa scan QR secara offline.
9. Offline check-in masuk ke local pending queue.
10. Saat online kembali, pending check-ins bisa disync.
11. Duplicate check-in ditolak oleh server.
12. Konflik sync ditampilkan jelas.
13. Dashboard menampilkan data kehadiran.
14. Report Excel bisa diunduh.
15. Report PDF bisa diunduh.
```

---

# 16. Risiko Teknis dan Solusi

| Risiko | Solusi |
|---|---|
| Venue tidak ada internet | Offline scanner dengan IndexedDB |
| QR dipakai dua kali | Unique check-in per eventId + guestId |
| Dua device scan tamu yang sama saat offline | Conflict detection saat sync |
| Data tamu berubah setelah offline download | Lock guest list sebelum event |
| Petugas salah pilih event | Scanner harus menampilkan nama event besar-besar |
| QR dari event lain discan | Validasi token terhadap eventId |
| Import Excel berantakan | Import summary dan row validation |
| Data pribadi bocor | QR hanya berisi token |
| Dashboard tidak update karena belum sync | Tampilkan pending sync warning |

---

# 17. Rekomendasi Operasional Hari-H

Sebelum event:

```text
1. Finalisasi daftar tamu.
2. Lock guest list.
3. Login semua device scanner.
4. Buka event yang benar.
5. Download offline data di setiap device.
6. Tes scan 3-5 QR dummy.
7. Pastikan pending sync = 0 sebelum gate dibuka.
```

Saat event:

```text
1. Petugas scan QR.
2. Jika QR valid, tekan Check-in.
3. Jika QR sudah digunakan, arahkan ke supervisor.
4. Jika tamu tidak punya QR, gunakan manual search/token fallback.
5. Pantau pending sync count.
```

Setelah event:

```text
1. Hubungkan device ke internet.
2. Tekan Sync Now di semua device.
3. Pastikan pending sync = 0.
4. Periksa conflict list.
5. Export report final.
```

---

# 18. Versi Paling Cepat Jika Waktu Terbatas

Jika ingin demo cepat, buat hanya:

```text
Login
Event CRUD
Guest CRUD
QR Generator
Online Scanner
Online Check-in
Dashboard Basic
Export Excel
```

Setelah itu baru tambah:

```text
PWA
IndexedDB
Offline Scanner
Sync Pending Check-ins
PDF Report
```

Namun untuk produk EO yang serius, offline scanner sebaiknya masuk MVP.

---

# 19. Definition of Done per Feature

Setiap fitur dianggap selesai hanya jika:

```text
1. UI tersedia.
2. API tersedia jika dibutuhkan.
3. Validasi input tersedia.
4. Error state tersedia.
5. Loading state tersedia.
6. Role permission diterapkan.
7. Data berasal dari database atau IndexedDB sesuai mode.
8. Tidak ada hardcoded fake data kecuali seed.
9. Lint dan build lolos.
```

---

# 20. Catatan untuk Codex

Jangan mengubah scope tanpa alasan kuat.

Prioritaskan:

```text
Stabilitas
Validasi
Offline scanner
Data integrity
Simple UI untuk petugas lapangan
Report yang rapi
```

Jangan prioritaskan:

```text
Animasi berlebihan
Fitur AI
Payment
Marketplace
Face recognition
Blockchain
Mobile native app
```
