# Netlify Deployment Architecture & References

This document provides a comprehensive operational and architectural reference for deploying the SmartSpace Coworking platform to Netlify using the unified monorepo configuration.

---

## 1. Monorepo & Serverless Architecture Overview

SmartSpace is architected to deploy as a unified Netlify application combining a Vite React Single Page Application (SPA) frontend with an Express API backend hosted inside Netlify Functions (AWS Lambda).

```
                      Client Browser (Desktop / Mobile)
                                    │
                                    ▼
                      Netlify Global Edge CDN
                     /                        \
      Static Assets / SPA routes               \ API Routes (/api/*)
                   ▼                                    ▼
       Vite Client Build Output                Netlify Function (Node.js)
       (frontend/dist/*)                       (backend/netlify/functions/api.js)
                                                        │
                                                        ▼
                                               Express App (backend/app.js)
                                                        │
                                                        ▼
                                            MongoDB Atlas Database
                                            (External Managed DB Cluster)
```

---

## 2. Netlify Configuration Specification (`netlify.toml`)

The root `netlify.toml` file instructs Netlify on build triggers, directory mappings, function bundling, and HTTP routing rules:

```toml
[build]
  command = "npm --prefix backend install --omit=dev && npm --prefix frontend install && npm --prefix frontend run build"
  publish = "frontend/dist"
  functions = "backend/netlify/functions"

[functions]
  node_bundler = "esbuild"
  included_files = ["backend/**"]

# Rewrite /api/* to the serverless Express function handler
[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/api/:splat"
  status = 200
  force = true

# Route all client-side navigation to index.html for React Router SPA
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Key Mechanics:
1. **Unified Build Pipeline**:
   - `npm --prefix backend install --omit=dev`: Prepares runtime production dependencies for the serverless function.
   - `npm --prefix frontend install && npm --prefix frontend run build`: Compiles the React 19 Vite application into static production assets in `frontend/dist`.
2. **Path Rewriting**:
   - Every request beginning with `/api/` is rewritten internally (`status = 200`, `force = true`) to `/.netlify/functions/api/:splat`.
   - The browser sees only `/api/workspaces`, completely eliminating cross-origin CORS preflight overhead when accessed from the primary domain.
3. **SPA History Fallback**:
   - The fallback redirect `/* -> /index.html` ensures client-side routing routes (e.g., `/spaces/64f1a...`, `/dashboard/bookings`) load correctly upon direct URL access or browser refresh.

---

## 3. Serverless Connection Lifecycle & Mongoose Cache

Serverless functions spin up on demand and are frozen or terminated during idle periods. Establishing a new MongoDB TLS handshake on every incoming HTTP request adds substantial latency (~200ms–500ms).

### Mongoose Connection Caching Strategy (`backend/config/db.js`):
```javascript
let cachedConnection = null;

const connectDB = async () => {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  // Reuse existing promise if connection is in progress
  if (!cachedConnection) {
    cachedConnection = mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
  }

  await cachedConnection;
  return mongoose.connection;
};
```
- **Warm Function Reuse**: During sustained traffic, subsequent requests reuse the open TCP/TLS connection pool from the warm Lambda container memory.
- **Cold Starts**: Handled gracefully with a 5-second `serverSelectionTimeoutMS` safeguard.

---

## 4. Real-Time Monitoring on Serverless: Polling vs SSE

### The Serverless Reality:
- In containerized or standard VPS environments (e.g., Docker, EC2), persistent HTTP connections (Server-Sent Events or WebSockets) maintain long-lived sockets.
- Serverless platforms like Netlify Functions have strict execution timeout limits (typically 10 to 26 seconds). A continuous SSE connection will time out or accumulate costly runtime duration charges.

### Dual-Mode Availability Architecture:
1. **Serverless Polling (Primary Fallback)**:
   - The frontend (`SpaceDetails.jsx`) polls `GET /api/availability/:workspaceId` every **30 seconds**.
   - This provides fresh occupancy schedules and newly confirmed dates without long-running processes.
2. **Direct EventSource Push (Container / Hybrid Mode)**:
   - The backend includes `backend/controllers/availabilityEventController.js` and `publishAvailabilityUpdate` in `utils/availabilityEvents.js`.
   - When run in a persistent Node server environment (e.g. Docker, Railway, AWS ECS), clients establish persistent SSE connections for instant push notifications.
   - On Netlify, the client initiates SSE; if terminated by the serverless gateway timeout, it gracefully falls back to the 30s interval without breaking the user experience.

---

## 5. Required Environment Variables Reference

Configure these environment variables in **Netlify Site Configuration -> Environment Variables**:

| Variable | Scope | Description | Sensitive |
|---|---|---|---|
| `MONGO_URI` | Netlify Functions (Runtime) | MongoDB Atlas connection string (e.g. `mongodb+srv://...`) | Yes |
| `JWT_SECRET` | Netlify Functions (Runtime) | High-entropy random secret key for signing auth tokens (>= 32 chars) | Yes |
| `CORS_ORIGIN` | Netlify Functions (Runtime) | Production Netlify origin (e.g. `https://smartspace.netlify.app`) | No |
| `VITE_API_URL` | Frontend Build | Public API base path. Set to `/api` on Netlify | No |
| `GOOGLE_CLIENT_ID` | Netlify Functions (Runtime) | Google Cloud OAuth 2.0 Web Client ID | No |
| `VITE_GOOGLE_CLIENT_ID`| Frontend Build | Matching public Google Client ID for Google Identity Services | No |
| `RESEND_API_KEY` | Netlify Functions (Runtime) | API key for Resend email service (Password reset & booking alerts) | Yes |
| `NOTIFICATION_FROM_EMAIL`| Netlify Functions (Runtime)| Verified sender address in Resend (e.g. `alerts@yourdomain.com`) | No |
| `FRONTEND_URL` | Netlify Functions (Runtime) | Base public URL for generating password reset links | No |
| `TWILIO_ACCOUNT_SID` | Netlify Functions (Runtime) | Optional Twilio SID for SMS notifications | Yes |
| `TWILIO_AUTH_TOKEN` | Netlify Functions (Runtime) | Optional Twilio Auth Token for SMS notifications | Yes |
| `TWILIO_PHONE_NUMBER`| Netlify Functions (Runtime)| Optional Twilio Sender Phone Number | No |

---

## 6. Cold Start & Performance Optimization

1. **Lightweight Bundling**:
   - `node_bundler = "esbuild"` in `netlify.toml` minimizes the serverless function package size.
   - DevDependencies are excluded via `--omit=dev` during the backend install step.
2. **Vite Code Splitting**:
   - Dynamic `lazy()` imports in `frontend/src/App.jsx` ensure public visitors only download essential bundles for the landing page (`Home.jsx` ~28kB gzip), deferring heavy dashboard modules until authentication.
3. **Database Indexing**:
   - Essential compound indexes in MongoDB (`workspace + status + endDate` on `Booking`, `owner` on `Workspace`, `email` on `User`) prevent expensive table scans during function invocation.

---

## 7. Troubleshooting Common Netlify Deployment Issues

### Issue 1: Page Reload on Nested Route returns 404
- **Root Cause**: Netlify searches for a physical `.html` file matching the path if redirects are absent.
- **Resolution**: Verify `[[redirects]] from = "/*" to = "/index.html" status = 200` is present in `netlify.toml`.

### Issue 2: API returns 502 "Task timed out after 10.00 seconds"
- **Root Cause**: MongoDB connection timeout or un-whitelisted IP address.
- **Resolution**: In MongoDB Atlas, ensure **Network Access** allows `0.0.0.0/0` (standard for dynamic serverless IPs) or connect via AWS VPC peering.

### Issue 3: Google Sign-in fails with `client_id` mismatch
- **Root Cause**: `GOOGLE_CLIENT_ID` in the runtime function does not match `VITE_GOOGLE_CLIENT_ID` in the build environment, or the Netlify domain is not added to Google Cloud Console's **Authorized JavaScript Origins**.
- **Resolution**: Add `https://<your-site>.netlify.app` to Authorized Origins in Google Cloud Console Credentials.

### Issue 4: Password Reset Link points to localhost
- **Root Cause**: `FRONTEND_URL` environment variable is omitted or set to `http://localhost:5173`.
- **Resolution**: Set `FRONTEND_URL=https://<your-site>.netlify.app` in Netlify site settings.
