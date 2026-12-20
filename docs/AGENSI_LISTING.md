# JobTrack — Agensi listing copy

This release is account-based: no plan selection, subscription, trial, or checkout flow.

## Name
JobTrack — Job Application Tracker

## One-line summary
A private MERN job application tracker with logins, status tracking, follow-up dates, and live dashboard stats.

## Description
JobTrack keeps every job opportunity in one private workspace. Add applications, set follow-up dates, update statuses from Wishlist to Offer, search and filter your pipeline, and see live dashboard stats — all in a clean React dashboard backed by Express, MongoDB, and JWT auth.

Create an account and start tracking immediately. There is no plan selection or billing step.

## Demo markdown
```markdown
# JobTrack — Live Product

JobTrack is an account-based MERN job application tracker. Sign in and start tracking.

![JobTrack dashboard](https://raw.githubusercontent.com/Lohith-karthikeya/jobtrack-mern/main/docs/screenshots/02-dashboard-with-data.png)

## What you can do
- Create, edit, and delete job applications
- Track status: Wishlist, Applied, Interview, Offer, Rejected
- Add next follow-up dates and search/filter your pipeline
- See live dashboard stats
- Keep data private with email/password login and JWT sessions

## Access
- Create an account in the demo
- No plan selection, subscription, or checkout

## Links
- Source: https://github.com/Lohith-karthikeya/jobtrack-mern
- Video: `skill/assets/jobtrack-demo.mp4`
```

## Compatibility note
Built with React 18 (Vite), Node.js 18+, Express 4, MongoDB/Mongoose 8, bcryptjs, and jsonwebtoken. Works in modern desktop and mobile browsers. Self-hosting requires Node.js 18+ and a MongoDB database (local or Atlas).

## Categories
- Primary: APIs & Backend
- Secondary: Frontend & Web Apps
- Secondary: Productivity

## Tags
`mern`, `react`, `node-js`, `express`, `mongodb`, `rest-api`, `crud`, `productivity`, `job-search`, `jwt-auth`

## Permissions / access
- Public landing page and source repository
- Account registration and login required for private workspaces
- User-scoped application data; one account cannot read another account's records
- No card details are collected or stored

## Known limitations
- No password reset, email verification, or OAuth yet.
- No pagination (fine for personal job-tracking use).
- Free-tier hosting can sleep when inactive, so the first request may be slow.
- Automated coverage is a smoke script only (no Jest/RTL suite yet).

## Assets
- Logo: `skill/assets/jobtrack-logo-512.png`
- Demo video: `skill/assets/jobtrack-demo.mp4`
- Screenshots: `docs/screenshots/`
- Author: Lohith Karthikeya Taligatla
