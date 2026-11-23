# UI/UX Wireframes and Responsive Prototypes

This document details the interface architecture, screen blueprints (ASCII wireframes), user flows, responsive layouts, component hierarchy, and design specifications for the Smart Co-Working Space Management Platform (**SmartSpace**).

---

## 1. Information Architecture & Sitemap

```
SmartSpace Web Platform
│
├── Public Routes (Unauthenticated & Authenticated)
│   ├── / (Home / Landing Page)
│   │   ├── Hero Search & Filter Quick-Launch
│   │   ├── Featured Workspaces
│   │   ├── Value Propositions / Workflow Pillars
│   │   ├── About SmartSpace (#about)
│   │   ├── Verified Customer Reviews (#reviews)
│   │   └── Contact & Partner Inquiry (#contact)
│   ├── /spaces (Workspace Catalog & Smart Search)
│   │   ├── Dynamic Multi-Attribute Filter Sidebar
│   │   ├── Grid / List Catalog View
│   │   └── Side-by-Side Comparison Drawer (Up to 3 listings)
│   └── /spaces/:id (Workspace Details)
│       ├── Image Gallery & Cloudinary Lightbox
│       ├── Key Specifications (Capacity, Area, Pricing, Type)
│       ├── Live Real-Time Availability Monitor (30s Polling / SSE)
│       ├── Weekly Hours Schedule & Blocked Dates List
│       ├── Included & Shared Amenities Badges
│       ├── Booking Request Form
│       ├── Direct Space Inquiry & Meeting Request Modals
│       └── Verified Post-Stay Customer Reviews
│
├── Authentication Routes
│   ├── /login (Email/Password & Google One-Click OAuth)
│   ├── /register (Role Selection: User vs Space Owner)
│   ├── /forgot-password (Single-use 30m secure reset link)
│   └── /reset-password (Token validation & password reset)
│
├── User Dashboard (/dashboard) [Role: USER]
│   ├── /dashboard (Activity Overview, Quick Stats, Recent Inquiries)
│   ├── /dashboard/bookings (Booking Status: Pending, Confirmed, Completed, Cancelled)
│   ├── /dashboard/smart-matching (Weighted Preference Engine & Explainable Score)
│   ├── /dashboard/teams (Opt-in Coworking Community & Workstyle Match)
│   ├── /dashboard/favorites (Saved Workspaces)
│   ├── /dashboard/inquiries (Direct Message History)
│   ├── /dashboard/meetings (Scheduled Space Tours / Manager Meetings)
│   └── /notifications (In-App Notification Feed)
│
├── Space Owner Dashboard (/owner) [Role: SPACE_OWNER]
│   ├── /owner (Real-Time Occupancy, Active Spaces, Booking Pipeline)
│   ├── /owner/spaces (Listing Portfolio & Admin Approval Status)
│   ├── /owner/spaces/new (Multi-Step Workspace Creator & Image Uploader)
│   ├── /owner/spaces/edit/:id (Workspace Update & Asset Manager)
│   ├── /owner/availability (7-Day Schedule & Holiday/Blackout Block Manager)
│   ├── /owner/bookings (Booking Approvals, Rejections & Completion)
│   ├── /owner/inquiries (Customer Inquiries Inbox & Response)
│   ├── /owner/meetings (Tour & Meeting Requests Calendar)
│   └── /owner/analytics (Occupancy Rates, Inquiry Conversion & Space Performance)
│
└── Platform Admin Dashboard (/admin) [Role: ADMIN]
    ├── /admin (System-wide KPIs, User Trends, Booking Velocity)
    ├── /admin/workspaces (Listing Verification & Moderation Queue)
    ├── /admin/users (Account Directory, Role Audits, Instant Suspend/Enable)
    ├── /admin/bookings (Global Booking Oversight & Conflict Inspection)
    └── /admin/analytics (Search-to-Booking Funnel, Match Accuracy, 30-Day Sessions)
```

---

## 2. Global Design Tokens & Typography

