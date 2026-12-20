# JobTrack — Free-tier Deployment Guide (budget $0)

Goal: run a hosted, multi-user JobTrack app using only free tiers.

## Free stack
- Frontend: Vercel (Hobby/free) — https://vercel.com
- API: Render Web Service (Free) — https://render.com
- Database: MongoDB Atlas (M0 Free) — https://mongodb.com/atlas
- Domain: use the free `*.onrender.com` and `*.vercel.app` URLs
- Payments: optional; skip for v1 or use a simple payment link later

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
5. Deploy. Note the API URL, e.g. `https://jobtrack-api.onrender.com`.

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
- Open the Vercel URL -> register an account -> add an application -> see it in the list.
- In a second browser/incognito, register a different account -> confirm private data.
- API health: `https://<your-render-service>.onrender.com/api/health`

## 5) Optional smoke test against hosted API
```bash
cd server
API_URL=https://<your-render-service>.onrender.com/api node scripts/smoke-test.mjs
```
Expected: 13/13 passed (health, register, me, meta, validation, CRUD, filters, stats, auth check).

## Known free-tier limits
- Render free services sleep after inactivity (cold start).
- No custom domains on free plans (use provided `*.vercel.app` / `*.onrender.com`).
- Atlas M0 has shared resources; fine for MVP/demo usage.
- No email/password reset or OAuth in this MVP.
