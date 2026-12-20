# JobTrack

A hosted, full-stack **Job Application Tracker** built with the MERN stack (MongoDB, Express.js, React.js, Node.js). JobTrack helps job seekers keep every opportunity in one private workspace — track applications, update statuses, set follow-up dates, and stay organized during a job search.

> Product mode: hosted SaaS with a 10-day free trial, then a $5 one-time lifetime payment. Infrastructure can still use free tiers (`.vercel.app` + `.onrender.com` + MongoDB Atlas M0). See `docs/DEPLOY_FREE.md`.

## Problem it solves
Job searching often means applying to many roles across different platforms. It's easy to lose track of where you applied, what the status is, and when to follow up. JobTrack provides a simple dashboard to log applications, filter/search them, set follow-up dates, and update progress from "Applied" to "Offer".

## Features
- **Paid product:** public landing page, sign-up/login, 10-day free trial, $5 one-time lifetime license, private workspaces
- **Authentication:** email/password with bcrypt hashing + JWT sessions
- **Private data:** every application is scoped to the signed-in user
- **Billing:** Stripe Checkout for a $5 one-time payment; signed webhook activates the license
- **Trial enforcement:** server-side plan gate blocks application access after 10 days until paid
- **Create** a job application (company, role, location, type, status, applied date, next follow-up, link, notes)
- **View** all applications in a clean table/dashboard
- **Update** an application (edit details or quick-update status inline)
- **Delete** an application with confirmation
- **Search & filter** by company/role and status; sort by date/company
- **Dashboard stats** (total, applied, interview, offers) computed from live data
- **Follow-ups:** record a next follow-up date per application
- **Validation & error handling**
  - Server-side: Mongoose schema validation, ObjectId validation, centralized error handler, safe field whitelisting
  - Client-side: required-field checks, URL format check, friendly error/success banners
- **RESTful API** with clear resource-based routes

## Tech Stack
- **Frontend:** React (Vite), modern CSS (responsive), public landing + auth screens
- **Backend:** Node.js, Express.js, JWT auth, bcryptjs
- **Database:** MongoDB with Mongoose ODM (local or MongoDB Atlas free M0)
- **Free-tier deployment:** Vercel (frontend), Render (API), MongoDB Atlas (DB)
- **Payments:** Stripe Checkout + signed webhook (no subscription)
- **Dev tools:** Nodemon, dotenv, CORS

## Project Structure
```text
jobtrack/
├── client/                 # React frontend (Vite)
│   ├── public/             # dashboard-preview.png (landing screenshot)
│   └── src/
│       ├── components/     # UI components (Form, List, Filters, Stats, AuthScreen, Brand)
│       ├── services/       # API client (fetch wrapper, JWT header)
│       ├── styles/         # CSS
│       ├── App.jsx         # Landing, auth, dashboard state & workflows
│       └── main.jsx        # Entry point
├── server/                 # Express backend
│   └── src/
│       ├── config/         # DB connection
│       ├── controllers/    # Auth + application request handlers
│       ├── middleware/     # Auth, error handling, ObjectId validation
│       ├── models/         # User + Application Mongoose schemas
│       ├── routes/         # Auth + application API routes
│       └── server.js       # App entry point
├── docs/
│   ├── DEPLOY_FREE.md      # $0 deployment guide (Vercel/Render/Atlas)
│   └── STEP_BY_STEP_GUIDE.md
└── README.md
```

## Architecture (high level)
- **React UI** → calls **REST API** via `fetch` with `Authorization: Bearer <token>`
- **Express routes** → auth middleware → controllers → Mongoose models → MongoDB
- **Auth:** `/api/auth/register` + `/api/auth/login` return JWT; `/api/auth/me` restores session
- **Central error middleware** returns consistent JSON errors (`{ success, message, details }`)
- **Config via env:** MongoDB URI, server port, client origin, JWT secret

## API Endpoints
Base URL: `http://localhost:5000/api` (or your Render URL `/api`)

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/health` | Health check |
| POST   | `/auth/register` | Register user (name, email, password) → token |
| POST   | `/auth/login` | Login (email, password) → token |

### Billing (auth required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/billing/status` | Trial/active plan, days left, price |
| POST   | `/billing/checkout` | Create Stripe Checkout session for $5 one-time payment |
| POST   | `/billing/demo-complete` | Local-only demo activation when `DEMO_PAYMENTS=true` |
| POST   | `/billing/webhook` | Stripe webhook (raw body, signature verified) |