| Token | Value / Definition |
|---|---|
| **Primary Brand** | `#2a3582` (Deep Space Navy), `#3b82f6` (Electric Blue Accent) |
| **Success / Available** | `#10b981` (Emerald Green) |
| **Warning / Limited** | `#f59e0b` (Amber) |
| **Danger / Booked** | `#ef4444` (Rose Red) |
| **Neutral Backgrounds** | `#ffffff` (Card Surface), `#f8fafc` (Page Canvas), `#0f172a` (Footer/Dark Contrast) |
| **Font Family** | Headings: `Cabinet Grotesk / Inter var`, Body: `Inter, system-ui, sans-serif` |
| **Breakpoints** | `sm: 640px` (Mobile landscape), `md: 768px` (Tablet), `lg: 1024px` (Laptop), `xl: 1280px` (Desktop) |

---

## 3. Screen Wireframes (ASCII Schematics)

### 3.1 Public Landing Page (`/`)

```
+---------------------------------------------------------------------------------------+
| [SmartSpace Logo]       Explore Spaces    About    Contact          [Sign In] [Create Account]|
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   FIND YOUR PERFECT FLEXIBLE WORKSPACE                                               |
|   Smart matching, transparent pricing, and real-time availability for modern teams.   |
|                                                                                       |
|   +-------------------------------------------------------------------------------+   |
|   | [City / Location v] | [Workspace Type v] | [Team Size] | [Budget Max] | [Search] |   |
|   +-------------------------------------------------------------------------------+   |
|                                                                                       |
|   [Quick Pills]: (Private Cabin) (Dedicated Desk) (Hot Desk) (Meeting Room) (High Speed Wi-Fi)|
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   FEATURED WORKSPACES ACROSS MAJOR TECH HUBS                                          |
|                                                                                       |
|   +------------------------+  +------------------------+  +------------------------+  |
|   | [Space Image - 16:9]   |  | [Space Image - 16:9]   |  | [Space Image - 16:9]   |  |
|   | [AVAILABLE - Live Dot] |  | [LIMITED - Live Dot]   |  | [AVAILABLE - Live Dot] |  |
|   | Innov8 Hub - Bangalore |  | WeWork Galaxy - Mumbai |  | CoWrks Aerocity - Delhi|  |
|   | 15 Desks • 450 sq.ft   |  | 6 Desks • 200 sq.ft    |  | 30 Desks • 1200 sq.ft  |  |
|   | ₹12,000 / month        |  | ₹18,500 / month        |  | ₹25,000 / month        |  |
|   | [View Details] [Heart] |  | [View Details] [Heart] |  | [View Details] [Heart] |  |
|   +------------------------+  +------------------------+  +------------------------+  |
|                                                                                       |
+---------------------------------------------------------------------------------------+
|   HOW SMARTSPACE WORKS                                                                |
|   [1. Filter & Search]      [2. Real-Time Check]      [3. Book or Connect]            |
|   Discover spaces with      Instant slot monitoring   Instant booking request         |
|   smart weighted criteria.  guarantees zero overlap.  with verified space hosts.      |
+---------------------------------------------------------------------------------------+
|   [Footer: Brand, Quick Links, Admin Access Notice, Copyright 2026]                   |
+---------------------------------------------------------------------------------------+
```

---

### 3.2 Workspace Catalog & Multi-Attribute Search (`/spaces`)

