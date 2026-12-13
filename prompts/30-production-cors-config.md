# Task prompt

Make backend CORS configurable for local and production deployment.

Requirements:

- Modify only CORS configuration and related environment/package files.
- Read the allowed frontend origin from CORS\_ORIGIN.
- Keep localhost:5173 and localhost:5174 allowed for local development.
- Support one production frontend URL from CORS\_ORIGIN.
- Update backend/.env.example with:
  CORS\_ORIGIN=[http://localhost:5173](http://localhost:5173)
- Do not expose secrets.
- Do not modify authentication, authorization, Prisma schema, API business logic, or tests.
- Do not create a Git commit automatically.

Verify:

cd backend
npm run build
npm run lint
npm test -- --runInBand

Update prompts/30-production-cors-config.md with the complete prompt and response.

# Implementation response

Implemented configurable backend CORS for local and production deployment.

## Files changed

- `backend/src/app.ts`
- `backend/src/config/env.ts`
- `backend/.env.example`
- `prompts/30-production-cors-config.md`

## Implementation details

- Added `CORS_ORIGIN` to the validated backend environment configuration.
- Defaulted `CORS_ORIGIN` to `http://localhost:5173` for local development.
- Configured CORS to allow the configured `CORS_ORIGIN` plus `http://localhost:5173` and `http://localhost:5174`.
- Preserved the existing allowed methods: `GET`, `POST`, `PUT`, `DELETE`, and `OPTIONS`.
- Preserved the existing allowed headers: `Authorization` and `Content-Type`.
- Added the safe placeholder `CORS_ORIGIN=http://localhost:5173` to `backend/.env.example`.

## Verification commands and results

From `backend`:

- `npm run build` — PASS. TypeScript compilation completed successfully.
- `npm run lint` — PASS. No lint errors were reported.
- `npm test -- --runInBand` — PASS on the final run. 13 test suites passed and 124 tests passed.

The first full test attempt encountered the existing intermittent PostgreSQL fixture-hook contention in the search and update event suites. A clean rerun passed all suites and tests; no CORS-related test failure occurred.

No authentication, authorization, Prisma schema, API business logic, or test assertions were modified. No secrets or database credentials were added or exposed. No Git commit was created.
