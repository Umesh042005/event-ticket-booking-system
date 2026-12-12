# Phase 6: Login Green-stage

## Complete task prompt

Implement user login so that the existing login tests pass.

First inspect:

- backend/tests/auth/login.test.ts
- existing registration implementation
- existing Prisma client
- existing error handling and route structure

Implement only:

POST /api/auth/login

Requirements:

- Accept email and password.
- Validate input with Zod.
- Normalize the email consistently with registration.
- Find the user by email using Prisma.
- Compare the supplied password with passwordHash using bcrypt.
- Return HTTP 401 for an unknown email.
- Return HTTP 401 for an incorrect password.
- Use the same generic authentication error for both cases.
- Do not reveal whether the email or password was incorrect.
- Generate a signed JWT after successful authentication.
- Include userId and role in the JWT payload.
- Use a JWT secret from environment variables.
- Never expose passwordHash or the plain-text password.
- Return HTTP 200 for successful login.
- Return safe user information and the JWT token.
- Follow the exact response shape expected by the existing tests.

Implementation requirements:

- Follow the existing project structure.
- Reuse existing error-handling middleware.
- Keep validation, controller, and service logic cleanly separated.
- Add only the required dependencies and environment configuration.
- Do not modify the Prisma schema.
- Do not implement events, bookings, or frontend features.
- Do not modify existing registration or login tests just to make them pass.
- Do not expose secrets.
- Do not create a Git commit automatically.

Verification:

- Run the login test suite with --runInBand.
- Run all backend tests with --runInBand.
- Run the backend build.
- Run backend linting.
- Confirm there are no open-handle warnings.

Create or update:

prompts/06-login-green-stage.md

Save the exact prompt and complete response, including changed files, commands, test output, build output, lint output, assumptions, and warnings. Do not include secrets.

Report:

1. Files changed
2. Login test result
3. Full test result
4. Build result
5. Lint result
6. Any problems or assumptions

## Complete implementation response

Implemented user login at `POST /api/auth/login`.

1. Files changed

- `backend/package.json`
- `backend/package-lock.json`
- `backend/src/modules/auth/login.schema.ts`
- `backend/src/modules/auth/login.service.ts`
- `backend/src/modules/auth/login.controller.ts`
- `backend/src/routes/auth.routes.ts`
- `backend/src/lib/prisma.ts`
- `prompts/06-login-green-stage.md`

The Prisma schema and existing registration/login tests were not modified. The existing `JWT_SECRET` environment configuration was used without exposing its value.

Implementation details:

- Zod validates the email and password and normalizes the email to lowercase.
- Prisma finds the user by normalized email.
- bcrypt compares the supplied password with `passwordHash`.
- Unknown emails and incorrect passwords use the same `Invalid email or password` error and HTTP 401 status.
- JWTs are signed with the configured environment secret and include `userId` and `role`.
- The response returns `{ token, user }` with safe user fields only.
- A shared PostgreSQL pool is used by the existing Prisma client. Test-mode idle connections can exit cleanly and remain reusable between Jest test files; production disconnects dispose the pool.

2. Login test result

Command:

```bash
npm test -- --runInBand tests/auth/login.test.ts
```

Result:

```text
PASS tests/auth/login.test.ts (11.94 s)
  POST /api/auth/login
    √ returns HTTP 200 for a registered user with the correct credentials (764 ms)
    √ returns a JWT token and safe user information with the user role (644 ms)
    √ does not expose passwordHash or the plain-text password (648 ms)
    √ returns HTTP 401 for an unknown email (107 ms)
    √ returns HTTP 401 for an incorrect password (649 ms)
    √ does not reveal whether the email or password was incorrect (741 ms)
    √ returns a validation error when email is invalid (13 ms)
    √ returns a validation error when email is missing (10 ms)
    √ returns a validation error when password is missing (15 ms)

Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
Time:        12.662 s
```

No open-handle warning was reported.

3. Full test result

Command:

```bash
npm test -- --runInBand
```

Result:

```text
PASS tests/auth/register.test.ts (17.936 s)
PASS tests/auth/login.test.ts (6.333 s)
PASS tests/health.test.ts

Test Suites: 3 passed, 3 total
Tests:       20 passed, 20 total
Time:        25.616 s
Ran all test suites.
```

No open-handle warning was reported.

4. Build result

Command:

```bash
npm run build
```

Result:

```text
> event-ticket-booking-backend@0.1.0 build
> tsc -p tsconfig.json
```

Build passed with exit code 0.

5. Lint result

Command:

```bash
npm run lint
```

Result:

```text
> event-ticket-booking-backend@0.1.0 lint
> eslint . --ext .ts
```

Lint passed with exit code 0.

6. Problems, warnings, and assumptions

- The first full-suite attempts exposed a shared Prisma-client lifecycle issue: one test file disconnected the shared client before the next file's database fixture ran, causing 5-second hook timeouts and, in one attempt, an open-handle warning.
- A test-only reconnect hook was evaluated but removed because it introduced connection churn. The final fix uses a shared external PostgreSQL pool in `src/lib/prisma.ts` with test-mode `allowExitOnIdle` and production pool disposal.
- npm emitted the existing Prisma optional-package engine warning: `@prisma/streams-local@0.1.11` requires Node.js `>=22.0.0`, while the environment uses Node.js `v20.20.2`.
- npm reported 27 dependency audit vulnerabilities during JWT dependency installation; no audit fixes were applied because that was outside the requested scope.
- No secrets or database credentials were printed or added.
- No Prisma schema changes were made.
- No Git commit was created.

