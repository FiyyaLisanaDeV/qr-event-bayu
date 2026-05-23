# Local Database Setup

EventPass QR uses PostgreSQL. The default local connection is:

```text
postgresql://postgres:postgres@localhost:5432/eventpass_qr?schema=public
```

## Windows With Chocolatey

Open PowerShell as Administrator, then run:

```powershell
choco install postgresql16 --params '/Password:postgres /Port:5432' --ia '--enable-components server,commandlinetools' -y
```

Close and reopen PowerShell, then create the database:

```powershell
createdb -U postgres -h localhost -p 5432 eventpass_qr
```

If prompted for a password, use:

```text
postgres
```

## Project Commands

Run these from the project directory:

```powershell
cd "C:\Users\mulya\Documents\Eo Project\eventpass-qr"
npm run db:migrate -- --name init
npm run db:seed
npm run dev
```

Check the database connection:

```powershell
npm run db:check
```

When the app is running, the HTTP health endpoint is available at:

```text
http://localhost:3000/api/health
```

## Troubleshooting

If npm says it cannot find `package.json`, you are in the wrong directory. Run:

```powershell
cd "C:\Users\mulya\Documents\Eo Project\eventpass-qr"
```

If Prisma returns `P1001`, PostgreSQL is not running or is not reachable at
`localhost:5432`.

Check for a PostgreSQL service:

```powershell
Get-Service | Where-Object { $_.DisplayName -match "PostgreSQL" }
```

Start it if installed:

```powershell
Start-Service postgresql-x64-16
```

The service name may differ depending on the installer.

If `db:seed` says `DATABASE_URL` is required, confirm `.env` exists and contains
the local connection string above.
