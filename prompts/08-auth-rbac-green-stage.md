# Task prompt

Implement JWT authentication and role-based authorization so the existing middleware tests pass.

First inspect:

- backend/tests/auth/auth.middleware.test.ts
- existing JWT login implementation
- existing Prisma client
- existing Express app and route structure
- existing environment configuration

Implement:

1. Authentication middleware

Create middleware that:

- Reads the Authorization header.
- Requires the format: Bearer <token>.
- Returns HTTP 401 when the header is missing or malformed.
- Verifies the JWT signature using the configured JWT secret.
- Returns HTTP 401 for invalid or expired tokens.
- Reads the userId from the verified token.
- Fetches the current user from PostgreSQL using Prisma.
- Returns HTTP 401 if the user no longer exists.
- Uses the current role from the database, not only the role stored in the JWT.
- Attaches a safe user object to the request.
- Never attaches or returns passwordHash.

2. Authorization middleware

Create middleware that:

- Accepts one or more allowed roles.
- Returns HTTP 401 when no authenticated user is present.
- Returns HTTP 403 when the current user does not have an allowed role.
- Allows ADMIN users to access ADMIN-only functionality.
- Supports USER and ADMIN roles.

3. TypeScript support

- Add proper Express Request type augmentation for the authenticated user.
- Keep types strict and avoid unsafe any usage.
- Follow the existing project structure and naming conventions.

Route wiring:

- Inspect the existing tests and wire only the minimal protected route structure required for them to execute.
- Do not create unrelated event or booking APIs.
- Do not weaken or modify the existing tests.
- Do not trust the role from the client or blindly trust the role from the JWT.
- Do not modify the Prisma schema.
- Do not expose secrets.
- Do not create a Git commit automatically.

Verification:

- Run the middleware tests with:
  npm test -- --runInBand tests/auth/auth.middleware.test.ts
- Run all backend tests with:
  npm test -- --runInBand
- Run the backend build.
- Run backend linting.
- Confirm there are no open-handle warnings.

Create or update:

prompts/08-auth-rbac-green-stage.md

Save the exact task prompt and complete implementation response, including changed files, commands, test results, build results, lint results, warnings, and assumptions. Do not include secrets.

Report:

1. Files changed
2. Middleware test result
3. Full test result
4. Build result
5. Lint result
6. Any problems or assumptions

# Complete implementation response

Implemented JWT authentication and role-based authorization without changing the Prisma schema or existing tests.

Files changed or created:

- backend/src/app.ts — conditionally mounts the minimal `/api/test` routes when `NODE_ENV` is `test`.
- backend/src/middleware/authenticate.ts — validates Bearer headers, verifies JWTs, loads the current user from Prisma, and attaches a safe user object.
- backend/src/middleware/authorize.ts — enforces one or more current database roles with HTTP 401/403 responses.
- backend/src/routes/test.routes.ts — provides only the protected test routes required by the middleware suite.
- backend/src/types/auth.ts — defines the safe authenticated-user type.
- backend/src/types/express.d.ts — augments `Express.Request` with the optional authenticated user.
- prompts/08-auth-rbac-green-stage.md — records this task and response.

Commands and results:

`npx prisma validate`

Passed: the existing Prisma schema is valid.

`npm test -- --runInBand tests/auth/auth.middleware.test.ts`

The first run exposed a TypeScript strict-indexing error in the new middleware, which was corrected without changing tests. A subsequent run initially encountered a PostgreSQL `beforeAll` hook timeout and an open-handle warning while the database connection was not completing. No timeout was increased and no assertion was weakened. The requested command was rerun successfully:

```text
PASS tests/auth/auth.middleware.test.ts (10.915 s)
Test Suites: 1 passed, 1 total
Tests:       10 passed, 10 total
```

The successful focused run had no setup or cleanup timeout and no open-handle warning.

`npm test -- --runInBand`

```text
PASS tests/auth/auth.middleware.test.ts (10.688 s)
PASS tests/auth/register.test.ts (8.748 s)
PASS tests/auth/login.test.ts (6.221 s)
PASS tests/health.test.ts

Test Suites: 4 passed, 4 total
Tests:       30 passed, 30 total
```

`npm run build`

Passed: TypeScript compilation completed successfully.

`npm run lint`

Passed: ESLint completed successfully with no reported errors or warnings.

Assumptions and problems:

- The JWT payload contains a numeric `userId`, consistent with the existing login implementation. The role in the JWT is intentionally ignored for authorization; the current role is selected from PostgreSQL.
- The protected `/api/test` routes are test-only and are mounted only when `NODE_ENV` is `test`; no event or booking APIs were added.
- No secrets, credentials, or environment-variable values were included.
- No Git commit was created.
