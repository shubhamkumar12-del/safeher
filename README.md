# SafeHer — Women Safety Web Application
Final-year CSE classroom prototype. **No emergency dispatch, SMS or WhatsApp integration.** In India call 112 for real emergencies. Use synthetic data only.

## Windows setup (PowerShell)
Install Node.js 22 LTS. Extract the ZIP. Open two terminals in the SafeHer folder.

Terminal 1:
```powershell
cd backend
npm install
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
notepad .env
```
Paste the generated secret into JWT_SECRET. Keep STORAGE=demo for local JSON persistence. Set ADMIN_EMAIL to your demo address and ADMIN_PASSWORD to a unique temporary password of at least 8 characters. Save the file.
```powershell
npm run seed
npm test
npm run dev
```
Terminal 2:
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Register a normal user; sign in with the seeded admin separately and change its temporary password before accessing the dashboard. Stop the backend before running seed (demo file is single-process). Remove ADMIN_PASSWORD from .env after seeding. On macOS/Linux use `cp .env.example .env` and your preferred editor.

## Atlas mode
Create an Atlas cluster and a database user with limited database permissions. Allow your current IP in Atlas Network Access. Set STORAGE=mongo and MONGODB_URI to your Atlas connection string including database name safeher. Seed again against that database, then start the backend. Demo data is not migrated automatically. The frontend is identical in both modes.

## Environment
Backend: PORT (5000), STORAGE (demo or mongo), MONGODB_URI (required for mongo), JWT_SECRET (32+ characters), CLIENT_ORIGIN (exact frontend origin), ADMIN_EMAIL and ADMIN_PASSWORD (seed only). Frontend: VITE_API_URL (default http://localhost:5000/api). Never commit .env or demo data.

## API routes
All routes below have /api prefix. Register/login and health are public; others require Authorization: Bearer TOKEN. Admin routes additionally require admin role. Temporary admin password must be changed first.

| Method | Route | Purpose |
|---|---|---|
| GET | /health | Health check |
| POST | /register, /login | Authentication |
| GET | /me | Profile |
| POST | /password | Change password |
| GET, POST | /contacts | List/create contacts |
| PUT, DELETE | /contacts/:id | Update/delete owned contact |
| GET, POST | /sos | List/create location alert |
| PATCH | /sos/:id | Resolve/cancel active alert |
| GET, POST | /incidents | List/create reports |
| GET | /admin/users, /admin/incidents | Admin review |
| PATCH | /admin/incidents/:id | Update report status |

## Classroom test sequence
1. Register, sign out, sign in. Add/edit/delete a contact.
2. Click demo SOS and grant location permission. Verify map, timestamp, status. Resolve or cancel. Deny permission and verify error.
3. Submit an incident with or without location. Sign in as admin, change temporary password, update report status. Sign back in as user and verify status.
4. Run `npm test` in backend for API integration tests using isolated in-memory demo storage. Run `npm run build` in frontend for production build.
5. Browser geolocation needs localhost or HTTPS; map tiles require internet. Use browser developer tools location override for synthetic coordinates during presentation.

## Deployment
Use Atlas for persistent hosted storage. Deploy backend as Node web service (root backend, build npm install, start npm start), configure secrets and CLIENT_ORIGIN to frontend HTTPS origin. Seed admin using a one-off command with temporary credentials. Deploy frontend as static site (root frontend, build npm install && npm run build, publish dist); set VITE_API_URL to HTTPS backend URL plus /api before building. Configure trusted proxy appropriately for hosting before relying on IP rate limits. Do not deploy demo JSON storage on ephemeral or multi-instance hosts.

## Limitations and verification
This is a prototype, not a safety-critical service. JWTs expire after eight hours; logout clears the browser token but does not revoke issued tokens. No live tracking, notifications, offline dispatch, account recovery, or production privacy/retention workflow. Admin can view sensitive reports; use synthetic data. Demo storage is single-process only. Dependencies could not be installed in the creation environment because npm registry DNS was unavailable; API tests, browser UI, Atlas and production build remain unverified. Run the checks above locally before presenting.
