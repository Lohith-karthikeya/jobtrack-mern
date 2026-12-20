# JobTrack - Free-tier Hosting + $5 One-Time Checkout

Goal: run a hosted, multi-user JobTrack app using only free tiers.

## Free stack
- Frontend: Vercel (Hobby/free) — https://vercel.com
- API: Render Web Service (Free) — https://render.com
- Database: MongoDB Atlas (M0 Free) — https://mongodb.com/atlas
- Domain: use the free `*.onrender.com` and `*.vercel.app` URLs
- Payments: Stripe Checkout for $5 one-time lifetime access after a 10-day free trial

## 1) MongoDB Atlas (free M0)
1. Create a free Atlas account and a free M0 cluster.
2. Database Access: create a DB user (e.g. `jobtrack`) with read/write.
3. Network Access: allow `0.0.0.0/0` (required for Render; Atlas free allows it).
4. Connect -> Drivers -> copy the SRV URI, replace `<password>`.
   Example: `mongodb+srv://jobtrack:<password>@cluster0.xxxxx.mongodb.net/jobtrack?retryWrites=true&w=majority`

## 2) Deploy API on Render (free web service)
1. Push this repo to GitHub.
2. Render -> New -> Web Service -> select the repo.
3. Settings:
   - Root Directory: `server`
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Plan: Free
4. Environment variables:
   - `MONGODB_URI` = Atlas URI above
   - `CLIENT_ORIGIN` = your Vercel frontend URL (add after frontend deploy; can update later)
   - `JWT_SECRET` = a long random string (e.g. 32+ chars)
   - `JWT_EXPIRES_IN` = `7d`
   - `NODE_ENV` = `production`
    - `STRIPE_SECRET_KEY` = your Stripe secret key
    - `STRIPE_WEBHOOK_SECRET` = webhook signing secret
    - `DEMO_PAYMENTS` = `false` (never enable demo mode in production)
5. Deploy. Note the API URL, e.g. `https://jobtrack-api.onrender.com`.
6. In Stripe, add webhook endpoint `https://jobtrack-api.onrender.com/api/billing/webhook` and subscribe to `checkout.session.completed`.

> Free Render services sleep when inactive; the first request may take a few seconds to wake.

## 3) Deploy frontend on Vercel (free)
1. Vercel -> Add New -> Project -> import the repo.
2. Framework: Vite. Root Directory: `client`.
3. Build Command: `npm run build`; Output Directory: `dist`.
4. Environment variable:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
5. Deploy. Note the frontend URL, e.g. `https://jobtrack-yourname.vercel.app`.
6. Go back to Render and set `CLIENT_ORIGIN` to the Vercel URL, then redeploy.

## 4) Verify
- Open the Vercel URL -> start the 10-day trial -> add an application -> see it in the list.
- Confirm the trial banner shows days remaining; complete a Stripe test payment and confirm the plan becomes active.
- In a second browser/incognito, register a different account -> confirm private data.
- API health: `https://<your-render-service>.onrender.com/api/health`

## 5) Optional smoke test against hosted API
```bash
cd server
API_URL=https://<your-render-service>.onrender.com/api node scripts/smoke-test.mjs
```
Expected: 18/18 passed locally with `DEMO_PAYMENTS=true` (health, register, trial, billing, demo activation, meta, validation, CRUD, filters, stats, auth).

## Known free-tier limits
- Render free services sleep after inactivity (cold start).
- No custom domains on free plans (use provided `*.vercel.app` / `*.onrender.com`).
- Atlas M0 has shared resources; fine for MVP/demo usage.
- No email/password reset or OAuth in this MVP.
- Stripe webhook must be configured for real payments to activate accounts.