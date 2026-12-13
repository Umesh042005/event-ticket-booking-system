# Task prompt

Create the failing TDD tests for viewing the authenticated user’s bookings.

Do not implement booking history production code yet. This task is only the Red stage.

Endpoint:

GET /api/bookings/me

Expected behavior:

1. An unauthenticated request should return HTTP 401.
2. An authenticated USER should receive HTTP 200.
3. An authenticated ADMIN should also receive HTTP 200 for their own bookings.
4. The response should contain only bookings belonging to the authenticated user.
5. The response must not include another user’s bookings.
6. Each booking should include:
   - id
   - eventId
   - userId
   - tickets
   - totalPrice
   - bookedAt
   - status
   - event details needed by the frontend
7. Include both CONFIRMED and CANCELLED bookings.
8. Return an empty array when the authenticated user has no bookings.
9. Sort bookings by bookedAt in descending order, newest first.

Testing requirements:

- Create database-backed USER and ADMIN fixtures.
- Create bookings for multiple users and events.
- Include both confirmed and cancelled bookings.
- Verify user isolation.
- Clean up bookings, events, and users reliably.
- Run with --runInBand.
- Avoid database hook timeouts and open-handle warnings.
- Do not implement booking-history routes, controllers, services, or Prisma logic yet.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not weaken assertions.
- Do not create a Git commit automatically.
- Do not expose secrets or database credentials.

Run:

npm test -- --runInBand tests/bookings/my-bookings.test.ts

The tests are expected to fail because GET /api/bookings/me has not been implemented yet.

After completing the task, create:

prompts/23-my-bookings-red-stage.md

Save the exact task prompt and complete response, including files, commands, failures, cleanup details, warnings, and assumptions. Do not summarize or invent content. Do not include secrets.

Report:

1. Test files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no booking-history production code was added
5. Confirmation that no open-handle warning occurred

# Implementation response

Created the database-backed Red-stage test suite:

- `backend/tests/bookings/my-bookings.test.ts`

The tests cover unauthenticated access, USER access, ADMIN access to the administrator’s own bookings, user isolation, confirmed and cancelled bookings, event details, newest-first ordering, and the empty-booking result. Fixtures use PostgreSQL through the existing Prisma client and clean up bookings before events and users. No booking-history production code was added.

## Command and result

Command:

`npm test -- --runInBand tests/bookings/my-bookings.test.ts`

Result:

- Test suites: 1 failed, 1 total
- Tests: 6 failed, 6 total
- All failures are expected Red-stage failures because `GET /api/bookings/me` is not implemented and returns HTTP 404.
- The unauthenticated test expected HTTP 401 and the authenticated tests expected HTTP 200.
- No setup or cleanup hook timeout occurred.
- No open-handle warning occurred.

## Files and production-code confirmation

- Created `backend/tests/bookings/my-bookings.test.ts`.
- Created `prompts/23-my-bookings-red-stage.md`.
- No booking-history route, controller, service, or Prisma production logic was added.
- No Prisma schema was modified.
- No secrets or database credentials were included.
- No Git commit was created.