### Authenticated (send `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/auth/me` | Current user |
| GET    | `/applications` | List applications (supports `status`, `search`, `sort`) |
| GET    | `/applications/stats` | Dashboard stats (totals by status, recent, dueSoon) |
| GET    | `/applications/meta` | Allowed statuses & job types |
| GET    | `/applications/:id` | Get one application |
| POST   | `/applications` | Create an application |
| PUT    | `/applications/:id` | Update an application |
| DELETE | `/applications/:id` | Delete an application |

### Example request (create)
```bash
curl -X POST http://localhost:5000/api/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"company":"Acme Labs","role":"Frontend Intern","status":"Applied","jobType":"Internship"}'
```

## Setup & Installation

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** running locally, or a MongoDB Atlas connection string

### 1. Clone the repository
```bash
git clone https://github.com/Lohith-karthikeya/jobtrack-mern.git
cd jobtrack-mern
```

### 2. Backend setup
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/jobtrack
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
DEMO_PAYMENTS=true
```
> For MongoDB Atlas, set `MONGODB_URI` to your Atlas connection string.

Start the API:
```bash
npm run dev
```

### 3. Frontend setup
Open a new terminal:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
The app runs at `http://localhost:5173`.

### 4. Use the app
1. Open `http://localhost:5173`
2. Click **Start 10-day free trial** and create an account
3. Add a job application, set a follow-up date, filter/search, and quick-update status
4. Sign out and back in to confirm your private data persists

## Deploy free ($0)
See **`docs/DEPLOY_FREE.md`** for step-by-step deployment:
- Frontend: Vercel free
- API: Render free web service
- DB: MongoDB Atlas free M0
- Use provided free `*.vercel.app` / `*.onrender.com` domains
- Payments are handled by Stripe ($5 once); set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` on Render. Keep `DEMO_PAYMENTS=false` in production.

## Screenshots / Demo
Screenshots captured from the running local app (Vite + Express + MongoDB):

- `docs/screenshots/01-dashboard.png` — Dashboard (initial view)
- `docs/screenshots/02-dashboard-with-data.png` — Dashboard with multiple applications and stats (also used on landing page)
- `docs/screenshots/03-dashboard-fullpage.png` — Full-page dashboard view
- `docs/screenshots/04-mobile-view.png` — Responsive mobile view
- `skill/assets/jobtrack-logo-512.png` — 512×512 product logo
- `skill/assets/jobtrack-demo.mp4` — 14s product walkthrough (add to Agensi demo field)

## Testing & Verification
- API smoke test (`server/scripts/smoke-test.mjs`) covers auth + CRUD:
  - health, register, `/auth/me`, meta, validation-400, create, get-by-id, update, filtered list, invalid-id 400, stats, unauthenticated 401, delete, confirm 404
- Result: **18/18 checks passed** against the live server (auth, billing/trial, demo activation, CRUD, stats).
- Frontend production build verified: `cd client && npm run build`.
- Manual UI checks: landing → register → add application → stats update → search/status update → logout/login.

### Known limitations
- Free-tier Render services sleep when inactive (first request may be slow).
- No password reset/email verification or OAuth yet.
- No pagination (fine for personal use; add for large datasets).
- Automated coverage is a smoke script only (no Jest/RTL suite yet).
- Real payments require your own Stripe keys and webhook endpoint; local demo mode is for testing only.

## AI Development Experience (Code0)
**Where I used it:** In **VS Code** with the **Code0 extension** (`frigga.code0`) opened in the `jobtrack/` workspace (Code0 side panel / prompt in VS Code). I used it while working on the specific files listed in each activity below.

**How I used it:** I gave Code0 the context (open file/folder) and a clear prompt (generate / explain / debug / refactor). I then reviewed the suggestion line by line, accepted/edited only what I understood, and independently ran/tested the app to verify the result.

Below are 5 specific activities (with where, how, verification, and outcome):

### 1. Project scaffolding & MERN folder structure
- **Where (Code0 in VS Code):** Workspace scaffolding for `jobtrack/` (created `server/src/` and `client/src/` structure and starter files like `server/src/server.js`, `client/src/main.jsx`).
- **How I used Code0 / prompt:** *"Draft a clean MERN folder structure for a Job Application Tracker (separate client/server) and starter Express + Vite React entry files."* I reviewed the suggested structure and kept the parts that matched the assessment requirements.
- **What I independently verified:** I checked that import paths matched actual file locations, confirmed `server/src/server.js` wires middleware/routes in the correct order (JSON/CORS -> routes -> notFound -> errorHandler), and started both services (`npm run dev` in `server` and `client`). The API reported `MongoDB connected` / `Server running on http://localhost:5000` and Vite served the app at `http://localhost:5173`.
- **Outcome:** A maintainable, easy-to-navigate MERN structure that runs locally end-to-end.

