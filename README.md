# Mo Moin — portfolio

A responsive software engineering portfolio with a React/Vite frontend and Express API. The contact service validates submissions, saves them in MongoDB (or a local JSON Lines file), and optionally emails notifications.

## Local development
Use Node.js 22.12+ (Node 24 works).

```sh
cd backend
npm ci
cp .env.example .env
npm start
```

In a separate terminal:
```sh
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. Vite proxies /api to port 5000. Without MongoDB, messages are stored in backend/data/messages.jsonl (ignored by Git). Inspect health at http://localhost:5000/api/health. Run backend tests with npm test; build frontend with npm run build.

## Production deployment (Render + Vercel)
1. Create a Render Node web service from this repository, root directory `backend`, build command `npm ci`, start command `npm start`, health check path `/api/health`. Choose Node 22.12+ or 24.
2. Set `NODE_ENV=production`, `MONGO_URI` to a MongoDB database connection with a restricted database user, and `FRONTEND_URL` to the exact Vercel origin (comma-separated for multiple trusted origins). Alternatively set `DATA_DIR` to a mounted persistent Render disk, not an ephemeral directory. On a managed reverse proxy with exactly one trusted hop, set `TRUST_PROXY=1` for per-client rate limits.
3. Optionally set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `CONTACT_TO` for notification emails. Saved records remain available even if SMTP fails; hosting providers may restrict SMTP, so verify delivery independently. MongoDB is recommended for durable storage on free/ephemeral hosting.
4. In Vercel, set project root `frontend`, framework Vite, build command `npm run build`, output directory `build`, Node 22.12+ or 24. Set `VITE_API_BASE_URL` to the actual HTTPS Render service origin (no /api suffix). Redeploy after setting it.
5. Verify Render health returns 200, then submit a test message on Vercel and confirm the database contains it. The contact form deliberately reports a configuration error if its deployed API URL is absent.

No credentials belong in source control. Contact records are not publicly readable and should be retained only as needed. View saved records through the MongoDB database console (portfolio messages collection), or read the private JSON Lines file on a persistent disk. Rate limits are per-process, so multi-instance deployments should use a shared limiter or platform-level protection.

## API
- GET /api/health — readiness
- POST /api/contact — JSON `{name,email,subject,message}` (201 after persistence; 400 invalid, 403 origin, 429 rate limit, 503 unavailable)
- POST /api/projects/contact — legacy submission alias (subject defaults to Portfolio inquiry)

Public content lives in frontend/src/profile.js. The downloadable public résumé is frontend/public/assets/resume.pdf, with its printable HTML source at frontend/public/resume.html. Update the profile and résumé together when experience changes.
