# Phase 1: Initial project setup

## Complete task prompt

You are working as a software engineer on an Event Ticket Booking System.

We are building a full-stack application with this stack:

- Backend: Node.js, TypeScript, Express
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Database: PostgreSQL hosted on Supabase
- ORM: Prisma
- Authentication: JWT
- Password hashing: bcrypt
- Validation: Zod
- Backend testing: Jest and Supertest

Create the initial project structure in the current repository.

Required structure:

- backend/
- frontend/
- prompts/
- README.md

For this task, only set up the project. Do not implement registration, login, events, bookings, or business logic yet.

Backend setup:

- Initialize a TypeScript Express application.
- Add a GET /api/health endpoint.
- Add environment variable support.
- Add basic error-handling middleware.
- Add scripts for development, build, test, and linting.
- Configure Jest and Supertest.
- Add .env.example.
- Add a proper .gitignore.
- Do not commit secrets.

Frontend setup:

- Initialize a React TypeScript Vite application.
- Configure Tailwind CSS.
- Add a basic application shell.
- Do not implement authentication or event pages yet.

Project rules:

- Use clean and maintainable folder structure.
- Use strict TypeScript settings.
- Do not use an in-memory database.
- Do not install unnecessary dependencies.
- Do not automatically create a Git commit.
- Do not modify unrelated existing files.

After implementation:

1. Run the backend build.
2. Run the backend tests.
3. Run the frontend build.
4. Report the files created or changed.
5. Report all commands and their results.
6. Mention any assumptions or problems.

## Complete implementation response

Implemented the initial project structure.

Created:

- `backend/`
  - TypeScript Express app
  - `GET /api/health`
  - dotenv/Zod environment configuration
  - Error-handling middleware
  - Jest/Supertest health test
  - ESLint, strict TypeScript, `.env.example`
  - `package.json` and lockfile
- `frontend/`
  - React + TypeScript + Vite
  - Tailwind CSS configuration
  - Basic application shell
  - `package.json` and lockfile
- `prompts/README.md`
- Root `README.md`
- Root `.gitignore`

Verification:

- Backend build: passed
- Backend tests: passed — 1 test suite, 1 test
- Backend lint: passed
- Frontend build: passed

Notes:

- No Git commit was created.
- No secrets were added.
- Prisma/JWT/bcrypt were not initialized yet because no database schema or authentication logic was requested.
- Initial npm installation was blocked by offline cache; the approved network retry succeeded.

