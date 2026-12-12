# Phase 3: Registration Red-stage failing tests

## Complete task prompt

Create the first failing tests for user registration.

Do not implement the registration route, controller, service, or database logic yet. This task is only the Red stage of TDD.

Endpoint:

POST /api/auth/register

Test these requirements:

1. Valid input should eventually create a user:
   {
   "name": "Rahul Sharma",
   "email": "rahul\@example.com",
   "password": "StrongPass123"
   }

2. Valid registration should eventually return HTTP 201.

3. Password must be stored as a secure hash, never plain text.

4. Response must never expose passwordHash or the original password.

5. Duplicate email should eventually return HTTP 409.

6. Invalid input should return a validation error:

- name is required and at least 2 characters
- email must be valid
- password is required and at least 8 characters

7. New users should receive the USER role by default.

Use Jest and Supertest with the existing Express app structure.

Requirements:

- Use the configured PostgreSQL database.
- Keep tests isolated and clean up created test records.
- Do not use an in-memory database.
- Do not modify the Prisma schema.
- Do not implement production registration code.
- Do not create a Git commit automatically.
- Do not expose database credentials.

Run the registration tests. They are expected to fail because the endpoint does not exist yet.

Report:

1. Test files created
2. Test command
3. Failure summary
4. Confirmation that no production registration code was added

## Complete implementation response

1. Test file created

- `backend/tests/auth/register.test.ts`

The tests use Supertest, the existing Express app, and the configured Prisma PostgreSQL client. Test users are cleaned up before and after each test.

2. Test command

```bash
cd backend
npm test -- tests/auth/register.test.ts
```

3. Failure summary

Expected Red-stage failures:

- 10 tests failed
- All requests received HTTP `404`
- Expected responses included:
  - `201` for valid registration
  - `409` for duplicate email
  - `400` for invalid input

The endpoint does not exist yet, so the failures confirm the tests are correctly red.

4. Production code confirmation

No production registration route, controller, service, Prisma logic, or schema changes were added. Database credentials were not exposed.

