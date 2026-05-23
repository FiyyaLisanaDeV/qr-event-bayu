# Deployment

Deployment targets:

- Vercel for standard Next.js deployment.
- VPS when custom runtime or database network control is needed.

Required environment variables are listed in `.env.example`.

For local database setup on Windows, see `docs/LOCAL_DATABASE.md`.

## Database

Set a PostgreSQL connection string:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
```

For local development:

```bash
npm run db:migrate -- --name init
npm run db:seed
```

For production deployment:

```bash
npm run db:deploy
npm run build
npm run start
```

The initial SQL migration is available at:

```text
prisma/migrations/20260521000000_init/migration.sql
```

## Notes

- `npm run build` runs `prisma generate` first.
- Do not commit real `.env` values.
- Seed users use `Password123!` as the default password.

## Vercel

1. Set environment variables in Vercel project settings.
2. Use a hosted PostgreSQL database.
3. Run migrations with `npm run db:deploy`.
4. Build with `npm run build`.

## VPS

1. Install Node.js and PostgreSQL.
2. Set `.env` with production `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `APP_URL`.
3. Install dependencies with `npm install`.
4. Run `npm run db:deploy`.
5. Run `npm run build`.
6. Start with `npm run start`.

## Offline Checklist

- Serve the app over HTTPS in production.
- Open scanner/offline pages once while online.
- Confirm the service worker is registered.
- Download offline data on every scanner device.
- Test one dummy QR before the event.
- Confirm pending sync count is zero before opening gates.
