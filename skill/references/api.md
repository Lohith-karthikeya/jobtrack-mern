# JobTrack API Reference

Base URL (local): `http://localhost:5000/api`
Base URL (hosted): `https://<your-render-service>.onrender.com/api`

All `/applications` and `/billing` endpoints require `Authorization: Bearer <token>`, except health, auth, and Stripe webhook routes.

## Health
- `GET /health`
  - 200: `{ "success": true, "message": "JobTrack API is running", "timestamp": "..." }`

## Authentication
- `POST /auth/register`
  - Body: `{ "name": "Your Name", "email": "you@example.com", "password": "Password123!" }`
  - 201: `{ success: true, message: "Account created", data: { user: {...}, token: "..." } }`
- `POST /auth/login`
  - Body: `{ "email": "you@example.com", "password": "Password123!" }`
  - 200: `{ success: true, message: "Logged in", data: { user: {...}, token: "..." } }`
- `GET /auth/me` (auth required)
  - 200: `{ success: true, data: { user: {...} } }`

## Billing (auth required)
- `GET /billing/status`
  - Returns `{ status: 'trial'|'active'|'expired', trialDays: 10, trialEndsAt, daysRemaining, priceCents: 500, priceDisplay: '$5', paymentMode }`.
- `POST /billing/checkout`
  - Creates a Stripe Checkout session for a one-time $5 payment (or a demo URL when `DEMO_PAYMENTS=true` locally).
- `POST /billing/demo-complete`
  - Local-only demo activation; disabled when `NODE_ENV=production`.
- `POST /billing/webhook`
  - Stripe webhook (raw body + `stripe-signature`) for `checkout.session.completed`; activates lifetime access.

New accounts receive a 10-day trial. Application routes return `403 PLAN_REQUIRED` after the trial ends until the license is active.

## Metadata / Stats (auth required)
- `GET /applications/meta`
  - Returns allowed `statuses` and `jobTypes`.
- `GET /applications/stats`
  - Returns `{ total, byStatus, recent, dueSoon }`.

## Applications CRUD (auth required)
- `GET /applications?status=&search=&sort=`
  - `status`: one of `Wishlist|Applied|Interview|Offer|Rejected`
  - `search`: matches company or role (case-insensitive)
  - `sort`: `-createdAt` (default), `createdAt`, `-appliedDate`, `appliedDate`, `-nextFollowUp`, `nextFollowUp`, `company`, `-company`, `status`, `-status`
- `GET /applications/:id`
- `POST /applications`
- `PUT /applications/:id`
- `DELETE /applications/:id`

Records are scoped to the authenticated user (`user: req.user._id`).

## Create/Update payload (JSON)
```json
{
  "company": "Acme Labs",
  "role": "Frontend Developer Intern",
  "location": "Remote",
  "jobType": "Internship",
  "status": "Applied",
  "appliedDate": "2026-04-10",
  "nextFollowUp": "2026-04-17",
  "link": "https://example.com/job",
  "notes": "Referral from alumni"
}
```

### Validation rules (server)
- `company` required, 2-100 chars
- `role` required, 2-100 chars
- `location` optional, max 100 chars
- `jobType` enum: `Full-time|Part-time|Internship|Contract|Remote`
- `status` enum: `Wishlist|Applied|Interview|Offer|Rejected`
- `nextFollowUp` optional date (send `null` or omit)
- `link` optional, must start with `http://` or `https://`
- `notes` optional, max 1000 chars

## Error format
```json
{
  "success": false,
  "message": "Validation failed",
  "details": ["Role is required"]
}
```
Common cases:
- 400 invalid payload / invalid ObjectId
- 401 missing/invalid token
- 404 not found / unknown route
- 409 duplicate email
- 500 server error
