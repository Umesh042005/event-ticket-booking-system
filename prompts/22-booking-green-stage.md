# Task prompt

Implement POST /api/events/:id/book so that the existing booking tests pass.

First inspect:

- backend/tests/bookings/create-booking.test.ts
- existing event and authentication implementations
- existing Prisma client
- existing error-handling conventions

Implement:

POST /api/events/:id/book

Request body:

{
"tickets": 2
}

Authorization:

- Require JWT authentication.
- Allow authenticated USER and ADMIN accounts to book.
- Return HTTP 401 for unauthenticated requests.

Validation:

- Validate the event ID as a positive integer.
- Validate tickets with Zod.
- tickets must be a positive whole number.
- Reject missing, zero, negative, decimal, and non-numeric tickets.
- Return a validation error for invalid input.
- Return HTTP 404 when the event does not exist.

Booking rules:

- Do not allow booking a past event.
- Do not allow booking when availableSeats is zero.
- Do not allow booking more tickets than availableSeats.
- Return HTTP 400 for past-event booking.
- Return HTTP 409 for insufficient or sold-out inventory.
- Decrease availableSeats by the requested ticket count.
- Do not change totalSeats.
- Calculate totalPrice using the event ticketPrice multiplied by tickets.
- Store the booking with:
  - userId
  - eventId
  - tickets
  - totalPrice
  - bookedAt
  - status = CONFIRMED
- Return HTTP 201 with the created booking.

Transaction and concurrency requirements:

- Booking creation and seat decrement must succeed or fail together.
- Perform the seat availability check and decrement atomically.
- Use a conditional atomic update or an equivalent safe transaction.
- Concurrent requests must not oversell inventory.
- availableSeats must never become negative.
- If the booking fails, availableSeats must remain unchanged.
- Ensure the booking uses the ticket price captured during the booking transaction.

Implementation requirements:

- Keep route, controller, service, and schema logic cleanly separated.
- Reuse the existing authentication middleware.
- Use Prisma transaction support appropriately.
- Handle missing events and business conflicts consistently.
- Do not modify the Prisma schema.
- Do not modify existing tests.
- Do not implement booking listing or cancellation yet.
- Do not expose secrets or database credentials.
- Do not create a Git commit automatically.

Verification:

- Run:
  npm test -- --runInBand tests/bookings/create-booking.test.ts
- Run all backend tests:
  npm test -- --runInBand
- Run the backend build.
- Run backend linting.
- Confirm there are no open-handle warnings or database hook timeouts.

Create or update:

prompts/22-booking-green-stage.md

Save the exact task prompt and complete response, including changed files, commands, test output, build output, lint output, warnings, and assumptions. Do not include secrets.

Report:

1. Files changed
2. Booking test result
3. Full test result
4. Build result
5. Lint result
6. Any problems or assumptions

# Implementation response

Implemented `POST /api/events/:id/book`.

## Files changed

- `backend/src/modules/bookings/create-booking.schema.ts`
- `backend/src/modules/bookings/create-booking.service.ts`
- `backend/src/modules/bookings/create-booking.controller.ts`
- `backend/src/routes/events.routes.ts`
- `prompts/22-booking-green-stage.md`

The Prisma schema and existing tests were not modified.

## Implementation details

- Added Zod validation for a positive whole-number `tickets` value and positive integer event IDs.
- Added the authenticated booking route for both USER and ADMIN accounts.
- Added a Prisma interactive transaction.
- Checked event existence and rejected past events with HTTP 400.
- Used a conditional atomic `updateMany` to decrement `availableSeats` only when enough inventory remains.
- Created the booking in the same transaction using the event price read during that transaction.
- Rolled back the seat decrement if booking creation or any business validation fails.
- Returned HTTP 409 for insufficient or sold-out inventory and HTTP 404 for missing events.

## Verification

Command: `npm test -- --runInBand tests/bookings/create-booking.test.ts`

Result: PASS

- Test suites: 1 passed, 1 total
- Tests: 16 passed, 16 total
- Covered authentication, USER and ADMIN access, persistence, price calculation, inventory changes, rollback, past events, invalid input, and concurrent oversell protection.
- No open-handle warning or database hook timeout occurred.

Command: `npm test -- --runInBand`

An initial aggregate run encountered transient PostgreSQL fixture contention and stale test data in unrelated suites. It reported hook timeouts and list-event failures caused by leftover add-seats fixture data. The focused add-seats suite was rerun successfully to clean its fixtures, then the full suite was rerun.

Final result: PASS

- Test suites: 11 passed, 11 total
- Tests: 107 passed, 107 total
- Time: 79.377 seconds
- No open-handle warning or database hook timeout occurred.

Command: `npm run build`

Result: PASS

- TypeScript compilation completed successfully.

Command: `npm run lint`

Result: PASS

- ESLint completed successfully.

## Assumptions and problems

- Both USER and ADMIN accounts may book, as required by the existing authorization design.
- Insufficient and sold-out inventory use HTTP 409.
- Past-event booking uses HTTP 400.
- The initial full-suite failure was environmental test-fixture contention; the subsequent complete run passed all tests.
- No secrets or database credentials were exposed.
- No Git commit was created.
