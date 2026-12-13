# Event Ticket Booking System

## Project Overview

Evently is a full-stack Event Ticket Booking System built with React, Tailwind CSS, Node.js, Express, TypeScript, PostgreSQL, Prisma, JWT, bcrypt, Zod, Jest, and Supertest. It supports public user registration, authenticated event discovery and booking, and protected administrator event management.

## Features

### USER features

- User registration and login
- Browse upcoming events
- Search and filter events
- View event details
- Book tickets
- View personal bookings
- Cancel personal bookings
- See confirmed and cancelled bookings

### ADMIN features

- Admin-only dashboard
- Create, update, and delete events
- Add seats to events
- Manage event details
- Protected admin APIs using role-based access control (RBAC)

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router

### Backend

- Node.js
- Express
- TypeScript
- JWT
- bcrypt
- Zod

### Database

- PostgreSQL hosted on Supabase
- Prisma ORM

### Testing

- Jest
- Supertest
- PostgreSQL-backed integration tests

## Architecture

- The frontend communicates with the backend through REST APIs.
- The backend communicates with PostgreSQL through Prisma.
- The frontend does not directly access Supabase.
- JWT is used for authentication.
- Authorization uses the current role stored in the database.
- `USER` and `ADMIN` roles are supported.
- `ADMIN` represents the event organizer role.
- Public registration creates `USER` accounts.
- Admin accounts are provisioned separately and are not selectable through public registration.

## Authentication and Authorization

- `POST /api/auth/register` creates a public user account.
- `POST /api/auth/login` authenticates a user and returns a JWT.
- Protected requests use JWT Bearer authentication.
- Authentication middleware verifies the token and looks up the current user in PostgreSQL.
- Event management endpoints are restricted to the current `ADMIN` role.
- Booking cancellation is restricted to the booking owner.
- Frontend route guards improve the user experience but are not the only security layer.
- Backend middleware enforces authentication and authorization.

## API Endpoints

| Method | Path | Purpose | Authorization |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a user account | Public; creates `USER` |
| `POST` | `/api/auth/login` | Authenticate and receive a JWT | Public |
| `POST` | `/api/events` | Create an event | `ADMIN` only |
| `GET` | `/api/events` | List upcoming events | Authenticated users |
| `GET` | `/api/events/search` | Search and filter upcoming events | Authenticated users |
| `PUT` | `/api/events/:id` | Update event details | `ADMIN` only |
| `DELETE` | `/api/events/:id` | Delete an event | `ADMIN` only |
| `POST` | `/api/events/:id/add-seats` | Add event seats | `ADMIN` only |
| `POST` | `/api/events/:id/book` | Book event tickets | Authenticated users |
| `GET` | `/api/bookings/me` | View the current user’s bookings | Authenticated users |
| `POST` | `/api/bookings/:id/cancel` | Cancel an owned booking | Booking owner only |

## Business Rules

- Event codes must be unique.
- Ticket quantities must be positive whole numbers.
- Bookings cannot exceed available seats.
- Past events cannot be booked.
- Sold-out events cannot be booked.
- The booking price is stored at booking time.
- Booking cancellation is allowed only before the event starts.
- Only the booking owner can cancel a booking.
- A booking cannot be cancelled twice.
- Cancellation restores available seats atomically.
- Seat updates use atomic database operations.
- `totalSeats` and `availableSeats` are protected from unauthorized client changes.

## UI and UX

The Evently interface uses the “Midnight Ember” theme:

- Warm dark background
- Amber and orange primary actions
- Cream text
- Rounded cards
- Responsive layouts
- Accessible form labels and controls
- Loading, empty, error, and success states
- Mobile and desktop support

## Local Setup

Clone the repository, then install dependencies for both applications:

```bash
git clone <repository-url>
cd "Event Ticket Booking System"
```

Create local environment files from the examples. Do not commit the resulting `.env` files:

```bash
copy backend\\.env.example backend\\.env
copy frontend\\.env.example frontend\\.env
```

### Backend

```bash
cd backend
npm install
npx prisma generate
npm run build
npm run dev
```

### Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The backend requires a configured PostgreSQL/Supabase connection before Prisma commands or API requests can run. Use only local environment files for actual values.

## Environment Variables

Use safe local placeholders and never commit `.env` files or secrets.

### Backend

```dotenv
DATABASE_URL=your_supabase_transaction_pooler_url
DIRECT_URL=your_supabase_session_pooler_url
JWT_SECRET=your_long_random_secret
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

### Frontend

```dotenv
VITE_API_BASE_URL=http://localhost:4000/api
```

Do not commit passwords, database URLs containing credentials, JWT secrets, API keys, or other sensitive values.

## Testing and Verification

### Backend

```bash
cd backend
npm test -- --runInBand
npm run build
npm run lint
```

Final verified backend result:

- 13 test suites passed
- 124 tests passed
- No open-handle warning
- No database fixture-hook timeout
- Build passed
- Lint passed

### Frontend

```bash
cd frontend
npm run build
npm run lint
```

The frontend build and lint checks passed.

## Deployment

The deployed application uses Vercel for the frontend, Render for the backend, and Supabase for PostgreSQL.

- Frontend: [https://evently-frontend-nu.vercel.app](https://evently-frontend-nu.vercel.app)
- Backend: [https://evently-backend-1f77.onrender.com](https://evently-backend-1f77.onrender.com)
- Backend health endpoint: [https://evently-backend-1f77.onrender.com/api/health](https://evently-backend-1f77.onrender.com/api/health)
- Frontend API base URL: `https://evently-backend-1f77.onrender.com/api`

Production environment values must be configured in the hosting providers’ environment settings and must not be placed in this repository.

## Demo Admin Account

Public registration creates `USER` accounts. A separate demo `ADMIN` account is provisioned in the database for evaluator testing.

### Demo USER

- Email: `user@gmail.com`
- Password: `User@123`

### Demo ADMIN / organizer

- Email: `admin@gmail.com`
- Password: `Admin@123`

These are dedicated demo credentials for assessment evaluation, not personal credentials. Change or remove them before using the deployment for real users or production traffic.

## Screenshots

### Login page

![Evently login page](screenshots/login.png)

Dark authentication screen with the Evently logo, email and password fields, and a prominent sign-in action.

### Registration page

![Evently registration page](screenshots/registration.png)

Registration form with name, email, password, and password confirmation fields.

### Events discovery and search/filter UI

![Evently events discovery and search filters](screenshots/events-discovery-search.png)

Authenticated discovery view showing category chips, event-name and venue search, date-range labels, price filters, and an empty-state panel.

### My bookings page

![Evently my bookings page](screenshots/my-bookings.png)

Booking history view with refresh support and an empty-state message for users without bookings.

### Admin dashboard

![Evently admin dashboard](screenshots/admin-dashboard.png)

Admin control-room view with event management navigation and the create-event action.

### Admin event creation form

![Evently admin create event form](screenshots/admin-create-event.png)

Admin form for event name, code, category, venue, date and time, price, and total seats.

### Event details and booking flow

_Screenshot placeholder — add an event details and booking screenshot when available._

### Admin event edit form

_Screenshot placeholder — add an admin event edit screenshot when available._

## My AI Usage

AI tools were used for architecture planning, API design, TDD test generation, implementation assistance, debugging, frontend design, deployment troubleshooting, and documentation.

Every AI-assisted commit includes an AI co-author trailer. Complete AI prompts and responses are preserved in the `prompts/` folder. AI output was reviewed, tested, and adjusted manually. Tests, builds, lint checks, and manual verification were used to validate the implementation.

AI improved development speed by helping generate initial structures, identify implementation paths, and surface verification gaps. Human review remained necessary for security decisions, transaction behavior, accessibility, environment configuration, fixture isolation, and final technical decisions.

## Project Status

- Backend features implemented.
- Frontend features implemented.
- Authentication and RBAC implemented.
- Booking and cancellation business rules implemented.
- Automated tests implemented.
- Local and deployed environments configured.
- Secrets are not committed.
