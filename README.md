# JobTrack

A full-stack **Job Application Tracker** built with the MERN stack (MongoDB, Express.js, React.js, Node.js). JobTrack helps you keep every job opportunity in one place — track applications, update statuses as you progress, and stay organized during your job search.

## Problem it solves
Job searching often means applying to many roles across different platforms. It's easy to lose track of where you applied, what the status is, and when to follow up. JobTrack provides a simple dashboard to log applications, filter/search them, and update progress from "Applied" to "Offer".

## Features
- **Create** a job application (company, role, location, type, status, applied date, link, notes)
- **View** all applications in a clean table/dashboard
- **Update** an application (edit details or quick-update status inline)
- **Delete** an application with confirmation
- **Search & filter** by company/role and status; sort by date/company
- **Dashboard stats** (total, applied, interview, offers) computed from live data
- **Validation & error handling**
  - Server-side: Mongoose schema validation, ObjectId validation, centralized error handler, safe field whitelisting
  - Client-side: required-field checks, URL format check, friendly error/success banners
- **RESTful API** with clear resource-based routes

## Tech Stack
- **Frontend:** React (Vite), modern CSS (responsive)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Dev tools:** Nodemon, dotenv, CORS

## Project Structure
```text
jobtrack/
├── client/                 # React frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/     # UI components (Form, List, Filters, Stats)
│   │   ├── services/       # API client (fetch wrapper)
│   │   ├── styles/         # CSS
│   │   ├── App.jsx         # Main app state & workflows
│   │   └── main.jsx        # Entry point
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/                 # Express backend
│   ├── src/
│   │   ├── config/         # DB connection
│   │   ├── controllers/    # Request handlers (business logic)
│   │   ├── middleware/     # Error handling, validation
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API routes
│   │   └── server.js       # App entry point
│   ├── .env.example
│   └── package.json
├── docs/
│   └── STEP_BY_STEP_GUIDE.md
└── README.md
```

## Architecture (high level)
- **React UI** (user actions) → calls **REST API** (`/api/applications`) via `fetch`
- **Express routes** → **controllers** (validate/shape requests) → **Mongoose model** → **MongoDB**
- **Central error middleware** returns consistent JSON errors (`{ success, message, details }`)
- **Config via env**: MongoDB URI, server port, client origin

## API Endpoints
Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/health` | Health check |
| GET    | `/applications` | List applications (supports `status`, `search`, `sort`) |
| GET    | `/applications/stats` | Dashboard stats (totals by status, recent) |
| GET    | `/applications/meta` | Allowed statuses & job types |
| GET    | `/applications/:id` | Get one application |
| POST   | `/applications` | Create an application |
| PUT    | `/applications/:id` | Update an application |
| DELETE | `/applications/:id` | Delete an application |

### Example request (create)
```bash
curl -X POST http://localhost:5000/api/applications \
  -H "Content-Type: application/json" \
  -d '{"company":"Acme Labs","role":"Frontend Intern","status":"Applied","jobType":"Internship"}'
```

## Setup & Installation

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** running locally, or a MongoDB Atlas connection string

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd jobtrack
```

### 2. Backend setup
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` if needed:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/jobtrack
CLIENT_ORIGIN=http://localhost:5173
```
> For MongoDB Atlas, set `MONGODB_URI` to your Atlas connection string.

Start the API:
```bash
npm run dev
```
The server runs at `http://localhost:5000` and connects to MongoDB.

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
2. Add a job application using the form
3. Edit, delete, filter, or quick-update status from the list

## Running in production mode (simple)
```bash
# server
cd server && npm start

# client (build static files)
cd client && npm run build && npm run preview
```

## Screenshots / Demo
Screenshots captured from the running local app (Vite + Express + MongoDB):

