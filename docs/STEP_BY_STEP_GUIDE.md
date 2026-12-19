# JobTrack — Step-by-Step Build & Run Guide

This guide explains **how to build and run JobTrack from scratch**, and **how each part works**. It’s written so you can follow it in order and also explain the implementation confidently.

---

## 0. What we’re building
**JobTrack** is a MERN-stack Job Application Tracker.

- **Problem:** When applying to many jobs, it’s hard to track company/role, status, dates, and notes.
- **Solution:** A small dashboard where you can add applications, update their status (Wishlist → Applied → Interview → Offer/Rejected), search/filter, and delete entries.

**Core workflows (user perspective):**
1. Open the app and see the dashboard (stats + list).
2. Add a new job application via the form.
3. Filter/search applications.
4. Edit an application or quick-change its status.
5. Delete an application.

---

## 1. Prerequisites
Install these first:

1. **Node.js (v18+)** and npm  
   - Verify: `node -v` and `npm -v`
2. **MongoDB** (choose one)
   - **Local MongoDB** (recommended for this task): make sure the MongoDB service is running.
   - **MongoDB Atlas**: create a free cluster and copy the connection string.
3. **VS Code** (recommended) + the **Code0 VS Code extension** (required by the assessment).

---

## 2. Create the project structure
We separate frontend and backend for clarity.

```text
jobtrack/
  client/   # React (Vite) frontend
  server/   # Node/Express/MongoDB backend
  docs/     # guide & screenshots
  README.md
```

**Why this structure?**
- Keeps responsibilities clear (UI vs API vs DB).
- Mirrors how real MERN projects are organized.
- Makes it easy to run frontend and backend independently.

---

## 3. Backend (Node.js + Express + MongoDB)

### Step 3.1 — Initialize the server project
From `jobtrack/server`:

```bash
npm install
cp .env.example .env
```

**What this does:**
- Installs dependencies: `express` (web framework), `mongoose` (MongoDB ODM), `cors` (allow frontend to call API), `dotenv` (load env vars), `nodemon` (dev auto-reload).
- `.env` holds configuration (port, MongoDB URI, allowed client origin).

**`.env` values (default local):**
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/jobtrack
CLIENT_ORIGIN=http://localhost:5173
```

> If using Atlas, replace `MONGODB_URI` with your Atlas connection string.

### Step 3.2 — Connect to MongoDB (`src/config/db.js`)
**How it works:**
- Reads `MONGODB_URI` from environment.
- Calls `mongoose.connect(uri)`.
- If connection fails, it throws an error so the server doesn’t start in a broken state.

**Why:** Failing fast with a clear message is better than serving an API that can’t persist data.

### Step 3.3 — Define the data model (`src/models/Application.js`)
We store one document per job application.

**Fields:**
- `company` (String, required) – company name
- `role` (String, required) – job title
- `location` (String) – city/remote
- `jobType` (enum) – Full-time/Part-time/Internship/Contract/Remote
- `status` (enum) – Wishlist/Applied/Interview/Offer/Rejected
- `appliedDate` (Date)
- `link` (String, URL-validated)
- `notes` (String)

**How it works:**
- Mongoose schema enforces types, required fields, enums, and max lengths.
- `timestamps: true` automatically adds `createdAt` and `updatedAt`.
- We export allowed enums so controllers/UI can stay consistent.

**Why:** Validation at the model layer protects data integrity even if a bad request bypasses the UI.

### Step 3.4 — Create controllers (`src/controllers/applicationController.js`)
Controllers contain the business logic for each API action.

- `getApplications` – list applications, with optional `status`, `search`, `sort` query params.
- `getStats` – returns totals by status for the dashboard cards.
- `getApplicationById` – fetch one record.
- `createApplication` – create a new record.
- `updateApplication` – update an existing record (validators run).
- `deleteApplication` – remove a record.
- `getMeta` – returns allowed statuses/job types (keeps frontend in sync).

**Important details (how it works):**
- `asyncHandler` wraps async functions so errors go to the error middleware (no repetitive try/catch).
- `sanitizePayload` picks only allowed fields. This prevents mass-assignment (a client sending unexpected fields).
- Update uses `{ new: true, runValidators: true }` so we return the updated doc and still enforce schema rules.

### Step 3.5 — Routes (`src/routes/applicationRoutes.js`)
Routes map URLs + HTTP methods to controller functions:

```text
GET    /api/applications/meta
GET    /api/applications/stats
GET    /api/applications
POST   /api/applications
GET    /api/applications/:id
PUT    /api/applications/:id
DELETE /api/applications/:id
```

**Why this order matters:** `/meta` and `/stats` are defined before `/:id` so they aren’t treated as an `id`.

### Step 3.6 — Validation & error handling middleware
- `validateObjectId.js` – rejects invalid MongoDB IDs early with a clean 400 error.
- `errorHandler.js` – centralizes errors:
  - Mongoose `CastError` → 400 “Invalid ID format”
  - Mongoose `ValidationError` → 400 with field messages
  - Duplicate key → 409
  - Unknown routes → 404
  - Everything else → 500 (and logs in non-production)

**Why:** Consistent error responses make the frontend simpler and debugging easier.

### Step 3.7 — Server entry (`src/server.js`)
This file wires everything together:
1. Load env (`dotenv`).
2. Create Express app.
3. Enable CORS for the React dev origin.
4. Parse JSON bodies (`express.json`).
5. Mount `/api/health` and `/api/applications` routes.
6. Attach `notFound` and `errorHandler`.
7. Connect to DB, then start listening.

**Run the backend:**
```bash
cd server
npm run dev
```
You should see: `MongoDB connected` and `Server running on http://localhost:5000`.

