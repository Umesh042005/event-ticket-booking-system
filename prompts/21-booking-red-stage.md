# Task prompt

Create the failing TDD tests for ticket booking.

Do not implement booking production code yet. This task is only the Red stage.

Endpoint:

POST /api/events/:id/book

Request body:

{
"tickets": 2
}

Access rules:

- An unauthenticated request should return HTTP 401.
- An authenticated USER should be able to book tickets.
- An authenticated ADMIN may also book tickets unless the existing authorization design explicitly restricts booking to USER accounts.

Expected behavior:

1. A valid booking should return HTTP 201.
2. The booking should be stored in PostgreSQL.
3. The booking should contain:
   - userId
   - eventId
   - tickets
   - totalPrice
   - bookedAt
   - status = CONFIRMED
4. totalPrice should equal the event ticketPrice at booking time multiplied by the requested tickets.
5. availableSeats should decrease by the requested ticket count.
6. totalSeats should not change during booking.
7. tickets must be a positive whole number.
8. Booking more tickets than availableSeats should be rejected.
9. A booking request for a sold-out event should be rejected.
10. Booking a past event should be rejected.
11. A missing event ID should return HTTP 404.
12. An invalid event ID should return a validation error.
13. Invalid ticket quantities should return a validation error:
    - missing tickets
    - zero
    - negative number
    - decimal number
    - non-numeric value
14. The event price used in totalPrice must be the price stored at booking time.
15. Concurrent booking requests must not oversell the event or make availableSeats negative.
16. If a booking cannot be completed, availableSeats must remain unchanged.

Use the existing JWT authentication and Prisma conventions.

Important transaction requirements to test:

- Booking creation and seat decrement must succeed or fail together.
- Seat availability must be checked atomically.
- Concurrent bookings must preserve the correct final availableSeats value.
- Do not allow two requests to book more tickets than the available inventory.

Testing requirements:

- Create database-backed USER, ADMIN, future-event, past-event, and sold-out-event fixtures.
- Use the configured PostgreSQL database.
- Clean up bookings, events, and users reliably.
- Run with --runInBand.
- Avoid database hook timeouts and open-handle warnings.
- Do not implement booking routes, controllers, services, schemas, or Prisma logic yet.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not weaken assertions.
- Do not create a Git commit automatically.
- Do not expose secrets or database credentials.

Run:

npm test -- --runInBand tests/bookings/create-booking.test.ts

The tests are expected to fail because POST /api/events/:id/book has not been implemented yet.

After completing the task, create:

prompts/21-booking-red-stage.md

Save the exact task prompt and complete response, including files, commands, failures, cleanup details, warnings, and assumptions. Do not summarize or invent content. Do not include secrets.

Report:

1. Test files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no booking production code was added
5. Confirmation that no open-handle warning occurred

# Implementation response

Created the database-backed failing booking tests at:

- `backend/tests/bookings/create-booking.test.ts`

The suite covers authentication, USER and ADMIN access, successful booking shape and persistence, price-at-booking calculation, inventory decrement, past and sold-out events, overbooking rollback, invalid IDs and ticket quantities, and concurrent booking oversell protection. Fixtures use the configured Prisma PostgreSQL client and clean up bookings before events and users. No booking route, controller, service, schema, or Prisma production logic was added.

## Commands and results

Command:

`npm test -- --runInBand tests/bookings/create-booking.test.ts`

An initial run found a TypeScript strictness error in the test assertion (`bookings[0]` could be undefined). The assertion was corrected to use optional access without weakening the expected value.

Two subsequent attempts reached the PostgreSQL setup hook but exceeded Jest's default five-second hook limit before fixture creation. The cleanup query was simplified to delete bookings by fixture user IDs rather than using a relation filter. No timeout was increased.

The final run completed the database setup and produced the expected Red-stage endpoint failures:

- Test suites: 1 failed, 1 total
- Tests: 15 failed, 1 passed, 16 total
- The one passing test was the non-existing event ID test, which already receives HTTP 404.
- The remaining failures received HTTP 404 because `POST /api/events/:id/book` is not implemented. They expected the future booking, authentication, validation, and business responses.
- No open-handle warning was reported in the final run.

## Files and production-code confirmation

- Created `backend/tests/bookings/create-booking.test.ts`.
- Created `prompts/21-booking-red-stage.md`.
- No booking production code was added.
- No Prisma schema was modified.
- No secrets or database credentials were included.
- No Git commit was created.

## Assumptions

- Both USER and ADMIN accounts are allowed to book because the existing authorization design does not impose a booking-only USER restriction.
- Overbooking and sold-out inventory are asserted as HTTP 409 conflicts.
- Past-event rejection is asserted as HTTP 400 validation/business rejection.
