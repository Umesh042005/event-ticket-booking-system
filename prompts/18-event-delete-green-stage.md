# Task prompt

Implement DELETE /api/events/:id so that the existing deletion tests pass.

First inspect:

- backend/tests/events/delete-event.test.ts
- existing event update and creation implementations
- existing authentication and authorization middleware
- existing Prisma client
- existing error-handling conventions

Implement:

DELETE /api/events/:id

Requirements:

- Require JWT authentication.
- Allow only the current ADMIN role.
- Return HTTP 401 for unauthenticated requests.
- Return HTTP 403 for USER requests.
- Validate the route ID as a positive integer.
- Return a validation error for an invalid ID.
- Return HTTP 404 when the event does not exist.
- Delete an existing event using Prisma.
- Return HTTP 204 with no response body after successful deletion.
- Confirm the deleted event is no longer present in the database.

Implementation requirements:

- Keep route, controller, service, and validation logic cleanly separated.
- Reuse the existing authentication and ADMIN authorization middleware.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not implement add-seats, booking, or cancellation yet.
- Do not expose secrets or database credentials.
- Do not create a Git commit automatically.

Verification:

- Run:
  npm test -- --runInBand tests/events/delete-event.test.ts
- Run all backend tests:
  npm test -- --runInBand
- Run the backend build.
- Run backend linting.
- Confirm there are no open-handle warnings or database hook timeouts.

Create or update:

prompts/18-event-delete-green-stage.md

Save the exact task prompt and complete response, including changed files, commands, test output, build output, lint output, warnings, and assumptions. Do not include secrets.

Report:

1. Files changed
2. Delete test result
3. Full test result
4. Build result
5. Lint result
6. Any problems or assumptions

# Complete implementation response

Implemented `DELETE /api/events/:id` for ADMIN users.

Files changed or created:

- backend/src/modules/events/delete-event.service.ts — checks event existence and deletes the event through Prisma.
- backend/src/modules/events/delete-event.controller.ts — validates the route ID, maps missing events to HTTP 404, and returns HTTP 204 with no body.
- backend/src/routes/events.routes.ts — wires the protected ADMIN-only delete route.
- prompts/18-event-delete-green-stage.md — records this task and response.

Focused command:

`npm test -- --runInBand tests/events/delete-event.test.ts`

```text
PASS tests/events/delete-event.test.ts (19.345 s)
Test Suites: 1 passed, 1 total
Tests:       6 passed, 6 total
```

Full backend command:

`npm test -- --runInBand`

```text
Test Suites: 9 passed, 9 total
Tests:       80 passed, 80 total
Snapshots:   0 total
```

`npm run build`

Passed: TypeScript compilation completed successfully.

`npm run lint`

Passed: ESLint completed successfully with no reported errors or warnings.

Problems and assumptions:

- The delete controller reuses the existing positive-integer event ID schema from the update implementation.
- Successful deletion uses `response.status(204).send()` and therefore returns no response body.
- The existing Prisma schema and tests were not modified.
- No add-seats, booking, cancellation, secrets, or Git commit were added.
- Focused and full test runs completed without open-handle warnings or database hook timeouts.
