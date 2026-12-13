# Task prompt

Create the failing TDD tests for admin event deletion.

Do not implement event deletion production code yet. This task is only the Red stage.

Endpoint:

DELETE /api/events/:id

Expected behavior:

1. An unauthenticated request should return HTTP 401.
2. A USER should receive HTTP 403.
3. An ADMIN should be able to delete an existing event.
4. Successful deletion should return HTTP 204 with no response body.
5. The deleted event should no longer exist in PostgreSQL.
6. A non-existing event ID should return HTTP 404.
7. An invalid event ID should return a validation error.

Use the existing JWT authentication and authorization middleware.

Testing requirements:

- Create database-backed ADMIN and USER fixtures.
- Create events for deletion scenarios.
- Clean up events and users reliably.
- Run with --runInBand.
- Avoid database hook timeouts and open-handle warnings.
- Do not implement delete routes, controllers, services, schemas, or Prisma production logic.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not weaken assertions.
- Do not create a Git commit automatically.
- Do not expose secrets or database credentials.

Run:

npm test -- --runInBand tests/events/delete-event.test.ts

The tests are expected to fail because DELETE /api/events/:id has not been implemented yet.

After completing the task, create:

prompts/17-event-delete-red-stage.md

Save the exact task prompt and complete response, including files, commands, failures, cleanup details, warnings, and assumptions. Do not include secrets.

Report:

1. Test files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no delete production code was added
5. Confirmation that no open-handle warning occurred

# Complete implementation response

Created the database-backed Red-stage tests for `DELETE /api/events/:id` without implementing event-deletion production code.

Files created:

- backend/tests/events/delete-event.test.ts
- prompts/17-event-delete-red-stage.md

The test suite creates dedicated ADMIN and USER fixtures and a target event in PostgreSQL. It tests authentication and authorization, HTTP 204 with no response body, deletion persistence, missing IDs, and invalid route IDs. `beforeEach` creates isolated fixtures; `afterEach` removes test events and users; `afterAll` disconnects the shared Prisma client.

Command:

`npm test -- --runInBand tests/events/delete-event.test.ts`

Result:

```text
FAIL tests/events/delete-event.test.ts (16.138 s)
Test Suites: 1 failed, 1 total
Tests:       5 failed, 1 passed, 6 total
```

The unauthenticated, USER, ADMIN-success, persistence, and invalid-ID cases received HTTP 404 instead of their expected 401, 403, 204, and 400 responses. The non-existing-ID test passed because the unmapped endpoint also returns HTTP 404.

No delete route, controller, service, schema, or Prisma production logic was added. The Prisma schema and existing tests were not modified.

No open-handle warning or database hook-timeout warning occurred. No secrets, database URLs, or credentials were included, and no Git commit was created.
