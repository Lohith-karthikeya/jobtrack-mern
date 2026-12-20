---
name: jobtrack-mern-job-application-tracker
description: Use when the user asks to build, set up, run, explain, debug, extend, or demo a MERN stack Job Application Tracker (JobTrack) with CRUD, search/filter, status tracking, dashboard stats, MongoDB/Express/React/Node setup, or wants to package/submit this project as an agent skill. Handles project structure, API endpoints, frontend-backend wiring, validation/error handling, local run steps, and common fixes.
---

# JobTrack MERN Job Application Tracker

This skill helps an agent deliver and operate **JobTrack** — a MERN (MongoDB, Express.js, React.js, Node.js) app for tracking job applications.

## What the app does
- Create/view/update/delete job applications
- Search, filter, and sort applications
- Quick status updates (Wishlist/Applied/Interview/Offer/Rejected)
- Dashboard stats (totals by status)
- Server-side validation + centralized API error handling
- React UI with loading/error/success states

## When to use
Use this skill when the user asks to:
- build a MERN job application tracker from scratch
- run or debug this JobTrack project locally
- explain how the code/architecture works
- add features (auth, pagination, reminders, tests, deployment)
- prepare submission/demo materials (README, screenshots, Code0 notes)

## Workflow
1. **Confirm environment**
   - Node.js + npm installed
   - MongoDB available (local `mongodb://127.0.0.1:27017/jobtrack` or Atlas URI)
2. **Set up env files**
   - `server/.env` from `server/.env.example`
   - `client/.env` from `client/.env.example` (`VITE_API_URL=/api` recommended for local/proxy/tunnel)
3. **Install & run**
   - `cd server && npm install && npm run dev` (API: http://localhost:5000)
   - `cd client && npm install && npm run dev` (App: http://localhost:5173)
4. **Verify**
   - `GET /api/health` returns success
   - Create/edit/delete/filter an application in UI
   - Optional smoke test: `node server/scripts/smoke-test.mjs` (server must be running)
5. **Debug with checks**
   - API not reachable: confirm server port/MongoDB connection
   - CORS/browser fetch errors: confirm client origin/proxy and `VITE_API_URL`
   - Validation errors: check `server/src/models/Application.js` and controller payload

## Project map (read only what you need)
- API entry: `server/src/server.js`
- DB config/model: `server/src/config/db.js`, `server/src/models/Application.js`
- Routes/controllers/middleware: `server/src/routes/`, `server/src/controllers/`, `server/src/middleware/`
- React app: `client/src/App.jsx`, `client/src/components/`, `client/src/services/api.js`
- Docs: `README.md`, `docs/STEP_BY_STEP_GUIDE.md`

## Output expectations
- Make changes minimal and consistent with existing structure
- Verify by running the app or the smoke test when possible
- If claiming AI-tool assistance (e.g., Code0), document only what was actually used and independently verified

## References
- `references/api.md` — endpoints and payloads
- `references/troubleshooting.md` — common setup/runtime issues
- `templates/application-payload.json` — example create payload