```
+---------------------------------------------------------------------------------------+
| [SmartSpace Logo]       Explore Spaces    About    Contact      [User Avatar / Dashboard]|
+---------------------------------------------------------------------------------------+
| Search: [ e.g. Indiranagar, Bangalore           ] [Sort: Recommended v] [Clear All]   |
+---------------------------------------+-----------------------------------------------+
| FILTERS (Sticky Sidebar)             | SHOWING 24 MATCHING SPACES   [Compare Selected: 2/3] |
|                                       +-----------------------------------------------+
| Location / City:                      | +-------------------------------------------+ |
| [x] Bangalore  [ ] Mumbai  [ ] Delhi  | | [Thumb]  Innov8 Prestige Tech Park        | |
|                                       | |          Outer Ring Road, Bangalore       | |
| Workspace Type:                       | |          [Private Cabin] [10-15 Persons]  | |
| [ ] Hot Desk    [x] Dedicated Desk    | |          • 350 sq.ft  • 24/7 Backup       | |
| [x] Private Cabin [ ] Meeting Room    | |          • 1 Gbps Fiber • Cafeteria       | |
|                                       | |          Status: (● LIVE AVAILABLE)       | |
| Team Capacity (Persons):              | |          Price: ₹14,500 / seat / mo       | |
| [ 1 ] =================== [ 50+ ]     | |          [Compare +] [View Space Details] | |
| (Selected: 8 - 15 persons)            | +-------------------------------------------+ |
|                                       | +-------------------------------------------+ |
| Floor Area (Sq.Ft):                   | | [Thumb]  91springboard MG Road            | |
| [ 100 ] ================= [ 5000 ]    | |          MG Road, Bangalore               | |
|                                       | |          [Dedicated Desk] [1-8 Persons]   | |
| Monthly Budget (Max INR):             | |          • 180 sq.ft  • Parking           | |
| [ ₹5,000 ] ============= [ ₹1,00,000 ]| |          Status: (● LIMITED SEATS)        | |
|                                       | |          Price: ₹9,200 / seat / mo        | |
| Amenities:                            | |          [Compare +] [View Space Details] | |
| [x] Wi-Fi [x] Power Backup [x] AC     | +-------------------------------------------+ |
| [ ] Meeting Rooms [x] Parking         |                                               |
| [ ] Cafeteria     [ ] CCTV Security   | [Pagination: < Prev  1  [2]  3  4  Next >]    |
+---------------------------------------+-----------------------------------------------+
| COMPARISON DRAWER (Bottom Fixed when >= 1 selected):                                  |
| [X] Innov8 Prestige (₹14.5k)  vs  [X] 91springboard (₹9.2k)    [Launch Compare Modal]|
+---------------------------------------------------------------------------------------+
```

---

### 3.3 Workspace Details & Real-Time Availability (`/spaces/:id`)

```
+---------------------------------------------------------------------------------------+
| [<- Back to Spaces]    Workspace: Innov8 Tech Park              [Save to Favorites ♡] |
+---------------------------------------------------------------------------------------+
| +-------------------------------------------+ +-------------------------------------+ |
| |                                           | | BOOKING REQUEST                     | |
| |               HERO GALLERY                | | ₹14,500 / month / seat              | |
| |           [Main High-Res Image]           | | ★ 4.9 (18 verified reviews)         | |
| |                                           | |                                     | |
| | [Thumb 1] [Thumb 2] [Thumb 3] [Thumb 4]   | | Start Date:  [ 2026-12-01 ]         | |
| +-------------------------------------------+ | End Date:    [ 2026-12-31 ]         | |
|                                               | Duration:    1 Month (30 Days)       | |
| SPACE SPECIFICATIONS:                         | Booking Type:[ Monthly Pass      v] | |
| • Type: Private Cabin   • Area: 420 sq.ft     | Notes:       [ Team of 8 engineers] | |
| • Capacity: 12 Persons  • Deposit: 1 Month   |                                     | |
| • Address: 4th Floor, Block B, Outer Ring Rd  | Estimated Total: ₹14,500            | |
|                                               | [ SUBMIT BOOKING REQUEST ]          | |
| REAL-TIME AVAILABILITY MONITOR: (30s Polling) |                                     | |
| Live Status: [● AVAILABLE FOR BOOKING]        | [ Contact Space Host ]              | |
| Current Occupancy Indicator: 65% utilized     | [ Schedule a Tour / Meeting ]       | |
| Next unavailable slot: 2027-01-15             +-------------------------------------+ |
|                                                                                       |
| OPERATING HOURS & CALENDAR:                                                           |
| MON - FRI: 08:00 - 20:00   |   SAT: 09:00 - 18:00   |   SUN: Closed                   |
| Blocked Dates: Dec 25 (Christmas), Jan 01 (New Year)                                 |
|                                                                                       |
| AMENITIES:                                                                            |
| [✓ High-Speed WiFi]  [✓ Power Backup]  [✓ Central AC]  [✓ Meeting Room Access]        |
| [✓ Free Coffee/Tea]  [✓ Reserved Parking]  [✓ Bio-metric Security]  [✓ Printer/Scan]  |
|                                                                                       |
| VERIFIED CUSTOMER REVIEWS (Completed Bookings Only):                                  |
| ★★★★★ "Exceptional natural light and 99.9% uptime on fiber." — Priya S., Fintech Team|
+---------------------------------------------------------------------------------------+
```

