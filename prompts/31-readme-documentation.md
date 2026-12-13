# Complete root README documentation task

Complete the root README.md for the Event Ticket Booking System assessment.

Important:
- Modify only README.md and prompts/31-readme-documentation.md.
- Do not modify backend or frontend source code.
- Do not expose secrets, passwords, JWT secrets, database URLs, API keys, or personal information.
- Do not create a Git commit automatically.
- Preserve the existing project implementation and API behavior.

README must include these sections:

1. Project Overview

Explain that this is a full-stack Event Ticket Booking System built with React, Tailwind, Node.js, Express, TypeScript, PostgreSQL, Prisma, JWT, bcrypt, Zod, Jest, and Supertest.

2. Features

Explain USER features:

- User registration
- User login
- Browse upcoming events
- Search and filter events
- View event details
- Book tickets
- View personal bookings
- Cancel personal bookings
- See confirmed and cancelled bookings

Explain ADMIN features:

- Admin-only dashboard
- Create events
- Update events
- Delete events
- Add seats to events
- Manage event details
- Protected admin APIs using RBAC

3. Technology Stack

Include:

Frontend:
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router

Backend:
- Node.js
- Express
- TypeScript
- JWT
- bcrypt
- Zod

Database:
- PostgreSQL hosted on Supabase
- Prisma ORM

Testing:
- Jest
- Supertest
- PostgreSQL-backed integration tests

4. Architecture

Explain:

- Frontend communicates with the backend through REST APIs.
- Backend communicates with PostgreSQL through Prisma.
- Frontend does not directly access Supabase.
- JWT is used for authentication.
- Authorization uses the current role stored in the database.
- USER and ADMIN roles are supported.
- ADMIN represents the event organizer role.
- Public registration creates USER accounts.
- Admin accounts are provisioned separately and are not selectable through public registration.

5. Authentication and Authorization

Explain:

- POST /api/auth/register
- POST /api/auth/login
- JWT Bearer authentication
- Current user lookup from PostgreSQL
- ADMIN-only event management endpoints
- Owner-only booking cancellation
- Frontend route guards are not the only security layer.
- Backend middleware enforces authorization.

6. API Endpoints

Document the important endpoints with method, path, purpose, and authorization.

Authentication:

- POST /api/auth/register
- POST /api/auth/login

Events:

- POST /api/events — ADMIN only
- GET /api/events — authenticated users
- GET /api/events/search — authenticated users
- PUT /api/events/:id — ADMIN only
- DELETE /api/events/:id — ADMIN only
- POST /api/events/:id/add-seats — ADMIN only

Bookings:

- POST /api/events/:id/book — authenticated users
- GET /api/bookings/me — authenticated users
- POST /api/bookings/:id/cancel — booking owner only

7. Business Rules

Explain:

- Event codes must be unique.
- Ticket quantities must be positive whole numbers.
- Bookings cannot exceed available seats.
- Past events cannot be booked.
- Sold-out events cannot be booked.
- Booking price is stored at booking time.
- Booking cancellation is allowed only before the event starts.
- Only the booking owner can cancel.
- A booking cannot be cancelled twice.
- Cancellation restores available seats atomically.
- Seat updates use atomic database operations.
- totalSeats and availableSeats are protected from unauthorized client changes.

8. UI and UX

Explain the Evently “Midnight Ember” theme:

- Warm dark background
- Amber and orange primary actions
- Cream text
- Rounded cards
- Responsive layouts
- Accessible form labels and controls
- Loading, empty, error, and success states
- Mobile and desktop support

9. Local Setup

Explain how to clone and run the project.

Backend:

cd backend
npm install
npx prisma generate
npm run build
npm run dev

Frontend:

cd frontend
npm install
npm run dev

Mention that backend/.env and frontend/.env must be created locally from their respective .env.example files.

Do not include real environment values.

10. Environment Variables

Document variable names only with safe placeholder examples:

Backend:

DATABASE_URL=your_supabase_transaction_pooler_url
DIRECT_URL=your_supabase_session_pooler_url
JWT_SECRET=your_long_random_secret
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

Frontend:

VITE_API_BASE_URL=http://localhost:4000/api