### 2. Mongoose schema design & validation rules
- **Where (Code0 in VS Code):** `server/src/models/Application.js` (and aligned constants used by controllers/UI).
- **How I used Code0 / prompt:** *"Create a Mongoose schema for a job application (company, role, location, jobType, status, appliedDate, link, notes) with required fields, enums, URL validation, max lengths, and timestamps."* I compared the suggestion to the fields/validation I needed and adjusted messages/constraints.
- **What I independently verified:** I tested invalid input against the live API (`POST /api/applications` with `{"company":"A","role":"","link":"ftp://bad"}`) and confirmed HTTP 400 with clear details: `"Company name must be at least 2 characters"`, `"Role is required"`, `"Link must be a valid URL starting with http:// or https://"`. I also confirmed a valid create persisted correctly.
- **Outcome:** Reliable model-layer validation with actionable error messages (see `server/src/models/Application.js`).

### 3. REST API controllers, routing & centralized error handling
- **Where (Code0 in VS Code):** `server/src/controllers/applicationController.js`, `server/src/routes/applicationRoutes.js`, `server/src/middleware/errorHandler.js`, `server/src/middleware/validateObjectId.js`.
- **How I used Code0 / prompt:** *"Generate Express CRUD controllers/routes for job applications (list/get/create/update/delete + stats/meta) and a centralized error handler for Mongoose ValidationError/CastError, 404, and 500."* I reviewed the control flow and kept the defensive parts (field whitelisting, ObjectId check, consistent JSON errors).
- **What I independently verified:** I exercised endpoints manually and via a smoke script: health (`200`), create (`201`), get-by-id (`200`), update (`200`), filtered list (`200`), delete (`200`), deleted-record lookup (`404`), and invalid ID (`/api/applications/not-a-valid-id` -> `400 "Invalid application ID"`). I also confirmed the controller whitelists allowed fields to prevent mass-assignment.
- **Outcome:** Consistent, defensive API behavior and predictable JSON responses (see `server/src/controllers/applicationController.js`, `server/src/middleware/errorHandler.js`).

### 4. React dashboard state & CRUD workflow
- **Where (Code0 in VS Code):** `client/src/App.jsx`, `client/src/services/api.js`, `client/src/components/ApplicationForm.jsx`, `client/src/components/ApplicationList.jsx`, `client/src/components/FiltersBar.jsx`.
- **How I used Code0 / prompt:** *"Build a React (Vite) dashboard that calls the JobTrack API: form to create/edit applications, list with delete + quick status update, search/filter/sort, and loading/error states."* I reviewed the state flow and adjusted it so the UI matched the API responses.
- **What I independently verified:** I ran the frontend against the live API, confirmed the app loads at `http://localhost:5173`, created a real record (`Frigga Cloud Labs / Software Developer Intern`) and verified it was stored, then confirmed updates/deletes reflected correctly via API smoke checks. I also confirmed API errors surface as user-facing messages (client parses `message`/`details`).
- **Outcome:** A functional dashboard with end-to-end CRUD, filtering, and status updates (see `client/src/App.jsx`, `client/src/services/api.js`).

### 5. Debugging & smoke-test verification
- **Where (Code0 in VS Code):** Debugging across the workspace (client startup/Vite config context) and `server/scripts/smoke-test.mjs`.
- **How I used Code0 / prompt:** *"Vite fails with `Unexpected token ... is not valid JSON` when loading PostCSS config — what are likely causes and how to fix?"* and *"Write a small Node (built-in fetch) smoke test for the JobTrack API endpoints."* I reviewed the diagnosis and the test cases before using them.
- **What I independently verified:** I identified UTF-8 BOM on project files as the cause, removed the BOMs, restarted the client (Vite started successfully), and ran `server/scripts/smoke-test.mjs` against the running server. Result: **11/11 PASS** originally; after adding auth it was **14/14 PASS**, and after billing it is **18/18 PASS**. I also re-ran the API after restarts to confirm clean recovery.
- **Outcome:** The real startup bug was fixed, and core API flows are verified by a repeatable smoke test (`node server/scripts/smoke-test.mjs`).

> Note for submission: I reviewed and understood every change and can explain the code end-to-end. (Before submitting, make sure this section reflects your own Code0 prompts/edits exactly.)

---
Built by Lohith Karthikeya Taligatla for the Frigga Cloud Labs Software Developer Intern assessment.
