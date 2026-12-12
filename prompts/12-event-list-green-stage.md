# Task prompt

Implement GET /api/events so that the existing event listing tests pass.

First inspect:

- backend/tests/events/list-events.test.ts
- existing authentication middleware
- existing event creation implementation
- existing Prisma client
- existing Express route structure
- existing error-handling conventions

Implement:

GET /api/events

Requirements:

- Require JWT authentication.
- Allow both USER and ADMIN roles.
- Return HTTP 401 for unauthenticated requests.
- Return HTTP 200 for authenticated USER requests.
- Return HTTP 200 for authenticated ADMIN requests.
- Return only events whose dateTime is later than the current time.
- Exclude past events.
- Include sold-out upcoming events.
- Sort results by dateTime in ascending order.
- Return the event fields expected by the existing tests.
- Return a successful empty result when no upcoming events exist.

Use Prisma to query the database.

Implementation requirements:

- Keep route, controller, and service logic cleanly separated.
- Reuse the existing authentication middleware.
- Do not add unnecessary role restrictions; both USER and ADMIN may view events.
- Do not implement search, update, delete, add-seats, booking, or cancellation yet.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not expose secrets or database credentials.
- Do not create a Git commit automatically.

Verification:

- Run:
  npm test -- --runInBand tests/events/list-events.test.ts
- Run all backend tests:
  npm test -- --runInBand
- Run the backend build.
- Run backend linting.
- Confirm there are no open-handle warnings or database hook timeouts.

Create or update:

prompts/12-event-list-green-stage.md

Save the exact task prompt and complete response, including changed files, commands, test results, build results, lint results, warnings, and assumptions. Do not include secrets.

Report:

1. Files changed
2. Event listing test result
3. Full test result
4. Build result
5. Lint result
6. Any problems or assumptions

# Complete implementation response

Implemented `GET /api/events` for authenticated users.

Files changed or created:

- backend/src/modules/events/list-events.service.ts — queries future events with Prisma, selects frontend fields, and sorts by dateTime ascending.
- backend/src/modules/events/list-events.controller.ts — returns the event array with HTTP 200 and forwards errors.
- backend/src/routes/events.routes.ts — wires `GET /api/events` through the existing JWT authentication middleware.
- prompts/12-event-list-green-stage.md — records this task and response.

The endpoint allows both USER and ADMIN roles because it uses authentication without an additional role restriction. Past events are excluded using `dateTime > new Date()`. Sold-out events remain eligible because `availableSeats` is not used as a filter. Empty results are returned as an empty array.

Verification commands and results:

`npm test -- --runInBand tests/events/list-events.test.ts`

```text
PASS tests/events/list-events.test.ts (16.335 s)
Test Suites: 1 passed, 1 total
Tests:       4 passed, 4 total
```

`npm test -- --runInBand`

```text
PASS tests/events/list-events.test.ts (12.536 s)
PASS tests/events/create-event.test.ts (5.873 s)
PASS tests/auth/register.test.ts (8.068 s)
PASS tests/auth/login.test.ts (7.391 s)
PASS tests/auth/auth.middleware.test.ts
PASS tests/health.test.ts

Test Suites: 6 passed, 6 total
Tests:       46 passed, 46 total
```

`npm run build`

Passed: TypeScript compilation completed successfully.

`npm run lint`

Passed: ESLint completed successfully with no reported errors or warnings.

Problems and assumptions:

- The response is a root-level array because the existing listing tests expect `response.body` to be an array.
- The Prisma schema and existing tests were not modified.
- No search, update, delete, add-seats, booking, or cancellation features were added.
- No secrets, database URLs, or credentials were included.
- No open-handle warnings or database hook timeouts occurred in the final focused or full test runs.
- No Git commit was created.
