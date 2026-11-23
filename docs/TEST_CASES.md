# Test Plan and Acceptance Cases

Run automated checks from the project root:

```bash
cd backend && npm test
cd ../frontend && npm run build && npm run lint
```

## Automated coverage
The platform includes 16 automated unit tests across 5 test suites (`npm test` in `backend`):
1. **`backend/utils/matchWorkspace.test.js`**: Verifies empty preferences, complete matches, normalized city matching, proportional amenity scoring, partial capacity matching, and zero-price handling.
2. **`backend/utils/matchTeam.test.js`**: Verifies team similarity scoring, case-insensitive city match, workstyle tag overlap, and non-viable profile handling.
3. **`backend/utils/availabilityEvents.test.js`**: Verifies non-identifying real-time SSE broadcast isolation, workspace-specific client subscription, and zero-leak cleanup.
4. **`backend/utils/resetTokens.test.js`**: Verifies high-entropy 256-bit hex reset token generation and one-way deterministic SHA-256 hashing.
5. **`backend/utils/searchAnalytics.test.js`**: Verifies visitor ID hashing (raw IDs never stored), malformed input defense, and 30-day analytics TTL retention.

## Manual acceptance cases

| ID | Scenario | Expected result |
|---|---|---|
| AUTH-01 | Register as User | Account is created with `USER`; password is hashed; response contains no password. |
| AUTH-02 | Register as Space Owner | Account is created with `SPACE_OWNER` and owner routes become available after login. |
| AUTH-03 | Attempt public Admin registration | Server returns 403; no administrator account is created. |
| AUTH-04 | Provision Admin without the required environment values | Script exits with a clear error and creates no account. |
| AUTH-05 | Sign in with wrong credentials or a disabled account | Login is denied without disclosing which credential was wrong. |
| SEARCH-01 | Filter workspaces by city/type/capacity/area/budget/amenity | Only active, approved matching listings are returned. |
| SEARCH-02 | Select two or three listings to compare | Comparison table shows location, type, price, capacity, area, availability, and amenities; selection cannot exceed three. |
| MATCH-01 | Submit a signed-in user's smart-match criteria | Results are ordered by score; one aggregate event is recorded for KPI reporting. |
| LIST-01 | Owner creates or edits a listing | Listing remains private (`PENDING`) until admin approval. |
| AVAIL-01 | Owner closes a weekday or blocks a date | Public schedule shows it; booking attempt covering the unavailable date is rejected. |
| BOOK-01 | User requests valid dates with no overlap | Pending booking is created and owner receives an in-app notification. |
| BOOK-02 | Request overlapping pending/confirmed dates | Server returns conflict; no duplicate booking is created. |
| BOOK-03 | Owner confirms or rejects a pending booking | Only owner of the workspace can act; user gets a notification. |
| BOOK-04 | Owner marks an ended confirmed booking complete | Only the workspace owner may act; future or unconfirmed bookings are rejected; customer receives a notification. |
| ADMIN-01 | Visit admin API as a regular user/owner | API returns 403. |
| ADMIN-02 | Search/filter users as admin | Matching paginated users/owners display; access toggle updates `isActive`. |
| ADMIN-02A | Disable an account while an access token is still valid | Next protected API request is rejected based on the current account state in MongoDB. |
| ADMIN-03 | Open admin dashboard and booking report | Counts and records reflect MongoDB; no sample values are shown. |
| REVIEW-01 | Submit review for another user's, future, or unconfirmed booking | Request is rejected. |
| REVIEW-02 | Submit a valid past confirmed/completed booking review twice | First review succeeds; duplicate is rejected; rating summary updates once. |
| TEAM-01 | Save a team profile with discovery disabled | Profile data remains hidden from team search; user can still search for other teams. |
| TEAM-02 | Opt in with city, team size, and work styles | Only approved public team attributes appear, ordered by deterministic compatibility score. |
| TEAM-03 | Send and respond to a team connection request | Contact data remains private while pending; it appears only after acceptance; only the recipient may respond. |
| KPI-01 | Search anonymously, then submit a booking from the same tab | One hashed browser session is tracked and marked converted; raw visitor UUID is not stored; session expires after 30 days. |
| AVAIL-02 | Keep a public workspace detail page open while schedule or booking status changes | Public availability refreshes within 30 seconds; booking validation remains authoritative on the server. |
| AVAIL-03 | Connect client to GET /api/availability/:id/events | Receives SSE stream connection (`text/event-stream`); receives `availability:update` event instantly when schedule or booking status changes. |
| NOTIFY-01 | Leave email/SMS keys empty | In-app notification still works; no outbound delivery attempt is required. |
| RESPONSIVE-01 | Use public search and dashboards at 320px, tablet, desktop widths | No horizontal page overflow; tables may scroll inside their panel. |
| OWNER-01 | Open owner dashboard with empty or populated account | Metrics, recent bookings and workspace status come from the logged-in owner's records; no demo names or fixed metrics appear. |
| FAV-01 | Save a workspace, navigate away, then log out and back in | Saved workspace appears in `/dashboard/favorites`; removing it also removes it from later visits; another user's list is isolated. |
| AUTH-06 | Enter a wrong password | A visible error toast appears and says credentials are invalid without identifying whether the email exists. |
| AUTH-07 | Request password reset for an account and a non-existent email | Both receive the same public response; configured Resend sends a single-use link; expired/reused links fail. |
| AUTH-08 | Sign in with Google using matching configured web client IDs | Backend verifies ID token; only a verified email is accepted; linked users retain their existing role; new signup is User/Space Owner only. |

## Environment-dependent integration checks
The automated unit tests do not require MongoDB. Before deployment, run the manual API cases against an isolated MongoDB database and configured test-only email/SMS credentials. Verify CORS from the exact deployed frontend origin and ensure no real secrets are used in test logs or archives.