**Quick test:**
```bash
curl http://localhost:5000/api/health
```

---

## 4. Frontend (React + Vite)

### Step 4.1 — Initialize the client
From `jobtrack/client`:

```bash
npm install
cp .env.example .env
npm run dev
```

`.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

**How it works:** Vite exposes env vars prefixed with `VITE_` to the frontend code.

### Step 4.2 — API service (`src/services/api.js`)
A small wrapper around `fetch`:
- Builds the full URL from `VITE_API_URL`.
- Sets JSON headers.
- Parses JSON responses.
- Throws a helpful Error when the server returns a non-OK status (including validation details).

**Why:** Components don’t need to repeat fetch/error logic.

### Step 4.3 — Main app state (`src/App.jsx`)
`App.jsx` holds the “source of truth” state:
- `applications` (list), `stats`, `meta`
- UI state: `loading`, `saving`, `error`, `notice`
- form state + `editing` (which record is being edited)
- filters (`status`, `search`, `sort`)

**Key workflows:**
- **Load:** on mount fetch meta; fetch list when filters change; refresh stats when list changes.
- **Create:** POST payload → prepend new item to list → reset form → refresh stats.
- **Edit:** click “Edit” fills the form → PUT on submit → replace item in list.
- **Quick status update:** dropdown in the table calls PUT with just `{ status }`.
- **Delete:** confirm → DELETE → remove from list.

**Why this design:** keeping state in one place makes data flow predictable and easy to debug.

### Step 4.4 — Components
- `StatsCards.jsx` – shows totals by status.
- `FiltersBar.jsx` – search + status filter + sort + refresh.
- `ApplicationForm.jsx` – controlled inputs for create/edit.
- `ApplicationList.jsx` – table view, empty/loading states, row actions.

**How they work:** Components receive data + callbacks via props (one-way data flow). The form is “controlled” (inputs reflect React state).

### Step 4.5 — Styling (`src/styles/index.css`)
- Warm “paper & ink” visual theme, clear typography, responsive layout.
- Desktop: form + list side-by-side. Mobile: stacked, table scrolls horizontally.
- Accessible focus states, readable contrast, clear error/success banners.

---

## 5. How the full stack connects (end-to-end flow)
Example: **Add an application**

1. User fills the form and clicks “Add application”.
2. React validates required fields and calls `api.createApplication(payload)`.
3. `fetch` sends `POST /api/applications` with JSON body.
4. Express route forwards to `createApplication` controller.
5. Controller sanitizes input and calls `Application.create()`.
6. Mongoose validates and saves the document to MongoDB.
7. API returns `201` with the created document.
8. React adds it to the list and refreshes stats.

---

## 6. Manual testing checklist
Run these to confirm everything works:

- [ ] `GET /api/health` returns `{ success: true }`
- [ ] Create a valid application → appears in UI and DB
- [ ] Create with missing company/role → 400 + message shown in UI
- [ ] Create with bad link (`ftp://...`) → 400 validation error
- [ ] Edit an application → changes persist after refresh
- [ ] Quick-change status from the table → stats update
- [ ] Delete an application → it disappears
- [ ] Filter by status and search by company/role
- [ ] Invalid ID in URL → 400 (not a crash)

---

## 7. Using Code0 (required) — how to document it honestly
The assessment requires using the **Code0 VS Code extension** and documenting 3–5 activities. Use this template for each:

- **Task:** what you were building (e.g., “Mongoose schema validation”)
- **How Code0 helped:** what suggestion/boilerplate/explanation it gave
- **What you independently verified:** what you checked/tested yourself (ran the app, tested edge cases, read docs, confirmed behavior)
- **Outcome:** what ended up in the final code

**Important:** Only claim Code0 usage you actually did. You must be able to explain every line of the project.

Suggested places where Code0 is genuinely useful for this project:
1. Scaffolding the folder structure and boilerplate.
2. Drafting the Mongoose schema + enums.
3. Writing the Express error-handling middleware.
4. Building the React form state and CRUD handlers.
5. Debugging a real issue you hit (CORS, validation, state update) and verifying the fix.

---

## 8. GitHub submission checklist
- [ ] Public repo named clearly (e.g., `jobtrack-mern`)
- [ ] `README.md` completed (features, setup, screenshots/demo, Code0 section)
- [ ] `.env` files NOT committed (only `.env.example` committed)
- [ ] `node_modules` NOT committed
- [ ] App runs locally from the README instructions
- [ ] Screenshots or a short demo video added
- [ ] You can explain every component (model, routes, controller, state, API calls)

---

## 9. Common issues & fixes
- **MongoDB connection error:** make sure MongoDB is running locally, or your Atlas URI is correct and IP is allowed.
- **CORS error in browser:** confirm `CLIENT_ORIGIN` in server `.env` matches the frontend URL (default `http://localhost:5173`).
- **Port already in use:** change `PORT` in server `.env` (and update `VITE_API_URL` in client `.env`).
- **API works but UI shows empty:** check the browser Network tab; confirm `VITE_API_URL` points to the running server.

Good luck — and be ready to walk through the code end-to-end.
