# Setup and Deployment Guide

## Prerequisites
- Node.js 20+ (the supplied Vite toolchain expects a recent Node runtime).
- MongoDB local instance or managed MongoDB database.
- Separate frontend and backend deployment targets, or a reverse proxy routing `/api` to Express.

## Local development

1. Create a local backend environment file from the safe template; never use or commit a shared `.env`:

   ```bash
   cd backend
   cp .env.example .env
   ```

2. Set `MONGO_URI` to a development database. Set `JWT_SECRET` to a long random secret (at least 32 random bytes is recommended). Set `CORS_ORIGIN=http://localhost:5173`.
3. Install dependencies and start the API:

   ```bash
   npm ci
   npm run dev
   ```

   The API listens on port 5000 by default. `/api/health` reports API/database readiness.
4. In a second terminal, configure the frontend:

   ```bash
   cd frontend
   cp .env.example .env.local
   npm ci
   npm run dev
   ```

5. Optional outbound alerts: add Resend and/or Twilio credentials to the backend environment. In-app notifications do not require these services. Password reset requires a verified Resend sender and `RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL`, and `FRONTEND_URL`.
6. Create an administrator only when needed. Provide `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 12 characters ), and optional `ADMIN_NAME` through an untracked environment file, then run `node createAdmin.js` once. Do not print/store the password in source control. Public self-registration cannot create admins.

## Production configuration
- Import the repository root as one Netlify site. The included `netlify.toml` installs backend/frontend dependencies, builds `frontend/dist`, publishes it, maps `/api/*` to the Express Netlify Function, and sends other paths to the React SPA.
- Add `MONGO_URI` (from a separate MongoDB host), a strong unique `JWT_SECRET`, and `CORS_ORIGIN` set to the exact deployed Netlify site origin in Netlify's environment settings. Optional `RESEND_*` and `TWILIO_*` values belong in the provider's secret manager.
- To enable Google sign-in, configure a Google OAuth **Web application** client ID for your deployed origin. Set it as `GOOGLE_CLIENT_ID` in the function environment and `VITE_GOOGLE_CLIENT_ID` in Netlify's build environment; both values must be the same. Without them, password login still works and the UI explains that Google is not configured.
- To enable forgot-password emails, set `RESEND_API_KEY`, a verified `NOTIFICATION_FROM_EMAIL`, and `FRONTEND_URL` to the deployed site URL in the function environment. Reset links are single-use and expire after 30 minutes. The endpoint intentionally does not reveal whether an email belongs to an account.
- `VITE_API_URL=/api` is configured for the frontend build in `netlify.toml`. It is a public API path, not a secret. Never put credentials in `VITE_*` variables.
- Google sign-in needs a Google OAuth Web client ID allowed for the deployed site origin. Set the same ID as `GOOGLE_CLIENT_ID` (Function runtime) and `VITE_GOOGLE_CLIENT_ID` (Netlify build). A Vite-prefixed client ID is public by design; never place the client secret in the frontend.
- The API is served by a Netlify Function at `backend/netlify/functions/api.js`; it imports the Express app from `backend/app.js` and reuses its MongoDB connection while the function instance is warm. Allow Netlify Function network access to the database according to the chosen MongoDB host's security guidance.
- Workspace availability refreshes by polling every 30 seconds. This avoids a long-lived SSE connection, which is unsuitable for this serverless deployment pattern.
- Deploy through the Netlify Git integration or CLI only after the user has linked/authorized the Netlify site and provided environment settings. Do not commit production secrets.
- Back up MongoDB, monitor API/DB health, logs and provider delivery errors, and establish restore procedures. The application source alone cannot guarantee 99.5% uptime.
- Ensure the deployment and domain use HTTPS. Configure secret rotation and restrict administrator provisioning to trusted operators.

## Before launch checklist
- Remove any real `.env`, database URI, JWT secret, API key, or live user data from the release bundle and Git history.
- Use an isolated database and test-only credentials for acceptance checks.
- Verify role-protected admin APIs, owner record ownership, booking conflicts, availability time zones, optional notification delivery, and review eligibility.
- Test invalid password feedback, Google sign-in only after matching OAuth IDs/origin configuration, password reset email delivery/expiry, and favorites staying saved after logout/login.
- Verify opt-in team matching never exposes contact details before acceptance; confirm the `/api/*` rewrite reaches the function and availability refreshes within 30 seconds.
- Account status and role are checked against MongoDB for every protected request, so disabling an account or changing its role takes effect immediately even when an old JWT has not expired.
- Add rate limiting, centralized structured logging, monitoring, and privacy/retention policies before production scale. These are operational hardening items beyond this phase's lightweight setup.

## Useful commands

```bash
cd backend && npm test && node --check server.js
cd frontend && npm run lint && npm run build
```

## Netlify reference

See [Netlify deployment references](NETLIFY_REFERENCES.md) for official docs and the project-specific Vite/Express Function decisions.