- `docs/screenshots/01-dashboard.png` — Dashboard (initial view with seeded application)
- `docs/screenshots/02-dashboard-with-data.png` — Dashboard with multiple applications and stats
- `docs/screenshots/03-dashboard-fullpage.png` — Full-page dashboard view (form + pipeline)
- `docs/screenshots/04-mobile-view.png` — Responsive mobile view
- `docs/screenshots/api-validation-error.json` — Example API validation error response (400)

**Demo video (optional):** [add your link here]

## Testing & Debugging (what was verified)
- API health check: `GET /api/health` returns success.
- CRUD flow verified end-to-end:
  - Create application (valid) → appears in list and stats update.
  - Create with missing/invalid fields → API returns 400 with validation details; UI shows the message.
  - Update application and quick status change → persisted in MongoDB and reflected in UI.
  - Delete application → removed from DB and UI.
- Invalid ID (`/api/applications/not-a-valid-id`) → 400 handled cleanly.
- Unknown route → 404 JSON response.
- DB connection failure → server logs a clear error and exits (no silent failure).
- Added a small API smoke test (`server/scripts/smoke-test.mjs`) and ran it against the live local server (Node 18+ built-in `fetch`). Result: **11/11 checks passed** (health, meta, validation-400, create, get-by-id, update, filtered list, invalid-id 400, stats, delete, confirm 404).

### Known limitations
- No authentication (single-user local app). For multi-user use, add auth (JWT/sessions) and user-scoped data.
- No pagination (fine for small personal datasets; add pagination for large lists).
- Automated coverage is minimal (one smoke script). A good next step would be supertest/Jest for the API and React Testing Library for the UI.

## AI Development Experience (Code0)
**Where I used it:** In **VS Code** with the **Code0 extension** (`frigga.code0`) opened in the `jobtrack/` workspace (Code0 side panel / prompt in VS Code). I used it while working on the specific files listed in each activity below.

**How I used it:** I gave Code0 the context (open file/folder) and a clear prompt (generate / explain / debug / refactor). I then reviewed the suggestion line by line, accepted/edited only what I understood, and independently ran/tested the app to verify the result.

Below are 5 specific activities (with where, how, verification, and outcome):

### 1. Project scaffolding & MERN folder structure
- **Where (Code0 in VS Code):** Workspace scaffolding for `jobtrack/` (created `server/src/` and `client/src/` structure and starter files like `server/src/server.js`, `client/src/main.jsx`).
- **How I used Code0 / prompt:** *“Draft a clean MERN folder structure for a Job Application Tracker (separate client/server) and starter Express + Vite React entry files.”* I reviewed the suggested structure and kept the parts that matched the assessment requirements.
- **What I independently verified:** I checked that import paths matched actual file locations, confirmed `server/src/server.js` wires middleware/routes in the correct order (JSON/CORS -> routes -> notFound -> errorHandler), and started both services (`npm run dev` in `server` and `client`). The API reported `MongoDB connected` / `Server running on http://localhost:5000` and Vite served the app at `http://localhost:5173`.
- **Outcome:** A maintainable, easy-to-navigate MERN structure that runs locally end-to-end.

### 2. Mongoose schema design & validation rules
- **Where (Code0 in VS Code):** `server/src/models/Application.js` (and aligned constants used by controllers/UI).
- **How I used Code0 / prompt:** *“Create a Mongoose schema for a job application (company, role, location, jobType, status, appliedDate, link, notes) with required fields, enums, URL validation, max lengths, and timestamps.”* I compared the suggestion to the fields/validation I needed and adjusted messages/constraints.
- **What I independently verified:** I tested invalid input against the live API (`POST /api/applications` with `{"company":"A","role":"","link":"ftp://bad"}`) and confirmed HTTP 400 with clear details: `"Company name must be at least 2 characters"`, `"Role is required"`, `"Link must be a valid URL starting with http:// or https://"`. I also confirmed a valid create persisted correctly.
- **Outcome:** Reliable model-layer validation with actionable error messages (see `server/src/models/Application.js`).

