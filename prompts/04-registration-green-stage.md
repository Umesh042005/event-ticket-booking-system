# Phase 4: Registration Green-stage

## Complete task prompt

Implement user registration so that the existing registration tests pass.

First inspect the existing tests in:
backend/tests/auth/register.test.ts

Implement only this endpoint:

POST /api/auth/register

Requirements:

- Accept name, email, and password.
- Validate input with Zod.
- Name must be at least 2 characters.
- Email must be valid.
- Password must be at least 8 characters.
- Normalize the email consistently.
- Reject duplicate email with HTTP 409.
- Hash passwords with bcrypt.
- Never store plain-text passwords.
- Create new users with the default USER role.
- Return HTTP 201 for valid registration.
- Never return passwordHash or the original password.
- Follow the response structure expected by the existing tests.
- Handle Prisma unique-constraint errors safely.

Use the existing Express, Prisma, Zod, and error-handling structure.

Do not implement:

- Login
- JWT
- RBAC
- Events
- Bookings
- Frontend features
- Prisma schema changes

Do not modify the existing registration tests just to make them pass.
Do not create a Git commit automatically.
Do not expose secrets or database credentials.

Verification:

- Run the registration test suite.
- Run all backend tests.
- Run the backend build.
- Run backend linting.

After implementation, create:

prompts/04-registration-green-stage.md

That file must contain the exact task prompt and the complete implementation response, including changed files, commands, test output, build output, lint output, errors, warnings, and assumptions. Do not summarize or invent content. Do not include secrets.

Report:

1. Files changed
2. Registration test result
3. Full test result
4. Build result
5. Lint result
6. Any problems or assumptions

## Complete implementation response

Implemented user registration at `POST /api/auth/register`.

1. Files changed

- `backend/package.json`
- `backend/package-lock.json`
- `backend/src/app.ts`
- `backend/src/middleware/errorHandler.ts`
- `backend/src/modules/auth/register.schema.ts`
- `backend/src/modules/auth/register.service.ts`
- `backend/src/modules/auth/register.controller.ts`
- `backend/src/routes/auth.routes.ts`
- `prompts/04-registration-green-stage.md`

The existing registration tests and Prisma schema were not modified.

Implementation details:

- Zod validates and normalizes name/email input.
- Passwords are hashed with bcrypt using 12 rounds.
- New users use Prisma's default `USER` role.
- Password fields are excluded from the response through an explicit Prisma select.
- Prisma `P2002` unique-constraint errors return HTTP 409.
- Validation errors return HTTP 400.

2. Registration test result

Command:

```bash
npm test -- tests/auth/register.test.ts
```

Result:

```text
PASS tests/auth/register.test.ts (36.603 s)
  POST /api/auth/register
    √ creates a user with valid registration data (5595 ms)
    √ returns HTTP 201 for a successful registration (4272 ms)
    √ stores the password as a bcrypt hash and assigns USER by default (5115 ms)
    √ never exposes passwordHash or the original password (2958 ms)
    √ returns HTTP 409 when the email is already registered (7219 ms)
    √ returns a validation error when name is missing (399 ms)
    √ returns a validation error when name is too short (738 ms)
    √ returns a validation error when email is invalid (475 ms)
    √ returns a validation error when password is missing (457 ms)
    √ returns a validation error when password is too short (273 ms)

Test Suites: 1 passed, 1 total
Tests:       10 passed, 10 total
Time:        37.442 s
```

3. Full test result

The first full-suite run had one transient PostgreSQL/Jest hook timeout:

```text
FAIL tests/auth/register.test.ts
thrown: "Exceeded timeout of 5000 ms for a hook."

PASS tests/health.test.ts

Test Suites: 1 failed, 1 passed, 2 total
Tests:       1 failed, 10 passed, 11 total
```

The full suite was rerun successfully.

Command:

```bash
npm test
```

Result:

```text
PASS tests/auth/register.test.ts (19.481 s)
PASS tests/health.test.ts

Test Suites: 2 passed, 2 total
Tests:       11 passed, 11 total
Time:        20.981 s
```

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

6. Problems or assumptions

- The first full test run encountered a transient 5-second `beforeEach` database hook timeout; the immediate rerun passed all 11 tests.
- Installing bcrypt emitted the existing Prisma optional-package Node.js engine warning: `@prisma/streams-local@0.1.11` requires Node.js `>=22.0.0`, while the environment uses Node.js `v20.20.2`.
- npm reported 27 dependency audit vulnerabilities during installation; no audit fixes were applied because that was outside the requested scope.
- No secrets or database credentials were printed or added.
- No Git commit was created.