---

### 3.4 Smart Matching Engine Interface (`/dashboard/smart-matching`)

```
+---------------------------------------------------------------------------------------+
| [SmartSpace Dashboard]   Bookings   Smart Match   Teams   Favorites   [Profile v]     |
+---------------------------------------------------------------------------------------+
| SMART WORKSPACE MATCHING ENGINE                                                       |
| Configure your team's exact constraints. Our normalized algorithm evaluates every     |
| space against weighted dimensional parameters.                                        |
|                                                                                       |
| [Step 1: Input Criteria]                                                              |
| Location: [ Bangalore           ]   Required Team Size: [ 10 ] Persons                |
| Floor Area Min: [ 300 ] sq.ft       Monthly Budget Cap: [ ₹15,000 ] / seat            |
| Workspace Type: [ Private Cabin v]  Must-Have Amenities:[ WiFi, Backup, Parking    v] |
|                                                                                       |
| [ Weight Breakdown ]: City (20%) + Capacity (20%) + Budget (20%) +                    |
|                       Area (15%) + Type (10%) + Amenities (15%) = 100%                |
|                                                                                       |
| [ CALCULATE SMART MATCHES ]                                                           |
+---------------------------------------------------------------------------------------+
| MATCH RESULTS (Ranked by Compatibility Score):                                        |
|                                                                                       |
| 1. Innov8 Tech Park, Bangalore                  [ 96% Match Score ★★★★★ ]            |
|    • Location: Exact Match (20/20)               • Budget: Under budget (20/20)       |
|    • Capacity: Ideal 12 for 10 (19/20)           • Area: 420 sq.ft (15/15)            |
|    • Amenities: 4/4 match (15/15)                • Type: Exact Private Cabin (10/10)  |
|    [View Space Details]  [Instant Book]                                               |
|                                                                                       |
| 2. Awfis Residency Road, Bangalore              [ 84% Match Score ★★★★☆ ]            |
|    • Location: Exact Match (20/20)               • Budget: Slightly higher (14/20)    |
|    • Capacity: 10 seats (20/20)                  • Amenities: 3/4 match (11/15)       |
|    [View Space Details]  [Instant Book]                                               |
+---------------------------------------------------------------------------------------+
```

---

### 3.5 Space Owner Management Dashboard (`/owner`)

```
+---------------------------------------------------------------------------------------+
| [SmartSpace Host]   My Listings   Bookings(3)   Availability   Analytics  [Owner v]   |
+---------------------------------------------------------------------------------------+
| OWNER REVENUE & OCCUPANCY MONITOR                                                     |
|                                                                                       |
| +-------------------+  +-------------------+  +-------------------+  +---------------+|
| | Total Workspaces  |  | Current Occupancy |  | Pending Requests  |  | Monthly Yield ||
| |        4          |  |       78.4%       |  |     3 Action Req  |  |    ₹1,84,000  ||
| +-------------------+  +-------------------+  +-------------------+  +---------------+|
|                                                                                       |
| INCOMING BOOKING PIPELINE:                                                            |
| +-----------------------------------------------------------------------------------+ |
| | Guest / Team       | Workspace          | Dates          | Status    | Action      | |
| +--------------------+--------------------+----------------+-----------+-------------+ |
| | Rahul Sharma (TCS) | Cabin 4B (Innov8)  | Dec 01 - Dec 31| PENDING   |[Approve][X] | |
| | TechStart Labs (6) | Desk Cluster 1-6   | Nov 28 - Dec 15| PENDING   |[Approve][X] | |
| | Elena Rostova (Ind)| Dedicated Desk #12 | Nov 25 - Nov 27| CONFIRMED |[Complete]   | |
| +-----------------------------------------------------------------------------------+ |
|                                                                                       |
| REAL-TIME AVAILABILITY QUICK-TOGGLE:                                                  |
| [Space: Innov8 Cabin 4B] -> [● OPEN (09:00 - 18:00)] [Block Emergency Maintenance]   |
+---------------------------------------------------------------------------------------+
```

