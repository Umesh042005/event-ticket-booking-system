# Event Ticket Booking System

Full-stack starter project for an event ticket booking system.

## Stack

- Backend: Node.js, TypeScript, Express, Prisma, PostgreSQL/Supabase
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Authentication foundation: JWT and bcrypt (to be implemented)
- Validation foundation: Zod
- Testing: Jest and Supertest

## Project structure

```text
backend/   Express API and backend tests
frontend/  React/Vite client application
prompts/   Project prompts and implementation notes
```

## Getting started

Install dependencies in both applications:

```bash
cd backend && npm install
cd ../frontend && npm install
```

Copy `backend/.env.example` to `backend/.env` before running the API.

Run the backend in development mode:

```bash
cd backend
npm run dev
```

Run the frontend in development mode:

```bash
cd frontend
npm run dev
```

## Verification commands

```bash
cd backend && npm run build && npm test && npm run lint
cd ../frontend && npm run build
```

The initial API exposes `GET /api/health` and does not yet include authentication,
events, bookings, or business logic.

