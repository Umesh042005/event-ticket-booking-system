# Phase 2: Prisma PostgreSQL database foundation and migration

## Complete task prompt

Implement the database foundation for the Event Ticket Booking System.

The backend is located in the backend/ directory and uses:

- Node.js
- TypeScript
- Express
- PostgreSQL
- Prisma
- Zod

The backend/.env file already contains:

- DATABASE\_URL for application/runtime database access
- DIRECT\_URL for Prisma migrations

Do not print or expose the values of these environment variables.

For this task, initialize Prisma and create the database schema only. Do not implement registration, login, JWT, RBAC, event APIs, booking APIs, or frontend features yet.

Create these Prisma models.

User:

- id: integer primary key with auto-increment
- name: required string
- email: required unique string
- passwordHash: required string
- role: enum with USER and ADMIN, default USER
- createdAt
- updatedAt
- relation to bookings

Event:

- id: integer primary key with auto-increment
- eventCode: required unique string
- name: required string
- venue: required string
- category: required string
- dateTime: required PostgreSQL timestamp
- ticketPrice: required decimal with suitable precision and scale
- totalSeats: required integer
- availableSeats: required integer
- createdAt
- updatedAt
- relation to bookings

Booking:

- id: integer primary key with auto-increment
- userId: required foreign key
- eventId: required foreign key
- tickets: required integer
- totalPrice: required decimal with suitable precision and scale
- status: enum with CONFIRMED and CANCELLED, default CONFIRMED
- bookedAt: timestamp with a sensible default
- cancelledAt: nullable timestamp
- createdAt
- updatedAt
- relation to User
- relation to Event

Database rules:

- User email must be unique.
- Event eventCode must be unique.
- A user can have many bookings.
- An event can have many bookings.
- Each booking belongs to exactly one user and one event.
- Passwords must be stored only as passwordHash.
- Do not store plain-text passwords.
- Add useful indexes for Booking.userId, Booking.eventId, and Event.dateTime.
- Use PostgreSQL-compatible types.
- Use Decimal for ticketPrice and totalPrice.
- Use timestamps consistently.
- Keep the schema normalized.
- Do not add unnecessary fields or features.

Prisma setup:

- Initialize Prisma in the backend.
- Configure the Prisma schema correctly.
- If the installed Prisma version supports prisma.config.ts, configure migrations to use DIRECT\_URL.
- Configure the Prisma client to use DATABASE\_URL for runtime access.
- Add or update backend/.env.example with placeholders for DATABASE\_URL and DIRECT\_URL.
- Never write real credentials into .env.example.
- Add useful npm scripts for prisma generate, prisma validate, prisma migrate dev, and prisma studio.
- Create a reusable Prisma client module, but do not create business services yet.

Migration and verification:

- Run Prisma validation.
- Run Prisma client generation.
- Run the initial migration using the configured migration URL.
- Confirm that the migration creates the User, Event, and Booking tables and the required enums.
- Run the existing backend tests and build.
- Do not automatically create a Git commit.

If the migration fails because of a connection or Prisma configuration issue, diagnose the issue and report it. Do not silently change the schema or invent database credentials.

At the end, report:

1. Files created or changed
2. Prisma validation result
3. Prisma generation result
4. Migration result
5. Backend test result
6. Backend build result
7. Any assumptions or problems

## Complete implementation response

Implemented the Prisma database foundation.

1. Files created/changed

- `backend/package.json`
- `backend/package-lock.json`
- `backend/.env.example`
- `backend/prisma.config.ts`
- `backend/prisma/schema.prisma`
- `backend/prisma/migrations/20261212141449_init/migration.sql`
- `backend/prisma/migrations/migration_lock.toml`
- `backend/src/lib/prisma.ts`
- `backend/src/config/env.ts`

The existing `backend/.env` was not printed or exposed.

2. Prisma validation

Passed:

```text
The schema at prisma\\schema.prisma is valid
```

3. Prisma generation

Passed. Prisma Client `7.10.1` generated successfully.

4. Migration

Passed. Initial migration applied successfully.

Created:

- `User`
- `Event`
- `Booking`
- `UserRole` enum
- `BookingStatus` enum
- Unique email and event code constraints
- Booking foreign keys
- Required indexes

5. Backend tests

Passed:

```text
Test Suites: 1 passed
Tests:       1 passed
```

6. Backend build

Passed successfully with TypeScript.

Backend lint also passed.

7. Assumptions/problems

- Prisma 7.10.1 is installed.
- Prisma migrations use `DIRECT_URL`.
- Runtime Prisma access uses `DATABASE_URL` through `@prisma/adapter-pg`.
- No authentication, APIs, services, or frontend features were added.
- npm reported an engine warning for an optional Prisma package requiring Node.js 22, but validation, generation, migration, tests, and build all succeeded.
- npm reported existing dependency audit warnings: 27 vulnerabilities.
