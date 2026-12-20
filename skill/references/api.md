# JobTrack API Reference

Base URL (local): `http://localhost:5000/api`

## Health
- `GET /health`
  - 200: `{ "success": true, "message": "JobTrack API is running", "timestamp": "..." }`

## Metadata / Stats
- `GET /applications/meta`
  - Returns allowed `statuses` and `jobTypes`.
- `GET /applications/stats`
  - Returns `{ total, byStatus, recent }`.

## Applications CRUD
- `GET /applications?status=&search=&sort=`
  - `status`: one of `Wishlist|Applied|Interview|Offer|Rejected`
  - `search`: matches company or role (case-insensitive)
  - `sort`: `-createdAt` (default), `createdAt`, `-appliedDate`, `appliedDate`, `company`, `-company`, `status`, `-status`
- `GET /applications/:id`
- `POST /applications`
- `PUT /applications/:id`
- `DELETE /applications/:id`

## Create/Update payload (JSON)
```json
{
  "company": "Acme Labs",
  "role": "Frontend Developer Intern",
  "location": "Remote",
  "jobType": "Internship",
  "status": "Applied",
  "appliedDate": "2026-04-10",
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
- 404 not found / unknown route
- 500 server error
