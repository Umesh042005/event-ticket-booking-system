# Phase 7: JWT authentication and RBAC Red-stage

## Complete task prompt

Create failing tests for JWT authentication and role-based authorization middleware.

Do not implement the middleware yet. This task is only the Red stage of TDD.

Create tests in:

backend/tests/auth/auth.middleware.test.ts

Authentication middleware requirements:

1. A request without an Authorization header should return HTTP 401.
2. A request with an invalid Bearer token should return HTTP 401.
3. A request with an expired JWT should return HTTP 401.
4. A request with a valid JWT for an existing user should:
   - verify the token
   - fetch the current user from the database
   - attach the current user to the request
   - exclude passwordHash from the attached user
5. If the JWT contains a userId for a user that no longer exists, return HTTP 401.
6. The current role must come from the database, not be trusted only from the JWT. If a user’s database role changes, authorization must use the current database role.

Authorization middleware requirements:

1. An ADMIN user should be allowed to access an ADMIN-only route.
2. A USER accessing an ADMIN-only route should receive HTTP 403.
3. An unauthenticated request should receive HTTP 401.
4. Authorization should support checking required roles such as USER and ADMIN.

Testing requirements:

- Follow the existing TypeScript, Jest, Prisma, and JWT project conventions.
- Use realistic JWTs signed with the configured test secret where appropriate.
- Use the configured PostgreSQL database when testing current-user lookup.
- Clean up all test data and database resources.
- Avoid open-handle warnings.
- Keep authentication and authorization tests separate where practical.
- Do not implement authentication middleware.
- Do not implement authorization middleware.
- Do not add event routes or booking routes.
- Do not modify the Prisma schema.
- Do not weaken or remove assertions.
- Do not create a Git commit automatically.
- Do not expose secrets or database credentials.

Run:

npm test -- --runInBand tests/auth/auth.middleware.test.ts

The tests are expected to fail because the middleware has not been implemented yet.

After completing the task, create or update:

prompts/07-auth-rbac-red-stage.md

Save the exact task prompt and complete response, including changed files, test command, failures, warnings, assumptions, and resource-cleanup details. Do not summarize or invent content. Do not include secrets.

Report:

1. Test files created or changed
2. Failing test result
3. Failure summary
4. Confirmation that no production middleware was implemented
5. Confirmation that no open-handle warning occurred

## Complete implementation response

Created the failing JWT authentication and role-based authorization test suite.

1. Test files created or changed

- `backend/tests/auth/auth.middleware.test.ts`
- `prompts/07-auth-rbac-red-stage.md`

The test suite:

- Creates database-backed USER and ADMIN fixtures.
- Signs realistic JWTs with the configured environment secret without exposing its value.
- Covers missing, invalid, expired, and stale-user tokens.
- Covers current database-role lookup and ADMIN-only authorization.
- Cleans up all test users and disconnects Prisma in the suite-level `afterAll` hook.

2. Failing test result

Command:

```bash
npm test -- --runInBand tests/auth/auth.middleware.test.ts
```

Result:

```text
FAIL tests/auth/auth.middleware.test.ts (14.338 s)
  authentication middleware
    × returns HTTP 401 when the Authorization header is missing (62 ms)
    × returns HTTP 401 for an invalid Bearer token (24 ms)
    × returns HTTP 401 for an expired JWT (20 ms)
    × fetches the current user and attaches safe user data to the request (20 ms)
    × returns HTTP 401 when the JWT user no longer exists (277 ms)
    × uses the current database role when the user role changes (123 ms)
  authorization middleware
    × allows an ADMIN user to access an ADMIN-only route (18 ms)
    × returns HTTP 403 when a USER accesses an ADMIN-only route (14 ms)
    × returns HTTP 401 for an unauthenticated request to an ADMIN-only route (12 ms)
    × supports USER and ADMIN as required roles (25 ms)

Test Suites: 1 failed, 1 total
Tests:       10 failed, 10 total
Time:        15.145 s
Ran all test suites matching /tests\\\\auth\\\\auth.middleware.test.ts/i.
```

3. Failure summary

- All 10 tests executed and failed because the protected test routes and authentication/authorization middleware do not exist yet.
- The current Express app returned HTTP `404` for the expected future `401`, `403`, and `200` responses.
- No production middleware or protected routes were added.

An initial test-only TypeScript error occurred because the JWT helper's `expiresIn` parameter was inferred as a generic string. It was corrected by typing it as `SignOptions['expiresIn']`; no production code was changed for that issue.

4. Production middleware confirmation

No authentication middleware, authorization middleware, login code, event routes, booking routes, Prisma schema changes, or frontend code was added. No Git commit was created.

5. Resource cleanup and warnings

- Test users are deleted in the suite-level `afterAll` hook.
- The existing Prisma client is disconnected in the suite-level `afterAll` hook.
- The final test run produced no setup/teardown timeout.
- The final test run produced no open-handle warning.
- No secrets or database credentials were printed or included.

