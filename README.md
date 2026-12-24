# LifeLink — Online Blood Donor and Emergency Request Platform

A local-first three-tier React + Express + MySQL application for a student project demonstration.

## Features
- JWT login and registration with roles: admin, donor, requester, blood bank, hospital.
- Dashboard statistics and blood request listing.
- Donor directory with blood-group filtering and opt-in availability/location fields.
- OpenStreetMap-based map for blood banks and camps; browser geolocation is permission-based.
- Blood inventory display and role-protected editing with audit logging.
- Blood request creation and status updates.
- Donation camp listing and role-protected camp creation.
- MySQL database/table initialization that is safe to repeat.

## Important safety and project-demo notes
This is a software prototype, not a medical service. It does not decide donor eligibility, determine blood compatibility, verify blood stock, or provide emergency medical care. Only authorized clinical/blood-bank personnel can perform screening and confirm availability. Do not use real patient data in a classroom demo. Donor location sharing is optional; use test accounts and obtain consent. SMS/push alert delivery is not configured in this local build; emergency requests are stored and displayed in the app.

## Requirements
- Windows 10/11
- Node.js 20 LTS or newer
- MySQL Server 8.0+
- VS Code (recommended)

## Setup
1. Install Node.js and MySQL Server. During MySQL setup, remember the root password.
2. Extract the ZIP and open the `online-blood-donor-platform` folder in VS Code.
3. In PowerShell terminal:
   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```
4. Edit `backend/.env`. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and a long random `JWT_SECRET`. This is the only database credential file.
5. Install backend packages:
   ```powershell
   npm install
   ```
6. Initialize the database and tables:
   ```powershell
   npm run db:init
   ```
   It creates the database, tables, indexes, demo admin and a sample unverified bank. It does not drop existing data.
7. Start backend in this terminal:
   ```powershell
   npm run dev
   ```
   API: http://localhost:5000/api/health
8. Open a SECOND VS Code terminal:
   ```powershell
   cd frontend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```
9. Open the Vite URL printed in terminal, normally http://localhost:5173.

## Demo administrator
- Email: `admin@bloodplatform.local`
- Password: `ChangeMe123!`
Change this password before any non-demo use. The current UI does not yet include an admin password-change screen; for a class demo, use this account only with local test data and do not expose it to the internet.

## Roles and editing
- Donor: may update their availability and opt-in location through the API.
- Requester/hospital: may create requests.
- Blood bank/hospital/admin: may add camps and update request status.
- Blood bank/admin: may update inventory. The API checks bank ownership; an account must be associated with a bank by an administrator before inventory editing.
- Admin: full application administration is a planned extension; do not assume every admin workflow is implemented.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/health`
- `GET /api/donors`, `PUT /api/donors/availability`, `PUT /api/donors/location`
- `GET /api/requests`, `POST /api/requests`, `PATCH /api/requests/:id/status`
- `GET /api/inventory`, `PUT /api/inventory/:id`
- `GET /api/banks`
- `GET /api/camps`, `POST /api/camps`

Protected endpoints require `Authorization: Bearer <token>`.

## Test checklist
- [ ] `/api/health` reports database connected.
- [ ] Register a donor and sign in.
- [ ] Register a requester or hospital and create a request.
- [ ] Blood request appears in request list.
- [ ] Inventory and blood bank pages load.
- [ ] Map loads and location permission can be granted/denied.
- [ ] Blood bank staff can only edit inventory associated with their own bank.
- [ ] Camp creation works for authorized roles.
- [ ] Restart backend and confirm data remains in MySQL.

## Troubleshooting
- **ECONNREFUSED / MySQL connection refused:** Start the MySQL80 service in Windows Services; confirm `DB_HOST` and `DB_PORT`.
- **Access denied:** Verify username/password in `backend/.env`; check MySQL user permissions.
- **Unknown database:** Run `npm run db:init` from `backend`.
- **Port in use:** Change `PORT` in backend `.env`, and update `VITE_API_URL` in frontend `.env`.
- **npm errors:** Use Node 20+, delete `node_modules` and `package-lock.json` only if dependency installation is corrupted, then rerun `npm install`.
- **CORS/API failure:** Keep `CLIENT_ORIGIN=http://localhost:5173`; ensure backend is running.
- **Map tiles not visible:** Map tiles require internet access. Browser location requires localhost or HTTPS and permission.

## Current prototype limitations
- No SMS/email/push emergency alert provider configured.
- Donor discovery is a directory filter, not a medical eligibility or compatibility matcher.
- No production identity verification, hospital verification workflow, rate-limited OTP, consent-management portal, or admin user-management UI.
- Blood-bank account-to-bank association needs a trusted administrator setup step in MySQL before bank-specific inventory edits.
- Automated tests and live MySQL execution are not included in this generated delivery; run the checklist on your Windows machine.
