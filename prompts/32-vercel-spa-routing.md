# Task prompt

Fix the Vercel SPA routing issue for the React frontend.

Problem:

- The root URL works.
- Direct navigation or refresh on /events, /login, /register, /bookings, and /admin routes returns a Vercel 404.
- These are React Router client-side routes.

Requirements:

- Add frontend/vercel.json.
- Configure a rewrite so all frontend routes serve /index.html.
- Do not modify backend code, API behavior, authentication, authorization, or database schema.
- Preserve the existing React Router configuration.
- Do not expose secrets.
- Do not create a Git commit automatically.

Expected frontend/vercel.json:

{
"rewrites": [
{
"source": "/(.*)",
"destination": "/index.html"
}
]
}

Verify:

cd frontend
npm run build
npm run lint

Update prompts/32-vercel-spa-routing.md with the complete prompt and complete implementation response. https://evently-frontend-nu.vercel.app/ ye open kr rha to problem aa rhi

# Complete implementation response

Added the Vercel SPA fallback rewrite for the React frontend.

## Files changed

- `frontend/vercel.json`
- `prompts/32-vercel-spa-routing.md`

## Implementation

Created `frontend/vercel.json` with a rewrite from `/(.*)` to `/index.html`. This allows Vercel to serve the React application shell for direct navigation and refreshes on client-side routes including `/events`, `/login`, `/register`, `/bookings`, and `/admin`.

The existing React Router configuration and all backend code were preserved.

## Verification commands and results

From `frontend`:

- `npm run build` — PASS. TypeScript compilation and the Vite production build completed successfully.
- `npm run lint` — PASS. No lint warnings or errors were reported.

No backend code, API behavior, authentication, authorization, database schema, or secrets were changed. No Git commit was created.

## Assumptions and deployment note

- The Vercel project is configured with `frontend` as its project root, so `frontend/vercel.json` is included in the deployment.
- Vercel must be redeployed after this file is added before direct route refreshes use the rewrite.
