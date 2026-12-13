# Task prompt

Implement GET /api/bookings/me so that the existing booking-history tests pass.

First inspect:

- backend/tests/bookings/my-bookings.test.ts
- existing booking creation implementation
- existing authentication middleware
- existing Prisma client
- existing error-handling conventions

Implement:

GET /api/bookings/me

Requirements:

- Require JWT authentication.
- Return HTTP 401 for unauthenticated requests.
- Allow authenticated USER and ADMIN accounts.
- Query bookings only for the current authenticated user.
- Never return another user’s bookings.
- Return HTTP 200 with a root-level array.
- Return an empty array when the user has no bookings.
- Include both CONFIRMED and CANCELLED bookings.
- Include:
  - id
  - userId
  - eventId
  - tickets
  - totalPrice
  - bookedAt
  - status
  - required event details
- Include event information needed by the frontend.
- Sort bookings by bookedAt descending, newest first.

Implementation requirements:

- Use the authenticated user ID from the request.
- Do not accept a userId query parameter for this endpoint.
- Keep route, controller, and service logic cleanly separated.
- Use Prisma relation selection efficiently.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not implement booking cancellation yet.
- Do not expose secrets or database credentials.
- Do not create a Git commit automatically.

Verification:

- Run:
  npm test -- --runInBand tests/bookings/my-bookings.test.ts
- Run all backend tests:
  npm test -- --runInBand
- Run the backend build.
- Run backend linting.
- Confirm there are no open-handle warnings or database hook timeouts.

Create or update:

prompts/24-my-bookings-green-stage.md

Save the exact task prompt and complete response, including changed files, commands, test output, build output, lint output, warnings, and assumptions. Do not include secrets.

Report:

1. Files changed
2. My-bookings test result
3. Full test result
4. Build result
5. Lint result
6. Any problems or assumptions

# Implementation response

Implemented `GET /api/bookings/me`.

## Files changed

- `backend/src/modules/bookings/my-bookings.service.ts`
- `backend/src/modules/bookings/my-bookings.controller.ts`
- `backend/src/routes/bookings.routes.ts`
- `backend/src/app.ts`
- `prompts/24-my-bookings-green-stage.md`

The Prisma schema and existing tests were not modified.

## Implementation details

- Added JWT-protected booking-history routing.
- Used the authenticated `request.user.id`; no user ID query parameter is accepted.
- Queried only the current user’s bookings.
- Included confirmed and cancelled bookings.
- Selected booking fields plus event details needed by the frontend.
- Ordered results by `bookedAt` descending.
- Returned a root-level array, including an empty array when no records exist.

## Verification

Command: `npm test -- --runInBand tests/bookings/my-bookings.test.ts`

Result: PASS

- Test suites: 1 passed, 1 total
- Tests: 6 passed, 6 total

Command: `npm test -- --runInBand`

Result: PASS

- Test suites: 12 passed, 12 total
- Tests: 113 passed, 113 total
- Snapshots: 0 total
- No open-handle warning or database hook timeout occurred.

Command: `npm run build`

Result: PASS

- TypeScript compilation completed successfully.

Command: `npm run lint`

Result: PASS

- ESLint completed successfully.

## Problems and assumptions

- Event details are returned under the booking’s `event` relation and include identifiers, descriptive fields, date/time, pricing, and seat counts.
- No secrets or database credentials were exposed.
- No Git commit was created.
