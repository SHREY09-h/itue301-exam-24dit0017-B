# MediSlot — ITUE301 Set B

Separate React/Vite frontend and Express/Mongoose backend for the CHARUSAT ITUE301 practical. The API uses JWT auth, server-side booking validation, a 60-second doctor cache, and a non-blocking reminder event.

## Requirements
- Node.js 18 or later and npm
- MongoDB running locally or a MongoDB Atlas URI

## Setup and run
1. Copy `.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`. Never commit the real `.env`.
2. Install packages: `npm install` at the root, then `npm install` in `backend` and `frontend` (or use `npm run install:all`).
3. Seed sample doctors: from `backend`, run `npm run seed`.
4. Start the frontend from the repository root with `npm run dev:frontend`. Start both apps with `npm run dev`.
   The frontend is also available from `frontend` using `npm run dev`.
5. Frontend URL: http://localhost:5173. API URL: http://localhost:5000/api/v1. For a different API address, set `VITE_API_URL` in `frontend/.env`.

## Accounts and roles
`POST /api/v1/auth/register` always creates a patient and ignores any submitted role. To create a doctor for local development, register a user first, then update that user's `role` to `doctor` in MongoDB Compass. The doctor panel route is `/doctor`.

## API routes
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/doctors` | Public; 60s cached |
| PATCH | `/api/v1/doctors/:id` | Doctor |
| POST | `/api/v1/appointments` | Patient |
| GET | `/api/v1/appointments/my` | Patient |
| PATCH | `/api/v1/appointments/:id/cancel` | Patient; owner only |
| PATCH | `/api/v1/appointments/:id/status` | Doctor |

Richardson Maturity Model: **Level 2** — resources have distinct URLs and use HTTP verbs/status codes. It does not reach Level 3 because it does not provide hypermedia controls.

## Task 2: bundle evidence
Run `npm run build` in `frontend` before and after adding lazy loading to record the main JS bundle sizes. This implementation already lazy-loads `DoctorPanel`; the pre-lazy value must come from a temporary baseline build with the lazy import replaced by a normal import.
| Build | Main JS bundle size (raw / gzip) | DoctorPanel chunk |
|---|---:|---:|
| Before lazy loading (eager import) | 180.26 kB / 58.24 kB | Included in main bundle |
| After lazy loading | 180.77 kB / 58.59 kB | 0.76 kB / 0.39 kB gzip |

Build note: the DoctorPanel is a small placeholder, so Vite's dynamic-import/preload runtime makes the main bundle slightly larger; the output still confirms a separate chunk that is downloaded on demand. The larger application and its dependencies remain in the initial bundle. Build output screenshots still need to be captured for the report.

Capture DevTools Network with Slow 3G: the DoctorPanel chunk should load only when `/doctor` opens. Store screenshots in `docs/evidence/` before report submission.

## Task 5: cache timing evidence
Use Postman to request `GET /api/v1/doctors` three times with `X-Cache: MISS` and three times with `X-Cache: HIT`. Record Postman timings below; do not infer or fabricate them.
| Run | 1 | 2 | 3 | Average |
|---|---:|---:|---:|---:|
| MISS (ms) | Pending | Pending | Pending | Pending |
| HIT (ms) | Pending | Pending | Pending | Pending |

Interpretation: add one sentence based on the measured averages after collecting them.

## Scaling analysis
With three backend instances, each `node-cache` is local, so a doctor update on one instance leaves stale entries on the others; use shared Redis caching with shared invalidation. Each EventEmitter only reaches listeners in its own process, so use a durable shared queue/broker such as RabbitMQ, Redis Streams, or Kafka with worker consumers. Two concurrent requests on different instances can both pass a read-then-write slot check; enforce a database-level unique constraint for active slots or use a transaction/locking strategy that makes reservation atomic (cancelled bookings need a design that permits reuse). Stateless instances can then serve any request while shared infrastructure owns cache, events, and booking coordination.

## Demonstration checklist
- [ ] Capture patient My Appointments with cards, badges, and both filters.
- [ ] Capture successful booking (`201`) and a duplicate booking (`409`) in Postman.
- [ ] Capture lazy chunk build output and the Slow 3G Network panel.
- [ ] Capture `X-Cache: MISS` followed by `HIT`.
- [ ] Capture request log before `[REMINDER] done`.
- [ ] Capture a saved appointment in MongoDB Compass.
- [ ] Add timings and bundle sizes to the tables above.
- [ ] Create `[RollNo]_SetB_Report.pdf` with the required screenshots; submit it with the public repository link and final commit SHA using the faculty Google Form.
