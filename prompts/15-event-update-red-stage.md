# Task prompt

Create the failing TDD tests for admin event updates.

Do not implement event update production code yet. This task is only the Red stage.

Endpoint:

PUT /api/events/:id

A valid update request contains:

{
"eventCode": "CONF-2026-UPDATED",
"name": "Updated Tech Conference",
"venue": "Updated Convention Centre",
"category": "conference",
"dateTime": "2027-07-15T10:00:00.000Z",
"ticketPrice": 1800
}

Expected behavior:

1. An unauthenticated request should return HTTP 401.
2. A USER should receive HTTP 403.
3. An ADMIN should be able to update event details.
4. A valid update should return HTTP 200.
5. The updated event should be persisted in PostgreSQL.
6. Updating to an existing eventCode should return HTTP 409.
7. A non-existing event ID should return HTTP 404.
8. Invalid fields should return a validation error.
9. Updating event details must not allow the client to directly change availableSeats.
10. Existing totalSeats and availableSeats should remain unchanged during a normal detail update.

Use the existing authentication and authorization middleware.

Testing requirements:

- Create database-backed ADMIN and USER fixtures.
- Create events for update scenarios.
- Clean up events and users reliably.
- Run with --runInBand.
- Avoid hook timeouts and open-handle warnings.
- Do not implement event update routes, controllers, services, schemas, or Prisma logic.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not weaken assertions.
- Do not create a Git commit automatically.
- Do not expose secrets or database credentials.

Run:

npm test -- --runInBand tests/events/update-event.test.ts

The tests are expected to fail because PUT /api/events/:id has not been implemented yet.

After completing the task, create:

prompts/15-event-update-red-stage.md

Save the exact task prompt and complete response, including files, commands, failures, cleanup details, warnings, and assumptions. Do not include secrets.

Report:

1. Test files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no event-update production code was added
5. Confirmation that no open-handle warning occurred

# Complete implementation response

Created the database-backed Red-stage tests for `PUT /api/events/:id` without implementing event-update production code.

Files created:

- backend/tests/events/update-event.test.ts
- prompts/15-event-update-red-stage.md

The test suite creates dedicated ADMIN and USER fixtures, a target event, and a conflicting event in PostgreSQL. It tests authentication and authorization, successful detail updates, persistence, duplicate event codes, missing IDs, invalid fields, and preservation of `totalSeats` and `availableSeats` when clients attempt to provide seat fields. `beforeEach` creates isolated fixtures; `afterEach` removes test events and users; `afterAll` disconnects the shared Prisma client.

Command:

`npm test -- --runInBand tests/events/update-event.test.ts`

Result:

```text
FAIL tests/events/update-event.test.ts (20.001 s)
Test Suites: 1 failed, 1 total
Tests:       12 failed, 1 passed, 13 total
```

Failure summary:

- The unauthenticated, USER, ADMIN-success, persistence, duplicate-code, validation, and seat-protection cases received HTTP 404 instead of their expected results because `PUT /api/events/:id` is not implemented.
- The non-existing event-ID case passed because the currently unmapped endpoint also returns HTTP 404; this is not production update behavior.

No event-update route, controller, service, schema, or Prisma production logic was added. The Prisma schema and existing tests were not modified.

No open-handle warning or database hook-timeout warning occurred. No secrets, database URLs, or credentials were included, and no Git commit was created.
