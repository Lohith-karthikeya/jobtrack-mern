---
name: jobtrack-mern-job-application-tracker
description: Use when the user asks to build, set up, run, explain, debug, extend, deploy, or demo a MERN stack Job Application Tracker (JobTrack) with auth/private workspaces, 10-day trial + $5 one-time Stripe billing, CRUD, search/filter, follow-up dates, status tracking, dashboard stats, MongoDB/Express/React/Node setup, free-tier hosting (Vercel/Render/Atlas), or wants to package/submit this project as an agent skill. Handles project structure, API endpoints, frontend-backend wiring, validation/error handling, local run steps, and common fixes.
---

# JobTrack MERN Job Application Tracker

This skill helps an agent deliver and operate **JobTrack** — a MERN (MongoDB, Express.js, React.js, Node.js) product for tracking job applications.

## What the product does
- Paid product: landing page, sign-up/login, 10-day free trial, $5 one-time lifetime license, private workspace
- Authentication: email/password with bcrypt hashing + JWT sessions
- Create/view/update/delete job applications (user-scoped)
- Search, filter, and sort applications
- Follow-up dates per application
- Quick status updates (Wishlist/Applied/Interview/Offer/Rejected)
- Dashboard stats (totals by status)
- Server-side validation + centralized API error handling
- React UI with loading/error/success states

## When to use
Use this skill when the user asks to:
- build a MERN job application tracker from scratch
- run or debug this JobTrack project locally
- explain how the code/architecture works
- add features (pagination, reminders, OAuth, tests, payment improvements)
- deploy it on free tiers (Vercel + Render + MongoDB Atlas M0)
- prepare submission/demo materials (README, screenshots, Code0 notes)

## Workflow
1. **Confirm environment**
   - Node.js 18+ and npm installed
   - MongoDB available (local `mongodb://127.0.0.1:27017/jobtrack` or Atlas URI)
2. **Set up env files**
   - `server/.env` from `server/.env.example`
     - set `MONGODB_URI`, `CLIENT_ORIGIN`, `JWT_SECRET`, optional `JWT_EXPIRES_IN`
   - `client/.env` from `client/.env.example` (`VITE_API_URL=/api` recommended for local/proxy/tunnel)
3. **Install & run**
   - `cd server && npm install && npm run dev` (API: http://localhost:5000)
   - `cd client && npm install && npm run dev` (App: http://localhost:5173)
4. **Verify**
   - `GET /api/health` returns success
   - Register/login, create/edit/delete/filter an application in UI
   - Optional smoke test: `node server/scripts/smoke-test.mjs` (server must be running; expects 14/14)
5. **Debug with checks**
   - API not reachable: confirm server port/MongoDB connection
   - CORS/browser fetch errors: confirm client origin/proxy and `VITE_API_URL`
   - Auth 401: confirm token is attached as `Authorization: Bearer <token>` and `JWT_SECRET` is set
   - Validation errors: check `server/src/models/Application.js` and controller payload

## Free-tier hosting ($0 infra) + $5 one-time license
See `docs/DEPLOY_FREE.md`. Summary:
- Frontend: Vercel free (root `client`, Vite build)
- API: Render free web service (root `server`, `npm start`)
- DB: MongoDB Atlas M0 free
- Env on Render: `MONGODB_URI`, `CLIENT_ORIGIN`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `DEMO_PAYMENTS=false`
- Env on Vercel: `VITE_API_URL=https://<render-service>.onrender.com/api`
- Use provided `*.vercel.app` / `*.onrender.com` domains (no paid custom domain)
- Stripe webhook: `POST /api/billing/webhook` for `checkout.session.completed`

## Project map (read only what you need)
- API entry: `server/src/server.js`
- Auth: `server/src/routes/authRoutes.js`, `server/src/controllers/authController.js`, `server/src/middleware/auth.js`, `server/src/models/User.js`
- Billing: `server/src/routes/billingRoutes.js`, `server/src/controllers/billingController.js`, `server/src/middleware/requireActivePlan.js`
- DB config/model: `server/src/config/db.js`, `server/src/models/Application.js`
- Routes/controllers/middleware: `server/src/routes/`, `server/src/controllers/`, `server/src/middleware/`
- React app: `client/src/App.jsx`, `client/src/components/`, `client/src/services/api.js`
- Docs: `README.md`, `docs/DEPLOY_FREE.md`, `docs/STEP_BY_STEP_GUIDE.md`

## Output expectations
- Make changes minimal and consistent with existing structure
- Verify by running the app or the smoke test when possible
- If claiming AI-tool assistance (e.g., Code0), document only what was actually used and independently verified

## References
- `references/api.md` — endpoints and payloads (auth + applications)
- `references/troubleshooting.md` — common setup/runtime issues
- `templates/application-payload.json` — example create payload
