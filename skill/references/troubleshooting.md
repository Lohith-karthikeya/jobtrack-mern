# Troubleshooting

## 1) `npm` / `node` not recognized
- Install Node.js LTS (18+). Reopen terminal.
- Verify: `node -v` and `npm -v`

## 2) MongoDB connection error
- Local: ensure MongoDB service is running.
  - Default URI: `mongodb://127.0.0.1:27017/jobtrack`
- Atlas: set `MONGODB_URI` in `server/.env` to your Atlas connection string.
- Check `server/.env` exists (copy from `.env.example`).

## 3) Frontend loads but shows "Failed to load" / fetch error
- Confirm API is running: http://localhost:5000/api/health
- Confirm `client/.env` has `VITE_API_URL=/api` (recommended with Vite proxy) or correct full URL.
- If using Vite proxy, `client/vite.config.js` must proxy `/api` to `http://localhost:5000`.
- Restart Vite after changing `.env`.

## 4) CORS error
- Set `CLIENT_ORIGIN` in `server/.env` to the frontend URL (default `http://localhost:5173`).
- Restart server after env changes.

## 5) Port already in use
- Change `PORT` in `server/.env` (and update proxy/client API base if needed).
- For Vite port conflict, run `npm run dev -- --port 5174`.

## 6) Validation errors when creating application
- Required: `company`, `role` (min 2 chars).
- `link` must start with `http://` or `https://`.
- `status`/`jobType` must match allowed enum values (see `/api/applications/meta`).

## 7) Smoke test
With server running:
```bash
cd server
node scripts/smoke-test.mjs
```
Expected: `11/11 passed`.
