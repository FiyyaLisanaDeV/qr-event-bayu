# Testing

Planned test areas:

- QR token generation
- Guest creation
- Online check-in
- Duplicate check-in rejection
- Offline queue
- Sync success and conflict
- Dashboard calculations
- Report generation

Run tests:

```bash
npm test
```

Run quality checks:

```bash
npm run typecheck
npm run lint
npm run build
```

Current tests:

- QR token prefix and uniqueness.
- Event slug normalization.
- Percentage formatting.
- Empty sync summary.

Pending once PostgreSQL is available:

- Seed login.
- Guest creation.
- Online check-in success.
- Duplicate check-in rejection.
- Offline pending queue.
- Sync success and conflict.
- Dashboard calculations.
- Report export data.