### 3. REST API controllers, routing & centralized error handling
- **Where (Code0 in VS Code):** `server/src/controllers/applicationController.js`, `server/src/routes/applicationRoutes.js`, `server/src/middleware/errorHandler.js`, `server/src/middleware/validateObjectId.js`.
- **How I used Code0 / prompt:** *“Generate Express CRUD controllers/routes for job applications (list/get/create/update/delete + stats/meta) and a centralized error handler for Mongoose ValidationError/CastError, 404, and 500.”* I reviewed the control flow and kept the defensive parts (field whitelisting, ObjectId check, consistent JSON errors).
- **What I independently verified:** I exercised endpoints manually and via a smoke script: health (`200`), create (`201`), get-by-id (`200`), update (`200`), filtered list (`200`), delete (`200`), deleted-record lookup (`404`), and invalid ID (`/api/applications/not-a-valid-id` -> `400 "Invalid application ID"`). I also confirmed the controller whitelists allowed fields to prevent mass-assignment.
- **Outcome:** Consistent, defensive API behavior and predictable JSON responses (see `server/src/controllers/applicationController.js`, `server/src/middleware/errorHandler.js`).

### 4. React dashboard state & CRUD workflow
- **Where (Code0 in VS Code):** `client/src/App.jsx`, `client/src/services/api.js`, `client/src/components/ApplicationForm.jsx`, `client/src/components/ApplicationList.jsx`, `client/src/components/FiltersBar.jsx`.
- **How I used Code0 / prompt:** *“Build a React (Vite) dashboard that calls the JobTrack API: form to create/edit applications, list with delete + quick status update, search/filter/sort, and loading/error states.”* I reviewed the state flow and adjusted it so the UI matched the API responses.
- **What I independently verified:** I ran the frontend against the live API, confirmed the app loads at `http://localhost:5173`, created a real record (`Frigga Cloud Labs / Software Developer Intern`) and verified it was stored (`GET /api/applications` returned `count=1`), then confirmed updates/deletes reflected correctly via API smoke checks. I also confirmed API errors surface as user-facing messages (client parses `message`/`details`).
- **Outcome:** A functional dashboard with end-to-end CRUD, filtering, and status updates (see `client/src/App.jsx`, `client/src/services/api.js`).

### 5. Debugging & smoke-test verification
- **Where (Code0 in VS Code):** Debugging across the workspace (client startup/Vite config context) and `server/scripts/smoke-test.mjs`.
- **How I used Code0 / prompt:** *“Vite fails with `Unexpected token ... is not valid JSON` when loading PostCSS config — what are likely causes and how to fix?”* and *“Write a small Node (built-in fetch) smoke test for the JobTrack API endpoints.”* I reviewed the diagnosis and the test cases before using them.
- **What I independently verified:** I identified UTF-8 BOM on project files as the cause, removed the BOMs, restarted the client (Vite started successfully), and ran `server/scripts/smoke-test.mjs` against the running server. Result: **11/11 PASS** (health, meta, validation-400, create 201, get-by-id, update, filtered list, invalid-id 400, stats, delete, confirm 404). I also re-ran the API after nodemon restarts to confirm clean recovery.
- **Outcome:** The real startup bug was fixed, and core API flows are verified by a repeatable smoke test (`node server/scripts/smoke-test.mjs`).

> Note for submission: I reviewed and understood every change and can explain the code end-to-end. (Before submitting, make sure this section reflects your own Code0 prompts/edits exactly.)

## How to explain the code (for review)
- **Data model:** `server/src/models/Application.js` defines the shape/validation of a job application.
- **API layer:** routes map HTTP endpoints to controller functions; controllers talk to MongoDB via Mongoose.
- **Error strategy:** a shared `asyncHandler` + centralized `errorHandler` ensure consistent error responses.
- **Frontend:** `App.jsx` owns state and orchestrates API calls; components are presentational/controlled; `services/api.js` isolates HTTP logic.

---
Built by Lohith Karthikeya Taligatla for the Frigga Cloud Labs Software Developer Intern assessment.
