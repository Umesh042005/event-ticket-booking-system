# Task prompt

Implement GET /api/events/search so that the existing event search tests pass.

First inspect:

- backend/tests/events/search-events.test.ts
- existing GET /api/events implementation
- existing authentication middleware
- existing Prisma client
- existing error-handling conventions

Implement:

GET /api/events/search

The endpoint must:

- Require JWT authentication.
- Allow both USER and ADMIN roles.
- Return HTTP 401 for unauthenticated requests.
- Return HTTP 200 for valid authenticated searches.
- Return only upcoming events whose dateTime is later than the current time.
- Include sold-out upcoming events.
- Return an empty array when there are no matches.

Supported query parameters:

- name
- venue
- category
- fromDate
- toDate
- minPrice
- maxPrice

Search behavior:

- Text searches for name, venue, and category must be case-insensitive.
- Text matching should support relevant partial matches.
- fromDate and toDate must filter the event date range according to the existing tests.
- minPrice and maxPrice must filter the ticket price range according to the existing tests.
- Multiple query parameters must combine with AND behavior.
- Invalid date or price query parameters must return a validation error.
- Return results in a stable dateTime ascending order.

Implementation requirements:

- Validate query parameters with Zod.
- Build one Prisma query using combined filters.
- Keep route, controller, service, and validation logic cleanly separated.
- Reuse the existing authentication middleware.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not implement event update, delete, add-seats, booking, or cancellation yet.
- Do not expose secrets or database credentials.
- Do not create a Git commit automatically.

Important routing requirement:

- Register /api/events/search before any future /api/events/:id route to prevent route conflicts.

Verification:

- Run:
  npm test -- --runInBand tests/events/search-events.test.ts
- Run all backend tests:
  npm test -- --runInBand
- Run the backend build.
- Run backend linting.
- Confirm there are no open-handle warnings or database hook timeouts.

Create or update:

prompts/14-event-search-green-stage.md

Save the exact task prompt and complete response, including changed files, commands, test output, build output, lint output, warnings, and assumptions. Do not include secrets.

Report:

1. Files changed
2. Search test result
3. Full test result
4. Build result
5. Lint result
6. Any problems or assumptions

# Complete implementation response

Implemented `GET /api/events/search` with authenticated USER and ADMIN access.

Files changed or created:

- backend/src/modules/events/search-events.schema.ts — validates text, date, and price query parameters with Zod.
- backend/src/modules/events/search-events.service.ts — builds one Prisma query combining upcoming-date, text, date-range, and price-range filters, ordered by dateTime ascending.
- backend/src/modules/events/search-events.controller.ts — parses query parameters, returns HTTP 200 arrays, and maps validation failures to HTTP 400.
- backend/src/routes/events.routes.ts — registers `/events/search` before the generic `/events` route and reuses JWT authentication.
- prompts/14-event-search-green-stage.md — records this task and response.

Final focused command:

`npm test -- --runInBand tests/events/search-events.test.ts`

```text
PASS tests/events/search-events.test.ts (32.134 s)
Test Suites: 1 passed, 1 total
Tests:       15 passed, 15 total
```

Full backend command:

`npm test -- --runInBand`

```text
Test Suites: 7 passed, 7 total
Tests:       61 passed, 61 total
Snapshots:   0 total
```

`npm run build`

Passed: TypeScript compilation completed successfully.

`npm run lint`

Passed: ESLint completed successfully with no reported errors or warnings.

Problems and assumptions:

- Text filters use case-insensitive partial matching with Prisma `contains`.
- Upcoming events use `dateTime > now`; optional from/to bounds are inclusive with `gte` and `lte`.
- Price bounds are nonnegative numeric values and are applied inclusively.
- The response is a root-level array because the existing tests expect `response.body` to be an array.
- Two earlier isolated focused attempts encountered intermittent PostgreSQL fixture-hook timeouts during test setup/cleanup. No timeout was increased; the final focused run and full suite completed successfully without hook timeouts or open-handle warnings.
- The Prisma schema and existing tests were not modified. No event update/delete, add-seats, booking, or cancellation features were added.
- No secrets, database URLs, or credentials were included, and no Git commit was created.
