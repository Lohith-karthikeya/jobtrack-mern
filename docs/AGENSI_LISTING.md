# JobTrack — Agensi listing copy (updated)

Use this copy for the Agensi listing already published at **$5 one-time**.

## Name
JobTrack — Job Application Tracker

## One-line summary
A private MERN jobapplication tracker with a 10-day free trial and a $5 one-time lifetime license.

## Description
JobTrack keeps every job opportunity in one private workspace. Add applications, set follow-up dates, update statuses from Wishlist to Offer, search and filter your pipeline, and see live dashboard stats — all in a clean React dashboard backed by Express, MongoDB, and JWT auth.

Start free for 10 days. After the trial, pay $5 once — no subscription, no renewal, and no card required to start.

## Pricing rationale
- **Price:** $5 one-time payment
- **Trial:** 10 days free, no card required
- **Why this price:** It is a small, focused productivity tool for students and early-career job seekers. A one-time $5 license is easy to justify and matches the Agensi listing.
- **Not a subscription:** The checkout is a one-time Stripe payment; there is no monthly fee.

## Demo markdown
```markdown
# JobTrack — Live Product

JobTrack is a hosted MERN job application tracker. Try it free for 10 days, then pay $5 once for lifetime access.

![JobTrack dashboard](https://raw.githubusercontent.com/Lohith-karthikeya/jobtrack-mern/main/docs/screenshots/02-dashboard-with-data.png)

## What you can do
- Create, edit, and delete job applications
- Track status: Wishlist, Applied, Interview, Offer, Rejected
- Add next follow-up dates and search/filter your pipeline
- See live dashboard stats
- Keep data private with email/password login and JWT sessions

## Pricing
- 10-day free trial
- $5 one-time lifetime payment
- No subscription, no renewal

## Links
- Source: https://github.com/Lohith-karthikeya/jobtrack-mern
- Video: `skill/assets/jobtrack-demo.mp4`
```

## Compatibility note
Built with React 18 (Vite), Node.js 18+, Express 4, MongoDB/Mongoose 8, bcryptjs, jsonwebtoken, and Stripe Checkout. Works in modern desktop and mobile browsers. Self-hosting requires Node.js 18+, a MongoDB database, and Stripe keys for real payments.

## Categories
- Primary: APIs & Backend
- Secondary: Frontend & Web Apps
- Secondary: Productivity

## Tags
`mern`, `react`, `node-js`, `express`, `mongodb`, `rest-api`, `crud`, `productivity`, `job-search`, `jwt-auth`, `stripe`

## Permissions / access
- Public landing page and source repository
- Account registration and login required for private workspaces
- User-scoped application data; one account cannot read another account's records
- Payments processed by Stripe; JobTrack never stores card details

## Known limitations
- Stripe keys and webhook configuration are required to activate real payments on a deployed instance.
- Local demo mode (`DEMO_PAYMENTS=true`) is for development only and is disabled in production.
- No password reset, email verification, or OAuth yet.
- No pagination (fine for personal job-tracking use).
- Free-tier Render services sleep when inactive, so the first hosted request may be slow.

## Assets
- Logo: `skill/assets/jobtrack-logo-512.png`
- Demo video: `skill/assets/jobtrack-demo.mp4`
- Screenshots: `docs/screenshots/`
- Author: Lohith Karthikeya Taligatla