---

### 3.6 Platform Administrator Dashboard (`/admin`)

```
+---------------------------------------------------------------------------------------+
| [SmartSpace Admin]   Workspaces(2 Pending)   Users(1,240)   Bookings   KPIs  [Admin v]|
+---------------------------------------------------------------------------------------+
| PLATFORM OPERATIONS & AUDIT CENTER                                                    |
|                                                                                       |
| [KPI OVERVIEW]                                                                        |
| Registered Users: 1,248  | Active Listings: 86  | Search-to-Booking Conversion: 18.2% |
| Avg Match Score: 87.4%   | Booking Completion: 92.1% | Customer Satisfaction: 4.8 / 5 |
|                                                                                       |
| WORKSPACE VERIFICATION QUEUE:                                                         |
| +-----------------------------------------------------------------------------------+ |
| | Space Name          | Owner              | Location   | Submitted | Actions       | |
| +---------------------+--------------------+------------+-----------+---------------+ |
| | Nexus Cowork Sector5| Amit Verma (Owner) | Gurgaon    | 2 hrs ago |[Verify][Reject| |
| | Indiqube Alpha      | Rajesh Patil       | Bangalore  | 5 hrs ago |[Verify][Reject| |
| +-----------------------------------------------------------------------------------+ |
|                                                                                       |
| USER DIRECTORY & ACCESS CONTROL:                                                      |
| Search: [ Enter user email or name...           ]  Role: [ All Roles v ]              |
| • user@techteam.io      | Role: USER        | Status: ACTIVE   | [Disable Access]     |
| • spammer@bot.com       | Role: SPACE_OWNER | Status: DISABLED | [Enable Access]      |
+---------------------------------------------------------------------------------------+
```

---

## 4. Responsive Layout Breakpoints & Adaptations

```
+---------------------------------------------------------------------------------------+
| DEVICE FORM FACTOR    | LAYOUT ADAPTATION                                             |
+-----------------------+---------------------------------------------------------------+
| Mobile (320px - 640px)| • 1-column vertical card flow.                                |
|                       | • Filter panel converts into a full-screen drawer modal.      |
|                       | • Sticky bottom booking action sheet on Space Details.        |
|                       | • Navigation collapses into high-contrast sliding burger menu.|
+-----------------------+---------------------------------------------------------------+
| Tablet (768px - 1024px)| • 2-column card grid.                                        |
|                       | • Collapsible left filter accordion.                          |
|                       | • Side-by-side comparison table with horizontal touch swipe.  |
|                       | • Tabbed layout for owner bookings and schedules.             |
+-----------------------+---------------------------------------------------------------+
| Desktop (1280px+)     | • 3-column workspace grid with sticky left filter panel.      |
|                       | • Side-by-side 3-workspace persistent comparison dock.         |
|                       | • Dual-pane layout on Space Details (Left: Media & Details,    |
|                       |   Right: Sticky Real-time Booking & Availability Widget).      |
+-----------------------+---------------------------------------------------------------+
```

---

## 5. Micro-Interactions & State Architecture

1. **Live Availability Pulse**:
   - Status badge exhibits a CSS radial pulse (`animate-ping`) when connected via SSE or during the active 30s polling window.
   - Transitions smoothly between `AVAILABLE` (green), `LIMITED` (amber), and `BOOKED` (rose) without page reload.
2. **Side-by-Side Comparison**:
   - Up to 3 spaces can be pinned to the comparison dock.
   - Pinned spaces persist in local state across search filter adjustments.
3. **Smart Match Score Meter**:
   - Visual gauge (radial / pill) animates from 0% to the computed score with color transitions (`<60%`: Gray, `60-79%`: Blue, `80-100%`: Emerald).
   - Tooltip reveals exact dimensional breakdown points (Location, Budget, Capacity, Area, Amenities, Type).
4. **Form Optimism & Toast Host**:
   - Booking requests, inquiries, and meeting invitations submit with immediate button loading indicators (`LoaderCircle`).
   - Success and error feedback render via non-intrusive floating toasts that auto-dismiss after 4 seconds.
