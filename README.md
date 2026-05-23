# EventPass QR

Hybrid offline-ready event guest management web app for Event Organizers.

This repository is being built incrementally following `../project.md`.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma
- bcrypt
- qrcode
- html5-qrcode
- IndexedDB
- PWA service worker
- xlsx
- pdfmake

## Getting Started

Install dependencies:

```bash
npm install
```

Create environment file:

```bash
cp .env.example .env
```

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Quality Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Prisma

Set `DATABASE_URL` in `.env` before running database commands:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/eventpass_qr?schema=public"
```

Format, validate, and generate the Prisma client:

```bash
npm run prisma:format
npm run prisma:validate
npm run prisma:generate
```

Create and apply the local development migration:

```bash
npm run db:migrate -- --name init
```

Check whether PostgreSQL is reachable:

```bash
npm run db:check
```

Apply migrations in production:

```bash
npm run db:deploy
```

Seed sample users, event, and guests:

```bash
npm run db:seed
```

For Windows local PostgreSQL setup and common errors like `P1001` or missing
`package.json`, see `docs/LOCAL_DATABASE.md`.

Default seed password:

```text
Password123!
```

Seed users:

- `superadmin@eventpass.local`
- `manager@eventpass.local`
- `scanner@eventpass.local`
- `client@eventpass.local`

## Project Structure

- `prisma/` - Prisma schema and seed entrypoint
- `docs/` - project documentation
- `src/app/` - Next.js App Router pages and API routes
- `src/components/` - reusable UI and feature components
- `src/lib/` - shared utilities and integrations
- `src/services/` - domain service layer
- `src/types/` - shared TypeScript types