Clearly warn users not to commit .env files or secrets.

11. Testing and Verification

Include these commands:

Backend:

cd backend
npm test -- --runInBand
npm run build
npm run lint

Frontend:

cd frontend
npm run build
npm run lint

Mention the final verified backend result:

- 13 test suites passed
- 124 tests passed
- No open-handle warning
- No database fixture-hook timeout
- Build passed
- Lint passed

Mention frontend build and lint passed.

12. Deployment

Add these actual deployment links:

Frontend:
https://evently-frontend-nu.vercel.app

Backend:
https://evently-backend-1f77.onrender.com

Backend health endpoint:
https://evently-backend-1f77.onrender.com/api/health

Frontend API base URL:
https://evently-backend-1f77.onrender.com/api

Explain that the frontend is deployed on Vercel, the backend is deployed on Render, and the database is hosted on Supabase.

Do not include any secret deployment environment values.

13. Demo Admin Account

Explain that public registration creates USER accounts.

Explain that a separate demo ADMIN account is provisioned in the database for evaluator testing.

Do not include the real admin password in README.

Use a safe instruction such as:

“Use the demo organizer credentials provided separately for assessment evaluation.”

14. Screenshots

Create a section titled:

Screenshots

Add clear placeholders for:

- Login page
- Registration page
- Events discovery page
- Event search/filter UI
- Event details and booking flow
- My bookings page
- Admin dashboard
- Admin event creation/edit form

If screenshot files already exist in the repository, reference them with relative Markdown paths. Do not invent image filenames that do not exist.

15. My AI Usage

Create a mandatory section titled exactly:

My AI Usage

Explain:

- Which AI tools were used.
- AI was used for architecture planning, API design, TDD test generation, implementation assistance, debugging, frontend design, deployment troubleshooting, and documentation.
- Every AI-assisted commit includes an AI co-author trailer.
- Complete AI prompts and responses are preserved in the prompts/ folder.
- AI output was reviewed, tested, and adjusted manually.
- Tests, builds, lint checks, and manual verification were used to validate the implementation.
- Explain how AI improved speed while requiring human review and technical decision-making.

16. Project Status

Add a concise final status summary confirming:

- Backend features implemented.
- Frontend features implemented.
- Authentication and RBAC implemented.
- Booking and cancellation business rules implemented.
- Automated tests implemented.
- Local and deployed environments configured.
- Secrets are not committed.

Also create/update:

prompts/31-readme-documentation.md

That file must contain:

- This complete prompt
- The complete implementation response
- Files changed
- Verification commands
- Verification results
- Assumptions
- Known limitations
- Confirmation that no secrets were included
- Confirmation that no Git commit was created

Do not summarize or omit the prompt history.

# Complete implementation response

Updated `README.md` with the requested assessment documentation and created `prompts/31-readme-documentation.md` with the task history.

## Files changed

- `README.md`
- `prompts/31-readme-documentation.md`

No backend or frontend source code was modified.

## Work completed

- Added the project overview, features, technology stack, architecture, authentication and authorization model, API endpoint table, business rules, UI/UX description, local setup, environment variables, testing commands, deployment links, demo admin guidance, screenshots section, AI usage disclosure, and project status.
- Used safe environment placeholders only and explicitly warned against committing `.env` files or secrets.
- Documented that public registration creates `USER` accounts and that demo organizer credentials are provided separately.
- Checked the repository for screenshot assets. None were present, so clear placeholders were used without inventing image filenames.

## Verification commands and results

- Inspected the existing README and the complete task request — completed.
- Checked the repository for screenshot assets — none found.
- `git diff --check` — completed without content errors; existing line-ending normalization notices may be reported for unrelated working-tree files.

## Assumptions and known limitations

- The deployment URLs supplied in the task are documented as public deployment links.
- Screenshot files are not currently stored in the repository, so placeholders are used.
- The README documents the verified implementation status from the completed development phases and does not include demo credentials or secret deployment values.

No secrets, passwords, JWT secrets, database URLs, API keys, or personal information were included. No backend/frontend source code, API behavior, or database schema was modified. No Git commit was created.
