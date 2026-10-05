# Product Requirements: SmartSpace Coworking

## Purpose
A responsive web platform that helps individuals and teams discover and compare coworking spaces, assess availability, request bookings, and communicate with workspace providers. Owners maintain listings and schedules; administrators oversee accounts and platform activity.

## Audiences
- **Workspace users:** freelancers, remote workers, startups, small teams, and enterprises.
- **Space owners:** coworking operators and managers.
- **Administrators:** staff responsible for account access, listing verification, and service-level reporting.

## Phase 1 scope
- Web-only application; no native mobile app, payments, lease contracts, ERP, or automated pricing.
- Role-based registration and authentication for users and owners; administrators are provisioned through a private setup script, never through public registration.
- Search and filtering by location, workspace type, capacity, area, budget, availability, and amenities.
- Side-by-side comparison of up to three current search results by location, type, monthly price, capacity, area, availability, and amenities.
- Weighted smart matching across location (20%), capacity (20%), budget (20%), area (15%), type (10%), and amenities (15%); the score is normalized over supplied preferences.
- Owner-managed weekly hours and blocked dates; booking requests are checked against those schedules and overlapping requests.
- User booking/inquiry/meeting flows, owner responses, in-app notifications, and optional Resend/Twilio notifications.
- Admin listing review, account access controls, booking oversight, recent activity, and analytics.
- Verified post-stay reviews (only the customer on a past, confirmed booking may post; one review per booking).

## Primary flows
1. A visitor explores public, approved workspaces or creates an account.
2. A user filters spaces or supplies preferences to get ranked smart matches; selected listings may be compared side by side.
3. A user opens a listing, reviews pricing/capacity/amenities/schedule, then requests a booking or sends an inquiry/meeting request.
4. The owner approves/rejects the request; both parties receive in-app updates and optional email/SMS (when credentials are configured).
5. After a confirmed booking has ended, the customer may submit a rating and review.
6. Owners manage listings and availability. New or edited listings require admin approval before appearing publicly.
7. Administrators search users, disable/enable user or owner accounts, monitor bookings, approve listings, and inspect computed KPIs.

## Data and privacy
Core records are users, workspaces, bookings, availability schedules, inquiries, meeting requests, notifications, smart-match events, and reviews. Passwords are bcrypt-hashed; authenticated APIs use JWTs; role checks are enforced server-side. Public responses must not expose password hashes or private administrator records. Real API credentials belong in ignored `.env` files or the deployment platform's secret store.

## KPI definitions
- **Booking completion:** bookings with `COMPLETED` status / all booking requests.
- **Smart-match search-to-booking conversion:** unique users whose latest recorded signed-in match is followed by at least one booking / unique signed-in match users.
- **Average match score:** mean weighted score across recorded signed-in smart-match sessions.
- **Customer satisfaction:** average rating of verified reviews, shown as unavailable until the first eligible review.

Metrics are descriptive and all-time in this phase; anonymous searches and a causal link beyond matching-session timestamps are not asserted.

## Non-functional targets
Responsive desktop/tablet/mobile layouts; server-side role and ownership checks; indexed core MongoDB keys; bounded JSON request size and list pages; secret-managed configuration. A 99.5% availability target is an operations/deployment objective, not guaranteed by source code alone.

## Out of scope / future
AI-generated recommendations beyond weighted matching, dynamic pricing, native apps, payment processing, external accounting systems, leases, and multi-provider analytics integrations.