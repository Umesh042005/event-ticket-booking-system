# Task prompt

Create the failing TDD tests for listing upcoming events.

Do not implement event listing production code yet. This task is only the Red stage.

Endpoint:

GET /api/events

Access rules:

- An unauthenticated request should return HTTP 401.
- An authenticated USER should be able to view events.
- An authenticated ADMIN should be able to view events.

Expected behavior:

1. Return HTTP 200 for an authenticated USER.
2. Return HTTP 200 for an authenticated ADMIN.
3. Return only events whose dateTime is in the future.
4. Do not return past events.
5. Include sold-out upcoming events in the listing.
6. Sort upcoming events by dateTime in ascending order.
7. Return the event fields needed by the frontend:
   - id
   - eventCode
   - name
   - venue
   - category
   - dateTime
   - ticketPrice
   - totalSeats
   - availableSeats
8. Return an empty result successfully when no upcoming events exist.

Use the existing JWT authentication middleware and Prisma conventions.

Testing requirements:

- Create database-backed USER and ADMIN fixtures.
- Create upcoming, past, and sold-out test events.
- Clean up test events and users reliably.
- Run tests with --runInBand.
- Avoid database hook timeouts and open-handle warnings.
- Do not implement the GET /api/events route yet.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not create a Git commit automatically.
- Do not expose secrets or database credentials.

Run:

npm test -- --runInBand tests/events/list-events.test.ts

The tests are expected to fail because GET /api/events has not been implemented yet.

After completing the task, create:

prompts/11-event-list-red-stage.md

Save the exact task prompt and complete response, including test output, failures, cleanup details, warnings, and assumptions. Do not summarize or invent content. Do not include secrets.

Report:

1. Test files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no event-listing production code was added
5. Confirmation that no open-handle warning occurred

# Complete implementation response

Created the database-backed Red-stage tests for `GET /api/events` without implementing event-listing production code.

Files created:

- backend/tests/events/list-events.test.ts
- prompts/11-event-list-red-stage.md

The test suite creates dedicated USER and ADMIN fixtures, plus past, upcoming, and sold-out events in PostgreSQL. It verifies authentication, USER and ADMIN access, future-event filtering, exclusion of past events, inclusion of sold-out events, ascending date ordering, required frontend fields, and an empty result. `beforeEach` creates isolated fixtures; `afterEach` removes test events and users; `afterAll` disconnects the shared Prisma client.

Command:

`npm test -- --runInBand tests/events/list-events.test.ts`

Result:

```text
FAIL tests/events/list-events.test.ts (14.91 s)
Test Suites: 1 failed, 1 total
Tests:       4 failed, 4 total
```

Failure summary:

- The unauthenticated request expected HTTP 401 but received HTTP 404.
- The authenticated USER request expected HTTP 200 but received HTTP 404.
- The authenticated ADMIN request expected HTTP 200 but received HTTP 404.
- The empty-result request expected HTTP 200 but received HTTP 404.

The failures are expected because `GET /api/events` has not been implemented. No event-listing route, controller, service, validation, or Prisma production code was added. The Prisma schema and existing tests were not modified.

No open-handle warning or database hook-timeout warning occurred. No secrets, database URLs, or credentials were included, and no Git commit was created.
