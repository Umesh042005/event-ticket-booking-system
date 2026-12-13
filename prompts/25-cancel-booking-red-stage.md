# Task prompt

Create the failing TDD tests for booking cancellation.

Do not implement cancellation production code yet. This task is only the Red stage.

Endpoint:

POST /api/bookings/:id/cancel

Expected behavior:

1. An unauthenticated request should return HTTP 401.
2. The user who created the booking should be able to cancel it.
3. A different USER must not be able to cancel someone else’s booking and should receive HTTP 403.
4. An ADMIN must not be able to cancel another user’s booking unless the ADMIN is also the booking owner.
5. A successful cancellation should return HTTP 200.
6. The booking status should change from CONFIRMED to CANCELLED.
7. cancelledAt should be populated.
8. The cancelled booking’s tickets should be added back to availableSeats.
9. totalSeats must not change.
10. A booking cannot be cancelled twice; a second cancellation should return HTTP 409.
11. A booking cannot be cancelled after the event has started; return HTTP 400.
12. A non-existing booking ID should return HTTP 404.
13. An invalid booking ID should return a validation error.
14. If cancellation fails, the booking status and availableSeats must remain unchanged.
15. Cancellation must update the booking and event inventory atomically.

Use the existing JWT authentication and Prisma conventions.

Testing requirements:

- Create database-backed USER and ADMIN fixtures.
- Create future events and confirmed bookings.
- Create bookings owned by different users.
- Create a past/started event booking for cancellation rejection.
- Verify booking status, cancelledAt, and availableSeats directly through Prisma.
- Clean up bookings, events, and users reliably.
- Run with --runInBand.
- Avoid database hook timeouts and open-handle warnings.
- Do not implement cancellation routes, controllers, services, schemas, or Prisma logic yet.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not weaken assertions.
- Do not create a Git commit automatically.
- Do not expose secrets or database credentials.

Use these expected status codes:

- 401 for unauthenticated requests
- 403 for non-owner requests
- 400 for invalid IDs or cancellation after event start
- 404 for missing bookings
- 409 for already-cancelled bookings

Run:

npm test -- --runInBand tests/bookings/cancel-booking.test.ts

The tests are expected to fail because POST /api/bookings/:id/cancel has not been implemented yet.

After completing the task, create:

prompts/25-cancel-booking-red-stage.md

Save the exact task prompt and complete response, including files, commands, failures, cleanup details, warnings, and assumptions. Do not summarize or invent content. Do not include secrets.

Report:

1. Test files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no cancellation production code was added
5. Confirmation that no open-handle warning occurred

# Implementation response

Created the database-backed cancellation Red-stage suite:

- `backend/tests/bookings/cancel-booking.test.ts`

The tests cover unauthenticated access, owner cancellation, USER and ADMIN ownership restrictions, ADMIN self-owned cancellation, repeated cancellation, started-event rejection, missing and invalid booking IDs, rollback invariants, status and `cancelledAt`, seat restoration, unchanged `totalSeats`, and atomic booking/inventory expectations. Fixtures use PostgreSQL through the existing Prisma client and clean up bookings before events and users. No cancellation production code was added.

## Command and result

Command:

`npm test -- --runInBand tests/bookings/cancel-booking.test.ts`

Result:

- Test suites: 1 failed, 1 total
- Tests: 10 failed, 1 passed, 11 total
- The passing test was the non-existing booking ID case, which already receives HTTP 404.
- The other failures are expected Red-stage failures because `POST /api/bookings/:id/cancel` is not implemented and returns HTTP 404 instead of the expected authentication, authorization, validation, conflict, or success responses.
- No database setup or cleanup hook timeout occurred.
- No open-handle warning occurred.

## Files and production-code confirmation

- Created `backend/tests/bookings/cancel-booking.test.ts`.
- Created `prompts/25-cancel-booking-red-stage.md`.
- No cancellation route, controller, service, schema, or Prisma production logic was added.
- No Prisma schema was modified.
- No secrets or database credentials were included.
- No Git commit was created.
