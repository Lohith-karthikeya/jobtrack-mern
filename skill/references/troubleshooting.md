# Troubleshooting

## 1) `npm` / `node` not recognized
- Install Node.js LTS (18+). Reopen terminal.
- Verify: `node -v` and `npm -v`

## 2) MongoDB connection error
- Local: ensure MongoDB service is running.
  - Default URI: `mongodb://127.0.0.1:27017/jobtrack`
- Atlas: set `MONGODB_URI` in `server/.env` to your Atlas connection string.
- Check `server/.env` exists (copy from `.env.example`).

## 3) Auth errors (401 / "Authentication required")
- Register or log in first; the UI stores the JWT in `localStorage`.
- Confirm `Authorization: Bearer <token>` is attached by `client/src/services/api.js`.
- Confirm `JWT_SECRET` is set in `server/.env` (or Render env vars).
- If using several tabs, log out/in to refresh an expired session.

## 4) Frontend loads but shows "Failed to load" / fetch error
- Confirm API is running: http://localhost:5000/api/health
- Confirm `client/.env` has `VITE_API_URL=/api` (recommended with Vite proxy) or the full hosted API URL.
- If using Vite proxy, `client/vite.config.js` must proxy `/api` to `http://localhost:5000`.
- Restart Vite after changing `.env`.

## 5) CORS error
- Set `CLIENT_ORIGIN` in `server/.env` (or Render env vars) to the exact frontend URL.
- Include `Authorization` in allowed headers (already configured in `server/src/server.js`).
- Restart server after env changes.

## 6) Port already in use
- Change `PORT` in `server/.env` (and update proxy/client API base if needed).
- For Vite port conflict, run `npm run dev -- --port 5174`.

## 7) Validation errors when creating application
- Required: `company`, `role` (min 2 chars).
- `link` must start with `http://` or `https://`.
- `status`/`jobType` must match allowed enum values (see `/api/applications/meta`).

## 8) Billing / trial issues
- New accounts start with a 10-day trial; `GET /api/billing/status` shows days remaining.
- `403 PLAN_REQUIRED` means the trial ended. Pay $5 once via `/api/billing/checkout` to reactivate.
- `503 Payments are not configured` means `STRIPE_SECRET_KEY` is missing on the API.
- Stripe webhook must be configured with `STRIPE_WEBHOOK_SECRET` and `checkout.session.completed`.
- `DEMO_PAYMENTS` must be `false` in production.

## 9) Free-tier deployment (Render/Vercel/Atlas)
- Render free services sleep after inactivity; the first request may be slow.
- On Vercel, `VITE_API_URL` must be the full Render `/api` URL.
- On Render, `CLIENT_ORIGIN` must be the exact Vercel domain.
- Atlas Network Access must allow `0.0.0.0/0` for Render's dynamic IPs.
- See `docs/DEPLOY_FREE.md`.

## 10) Smoke test
With server running:
```bash
cd server
node scripts/smoke-test.mjs
```
Expected: `18/18 passed` locally with `DEMO_PAYMENTS=true`.
