# Task prompt

Create the failing TDD tests for adding seats to an event.

Do not implement add-seats production code yet. This task is only the Red stage.

Endpoint:

POST /api/events/:id/add-seats

Request body:

{
"seats": 50
}

Expected behavior:

1. An unauthenticated request should return HTTP 401.
2. A USER should receive HTTP 403.
3. An ADMIN should be able to add seats.
4. seats must be a positive whole number.
5. Invalid seats values should return a validation error:
   - missing seats
   - zero
   - negative number
   - decimal number
   - non-numeric value
6. A non-existing event ID should return HTTP 404.
7. A successful request should return HTTP 200 with the updated event.
8. totalSeats should increase by the requested number.
9. availableSeats should increase by the requested number.
10. Existing event details should remain unchanged.
11. The seat update should be performed atomically to avoid lost updates during concurrent requests.

Use the existing JWT authentication and ADMIN authorization middleware.

Testing requirements:

- Create database-backed ADMIN and USER fixtures.
- Create an event with known totalSeats and availableSeats.
- Verify updated values directly through Prisma.
- Clean up events and users reliably.
- Run with --runInBand.
- Avoid database hook timeouts and open-handle warnings.
- Do not implement add-seats routes, controllers, services, schemas, or Prisma logic yet.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not weaken assertions.
- Do not create a Git commit automatically.
- Do not expose secrets or database credentials.

Run:

npm test -- --runInBand tests/events/add-seats.test.ts

The tests are expected to fail because POST /api/events/:id/add-seats has not been implemented yet.

After completing the task, create:

prompts/19-add-seats-red-stage.md

Save the exact task prompt and complete response, including files, commands, failures, cleanup details, warnings, and assumptions. Do not summarize or invent content. Do not include secrets.

Report:

1. Test files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no add-seats production code was added
5. Confirmation that no open-handle warning occurred

# Complete implementation response

Created the database-backed Red-stage tests for `POST /api/events/:id/add-seats` without implementing add-seats production code.

Files created:

- backend/tests/events/add-seats.test.ts
- prompts/19-add-seats-red-stage.md

The test suite creates dedicated ADMIN and USER fixtures and an event with known seat counts in PostgreSQL. It tests authentication and authorization, positive whole-number validation, missing/nonpositive/decimal/non-numeric seats, missing event IDs, successful response values, persistence and unchanged event details, and concurrent requests that must preserve both seat increments. `beforeEach` creates isolated fixtures; `afterEach` removes test events and users; `afterAll` disconnects the shared Prisma client.

Command:

`npm test -- --runInBand tests/events/add-seats.test.ts`

Result:

```text
FAIL tests/events/add-seats.test.ts (19.395 s)
Test Suites: 1 failed, 1 total
Tests:       10 failed, 1 passed, 11 total
```

The endpoint currently returns HTTP 404, so the authentication, authorization, validation, success, persistence, and atomicity assertions fail. The non-existing event-ID test passed because the unmapped endpoint also returns HTTP 404.

No add-seats route, controller, service, schema, or Prisma production logic was added. The Prisma schema and existing tests were not modified.

No open-handle warning or database hook-timeout warning occurred. No secrets, database URLs, or credentials were included, and no Git commit was created.
