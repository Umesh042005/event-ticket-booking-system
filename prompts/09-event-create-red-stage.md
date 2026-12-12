# Task prompt

Create the failing TDD tests for admin event creation.

Do not implement event creation production code yet. This task is only the Red stage.

Endpoint:

POST /api/events

Expected request body:

{
"eventCode": "CONF-2026-001",
"name": "Tech Conference 2026",
"venue": "Bangalore Convention Centre",
"category": "conference",
"dateTime": "2027-06-15T10:00:00.000Z",
"ticketPrice": 1500,
"totalSeats": 500
}

Expected behavior:

1. An authenticated ADMIN should be able to create an event.
2. A valid request should return HTTP 201.
3. availableSeats should initially equal totalSeats.
4. The response should include:
   - id
   - eventCode
   - name
   - venue
   - category
   - dateTime
   - ticketPrice
   - totalSeats
   - availableSeats
5. An unauthenticated request should return HTTP 401.
6. A USER should not be allowed to create an event and should receive HTTP 403.
7. A duplicate eventCode should return HTTP 409.
8. Invalid input should return a validation error:
   - eventCode is required
   - name is required
   - venue is required
   - category is required
   - dateTime must be a valid date
   - ticketPrice must be positive
   - totalSeats must be a positive whole number
9. The event should be stored in PostgreSQL.

Use the existing JWT authentication and RBAC conventions.

Testing requirements:

- Use database-backed tests with the configured Prisma client.
- Create the required USER and ADMIN fixtures.
- Clean up created users and events reliably.
- Run tests with --runInBand where appropriate.
- Avoid open-handle warnings and database hook timeouts.
- Do not implement event routes, controllers, services, validation, or Prisma logic yet.
- Do not modify the Prisma schema.
- Do not modify existing authentication tests.
- Do not weaken or remove assertions.
- Do not create a Git commit automatically.
- Do not expose secrets or database credentials.

Run:

npm test -- --runInBand tests/events/create-event.test.ts

The tests are expected to fail because POST /api/events has not been implemented yet.

After completing the task, create:

prompts/09-event-create-red-stage.md

Save the exact task prompt and complete response, including files, commands, failures, cleanup details, warnings, and assumptions. Do not summarize or invent content. Do not include secrets.

Report:

1. Test files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no event production code was added
5. Confirmation that no open-handle warning occurred

# Complete implementation response

Created the database-backed Red-stage tests for `POST /api/events` without implementing event production code.

Files created:

- backend/tests/events/create-event.test.ts
- prompts/09-event-create-red-stage.md

The test suite creates dedicated ADMIN and USER fixtures in PostgreSQL, signs JWTs using the existing environment configuration, tests authentication and authorization, checks duplicate event codes and validation cases, verifies `availableSeats`, and checks persistence through Prisma. Cleanup deletes test events first, then test users, and disconnects the shared Prisma client in `afterAll`.

Command:

`npm test -- --runInBand tests/events/create-event.test.ts`

Result:

The suite failed as expected because `POST /api/events` is not implemented. The requests received HTTP 404 instead of the expected 201, 401, 403, 409, and 400 responses. The persistence test also failed because no event was created by the missing endpoint.

No event route, controller, service, validation, or Prisma production logic was added. The Prisma schema and existing authentication tests were not modified.

No open-handle warning or database hook-timeout warning occurred in the completed test run. No secrets, database URLs, or credentials were included, and no Git commit was created.
