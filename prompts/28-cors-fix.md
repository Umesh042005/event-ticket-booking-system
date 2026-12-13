# Task prompt

Fix the local frontend-to-backend CORS issue.

Requirements:

- Modify only backend CORS configuration and related package files.
- Add the cors package if it is not already installed.
- Allow the local frontend origin:
  [http://localhost:5173](http://localhost:5173)
- Allow common Vite fallback origin if needed:
  [http://localhost:5174](http://localhost:5174)
- Allow HTTP methods:
  GET, POST, PUT, DELETE, OPTIONS
- Allow the Authorization and Content-Type headers.
- Register CORS middleware before API routes in backend/src/app.ts.
- Do not expose database credentials or secrets.
- Do not change authentication, authorization, Prisma schema, or business logic.
- Do not weaken existing tests.
- Do not create a Git commit automatically.

Verify:

cd backend
npm run build
npm run lint
npm test -- --runInBand

Then verify manually:

- Start backend with npm run dev.
- Start frontend with npm run dev.
- Register a new user from the frontend.
- Confirm the browser no longer reports a CORS error.

Update prompts/28-cors-fix.md with this complete prompt and complete implementation response.

# Implementation response

Implemented the local CORS configuration without changing authentication, authorization, Prisma schema, API business logic, or existing assertions.

## Files created or changed

- `backend/src/app.ts`
- `backend/package.json`
- `backend/package-lock.json`
- `prompts/28-cors-fix.md`

## Implementation details

- Added the `cors` runtime package and `@types/cors` development package.
- Registered CORS middleware after JSON parsing and before all API routes.
- Allowed origins `http://localhost:5173` and `http://localhost:5174`.
- Allowed methods `GET`, `POST`, `PUT`, `DELETE`, and `OPTIONS`.
- Allowed headers `Authorization` and `Content-Type`.
- No secrets or database credentials were added or exposed.

## Verification commands and results

From `backend`:

- `npm run build` — PASS. TypeScript compilation completed successfully.
- `npm run lint` — PASS. No lint errors were reported.
- `npm test -- --runInBand` — PASS. 13 test suites passed and 124 tests passed.

## Manual local verification

- Started the backend with `npm run dev`.
- Started the frontend with `npm run dev`.
- Frontend smoke check returned HTTP 200 from `http://localhost:5173`.
- Backend health check with Origin `http://localhost:5173` returned HTTP 200 and `Access-Control-Allow-Origin: http://localhost:5173`.
- Registered a temporary smoke-test user through the backend with Origin `http://localhost:5173`; registration returned HTTP 201 and the expected CORS response header.
- Removed the temporary smoke-test user from PostgreSQL after verification.
- Stopped both local development servers after verification.

## Assumptions and remaining notes

- The Vite development server uses its default port when available; both configured localhost origins are allowed.
- `npm install` reported existing dependency audit findings and an existing Node engine warning from a Prisma-related package; these did not affect build, lint, tests, or the CORS smoke test.
- No Git commit was created.
