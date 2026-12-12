# Phase 5: Login Red-stage

## Complete task prompt

Create the failing TDD tests for user login.

Do not implement login production code yet. This task is only the Red stage.

Endpoint:

POST /api/auth/login

Expected behavior:

1. A registered user with the correct email and password should eventually receive HTTP 200.
2. A successful login should eventually return:
   - a JWT token
   - safe user information
   - the user role
3. The response must never expose passwordHash or the plain-text password.
4. An unknown email should return HTTP 401.
5. An incorrect password should return HTTP 401.
6. Invalid input should return a validation error:
   - email must be valid
   - password is required
7. Error messages for unknown email and incorrect password should not reveal which credential was incorrect.

Use Jest and Supertest with the existing Express and Prisma setup.

Follow the existing test conventions and create test data using the configured PostgreSQL database. Clean up test users after each test.

Do not implement:

- Login controller
- Login service
- JWT generation
- RBAC
- Event APIs
- Booking APIs

Do not modify the Prisma schema.
Do not modify existing registration tests.
Do not create a Git commit automatically.
Do not expose secrets or database credentials.

Run the login test suite. It is expected to fail because login has not been implemented yet.

After completing the task, create:

prompts/05-login-red-stage.md

Save the exact prompt and complete response, including changed files, test output, failures, assumptions, and commands. Do not summarize or invent content. Do not include secrets.

Report:

1. Files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no login production code was added

## Complete implementation response

Created the failing login test suite.

1. Files created or changed

- `backend/tests/auth/login.test.ts`
- `prompts/05-login-red-stage.md`

No existing registration tests, Prisma schema, or production login code were modified.

The test suite uses the configured PostgreSQL database, creates a bcrypt-hashed test user, and cleans up the test user before and after each test.

2. Failing test result

Command:

```bash
npm test -- tests/auth/login.test.ts
```

Result:

```text
FAIL tests/auth/login.test.ts (53.277 s)
  POST /api/auth/login
    × returns HTTP 200 for a registered user with the correct credentials (4741 ms)
    × returns a JWT token and safe user information with the user role (2586 ms)
    × does not expose passwordHash or the plain-text password (3418 ms)
    × returns HTTP 401 for an unknown email (1900 ms)
    × returns HTTP 401 for an incorrect password (10026 ms)
    × does not reveal whether the email or password was incorrect (5207 ms)
    × returns a validation error when email is invalid (4456 ms)
    × returns a validation error when email is missing (6288 ms)
    × returns a validation error when password is missing (5334 ms)

Test Suites: 1 failed, 1 total
Tests:       9 failed, 9 total
Time:        54.046 s
Ran all test suites matching /tests\\\\auth\\\\login.test.ts/i.
```

3. Failure summary

- All 9 login tests failed because `POST /api/auth/login` is not implemented and returned HTTP `404` instead of the expected `200`, `401`, or `400` responses.
- One test setup hook and one cleanup hook exceeded Jest's default 5-second timeout during the PostgreSQL-backed test run.
- Jest also reported that the process did not exit one second after completion and suggested checking open handles.

The relevant failure output was:

```text
Expected: 200
Received: 404

Expected: 401
Received: 404

Expected: 400
Received: 404

thrown: "Exceeded timeout of 5000 ms for a hook."
```

4. Production code confirmation

No login controller, login service, JWT generation, RBAC, event API, booking API, Prisma schema, or frontend code was added. No secrets or database credentials were exposed, and no Git commit was created.

## Additional stabilization task prompt

Stabilize the login Red-stage test suite without implementing login.

The login tests are correctly failing because POST /api/auth/login does not exist yet. Preserve all expected assertions and keep those endpoint failures.

Fix only the test setup and teardown problems:

- Investigate the beforeEach and afterEach PostgreSQL hook timeouts.
- Ensure test users are created and deleted reliably.
- Reuse the existing Prisma client correctly.
- Ensure Prisma/database connections are properly closed after the test suite.
- Avoid parallel database contention where appropriate.
- Run the suite with --runInBand if needed.
- Do not increase timeouts merely to hide a connection or cleanup problem.
- Do not modify production login code.
- Do not add login routes, controllers, services, JWT, or RBAC.
- Do not modify the Prisma schema.
- Do not weaken or remove any assertions.
- Do not create a Git commit automatically.

Run:

npm test -- --runInBand tests/auth/login.test.ts

The final expected result is:

- The login assertions fail because the endpoint returns 404.
- No setup or cleanup hook timeout.
- No open-handle warning.
- No production login code added.

Update prompts/05-login-red-stage.md with the exact additional work and complete response. Do not include secrets.

## Additional stabilization implementation response

Stabilized the login Red-stage test suite without implementing login.

Changed files:

- `backend/tests/auth/login.test.ts`
- `prompts/05-login-red-stage.md`

Test lifecycle changes:

- Replaced repeated `beforeEach` user creation with a single `beforeAll` fixture setup.
- Replaced repeated `afterEach` cleanup with deterministic `afterAll` cleanup.
- Continued using the existing shared Prisma client.
- Deleted the test user before setup and after the suite.
- Disconnected Prisma after cleanup.
- Preserved all login assertions.

Command:

```bash
npm test -- --runInBand tests/auth/login.test.ts
```

Result:

```text
FAIL tests/auth/login.test.ts (12.782 s)
  POST /api/auth/login
    × returns HTTP 200 for a registered user with the correct credentials (111 ms)
    × returns a JWT token and safe user information with the user role (18 ms)
    × does not expose passwordHash or the plain-text password (17 ms)
    × returns HTTP 401 for an unknown email (15 ms)
    × returns HTTP 401 for an incorrect password (17 ms)
    × does not reveal whether the email or password was incorrect (29 ms)
    × returns a validation error when email is invalid (15 ms)
    × returns a validation error when email is missing (15 ms)
    × returns a validation error when password is missing (15 ms)

Test Suites: 1 failed, 1 total
Tests:       9 failed, 9 total
Time:        13.692 s
Ran all test suites matching /tests\\\\auth\\\\login.test.ts/i.
```

Failure summary:

- All 9 login assertions fail because `POST /api/auth/login` does not exist and returns HTTP `404`.
- No `beforeEach` or `afterEach` hook timeout occurred.
- No open-handle warning was reported.
- No production login code was added.
- No Prisma schema changes were made.
- No assertions were removed or weakened.
- No secrets or database credentials were included.
