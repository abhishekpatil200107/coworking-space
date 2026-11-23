# SmartSpace Coworking

A web-based coworking space discovery, matching, and booking platform for customers, space owners, and administrators.

## Stack
- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express 5, MongoDB/Mongoose, JWT, bcryptjs
- **Optional notifications:** Resend email and Twilio SMS

## Features
- Workspace discovery and filters for city, type, capacity, floor area, monthly budget, amenities, and availability.
- Weighted smart matching with an explainable percentage score.
- Opt-in similar-team profiles with work-style matching and private connection requests; contact details are shown only after acceptance.
- Workspace availability refreshes every 30 seconds, compatible with serverless hosting.
- Role-based user/owner/admin dashboards; secure private provisioning for admins.
- Owner dashboard metrics, recent booking requests, and listing status are loaded from owner-scoped database records (no demo statistics).
- Signed-in users can save workspaces to a persistent favorites list and manage it from their dashboard.
- Password reset uses single-use hashed tokens, 30-minute expiry, and generic responses to reduce account enumeration.
- Google sign-in validates Google ID tokens on the server; first-time Google sign-up supports User or Space Owner.
- Owner listing, price, availability-hour, and blocked-date management; new and edited listings require admin approval.
- Booking, inquiry, meeting request, and in-app notifications; email/SMS are optional integrations.
- Admin account access controls, booking oversight, workspace approval, recent activity, and KPIs for anonymous or signed-in browser sessions (30-day rolling retention).
- Verified post-stay reviews tied to completed confirmed bookings.

## Start locally
1. Copy `backend/.env.example` to `backend/.env`; set a development MongoDB URI and a strong random `JWT_SECRET`.
2. Set backend `CORS_ORIGIN=http://localhost:5173`.
3. In `backend/`, run `npm ci && npm run dev`.
4. Copy `frontend/.env.example` to `frontend/.env.local`; set `VITE_API_URL=http://localhost:5000/api`.
5. In `frontend/`, run `npm ci && npm run dev`.
6. Public registration supports User and Space Owner roles. To provision an administrator, set temporary `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` in the backend environment and run `node createAdmin.js` once. Remove temporary provisioning values afterward.

## Netlify deployment
- Import the project root as one Netlify site; `netlify.toml` builds the Vite frontend and deploys the Express API as a Function.
- Add `MONGO_URI`, `JWT_SECRET`, and production `CORS_ORIGIN` in Netlify environment settings. MongoDB must be hosted separately.
- Set `VITE_API_URL=/api` for the frontend build. Availability changes appear after the next 30-second refresh.
- For Google sign-in, set `GOOGLE_CLIENT_ID` (function runtime ) and the matching public `VITE_GOOGLE_CLIENT_ID` (Netlify build environment). For reset email, configure a verified Resend sender with `RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL`, and `FRONTEND_URL`.

## Validation
- Backend unit tests: `cd backend && npm test`
- Frontend lint: `cd frontend && npm run lint`
- Frontend production build: `cd frontend && npm run build`
- API/DB health: `GET /api/health`

## Project documentation
- [Product requirements and KPI definitions](docs/PRD.md)
- [Real-time monitoring and space management analysis](docs/REAL_TIME_MONITORING_ANALYSIS.md)
- [Test plan and acceptance cases](docs/TEST_CASES.md)
- [UI/UX wireframes and responsive prototype map](docs/UX_WIREFRAMES.md)
- [Setup and deployment guide](docs/DEPLOYMENT.md)
- [Netlify deployment references](docs/NETLIFY_REFERENCES.md)
- [Requirements traceability matrix](docs/REQUIREMENTS_TRACEABILITY.md)

## Security note
Never commit `.env` files or use sample/demo passwords. The downloadable starter project intentionally excludes local secrets; configure credentials only in ignored local files or deployment secret managers. Immediate session revocation when an account is disabled, production rate limiting, monitoring, and backup/restore operations should be explicitly configured before a public launch.