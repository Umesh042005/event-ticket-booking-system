# Task prompt

Create the failing TDD tests for event search.

Do not implement event search production code yet. This task is only the Red stage.

Endpoint:

GET /api/events/search

The endpoint must require JWT authentication. Both USER and ADMIN roles may search events.

Use these query parameters:

- name
- venue
- category
- fromDate
- toDate
- minPrice
- maxPrice

Expected behavior:

1. Unauthenticated requests should return HTTP 401.
2. Authenticated USER requests should return HTTP 200.
3. Authenticated ADMIN requests should return HTTP 200.
4. Search by name should match relevant events.
5. Search by venue should match relevant events.
6. Search by category should match relevant events.
7. Search by fromDate and toDate should return events within the date range.
8. Search by minPrice and maxPrice should return events within the price range.
9. Multiple query parameters should combine using AND behavior.
10. Search should be case-insensitive for text fields.
11. Past events should not be returned.
12. Sold-out upcoming events should remain searchable.
13. No matching events should return HTTP 200 with an empty array.
14. Invalid date or price query parameters should return a validation error.

Create realistic PostgreSQL event fixtures with different names, venues, categories, dates, and prices.

Testing requirements:

- Use the existing JWT authentication middleware.
- Use database-backed tests with Prisma.
- Clean up test events and users reliably.
- Run with --runInBand.
- Avoid database hook timeouts and open-handle warnings.
- Do not implement event search routes, controllers, services, schemas, or Prisma logic yet.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not weaken or remove assertions.
- Do not create a Git commit automatically.
- Do not expose secrets or database credentials.

Run:

npm test -- --runInBand tests/events/search-events.test.ts

The tests are expected to fail because GET /api/events/search has not been implemented yet.

After completing the task, create:

prompts/13-event-search-red-stage.md

Save the exact task prompt and complete response, including files, commands, test output, failures, cleanup details, warnings, and assumptions. Do not summarize or invent content. Do not include secrets.

Report:

1. Test files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no event-search production code was added
5. Confirmation that no open-handle warning occurred

# Complete implementation response

Created the database-backed Red-stage tests for `GET /api/events/search` without implementing event-search production code.

Files created:

- backend/tests/events/search-events.test.ts
- prompts/13-event-search-red-stage.md

The test suite creates dedicated USER and ADMIN fixtures and realistic upcoming, past, sold-out, and varied event fixtures in PostgreSQL. It tests authentication, USER and ADMIN access, case-insensitive name/venue/category search, date and price ranges, AND behavior across multiple filters, exclusion of past events, inclusion of sold-out events, empty results, and invalid date/price parameters. `beforeEach` creates isolated fixtures; `afterEach` removes test events and users; `afterAll` disconnects the shared Prisma client.

Command:

`npm test -- --runInBand tests/events/search-events.test.ts`

Result:

```text
FAIL tests/events/search-events.test.ts (33.365 s)
Test Suites: 1 failed, 1 total
Tests:       15 failed, 15 total
```

Failure summary:

- Every test received HTTP 404 because `GET /api/events/search` has not been implemented.
- The expected statuses were 401 for the unauthenticated case, 200 for valid authenticated searches, and 400 for invalid date/price query parameters.

No event-search route, controller, service, schema, or Prisma production logic was added. The Prisma schema and existing tests were not modified.

No open-handle warning or database hook-timeout warning occurred. No secrets, database URLs, or credentials were included, and no Git commit was created.
