# Local Setup and Execution Guide (Windows 10/11)

## Step 1 — Install Node.js
Download Node.js 20 LTS or newer from https://nodejs.org/. Run the Windows installer and keep the npm option enabled.
Verify in PowerShell:
```powershell
node -v
npm -v
```
Both commands should print version numbers. If not, close and reopen PowerShell.

## Step 2 — Install MySQL
Install MySQL Server 8.0+ using the official MySQL Installer for Windows. Choose the server component and remember the password you set for the `root` account. MySQL Workbench is optional.

## Step 3 — Verify MySQL
Open PowerShell:
```powershell
mysql --version
```
If the command is not found, use MySQL Command Line Client or add MySQL's `bin` folder to PATH. Check the Windows Services app and confirm the MySQL80 service is running.

## Step 4 — Extract ZIP
Right-click the downloaded ZIP and choose **Extract All**. Extract to a folder you can find, such as `C:\Projects`.

## Step 5 — Open VS Code
Open VS Code → File → Open Folder → select `online-blood-donor-platform`.

## Step 6 — Configure database credentials
Open a VS Code terminal (Terminal → New Terminal), then:
```powershell
cd backend
Copy-Item .env.example .env
```
Open `backend/.env` and edit only these values:
- `DB_HOST`: normally `localhost`
- `DB_PORT`: normally `3306`
- `DB_USER`: normally `root`
- `DB_PASSWORD`: the password chosen during MySQL setup
- `DB_NAME`: `blood_donor_platform` or another simple database name
Also set a long random `JWT_SECRET` (at least 32 characters). Never commit `.env`.

## Step 7 — Install backend dependencies
In the same terminal, current directory must be `backend`:
```powershell
npm install
```
Expected: npm installs packages and returns to the prompt. If it fails, check Node/npm versions and internet connection.

## Step 8 — Initialize MySQL
Still inside `backend`:
```powershell
npm run db:init
```
Expected: `Database "blood_donor_platform" and tables are ready.` This creates database, tables, keys, indexes and demo records. It is designed to be rerun safely; it does not drop tables or clear records. If access is denied, recheck `.env`.

## Step 9 — Install frontend dependencies
Open a second VS Code terminal. From project root:
```powershell
cd frontend
Copy-Item .env.example .env
npm install
```
Expected: dependencies install successfully. Frontend `.env` contains only the API URL, never database credentials or JWT secret.

## Step 10 — Start backend
In the first terminal, inside `backend`:
```powershell
npm run dev
```
Expected: `Blood platform API running at http://localhost:5000`. Keep this terminal open.

## Step 11 — Start frontend
In the second terminal, inside `frontend`:
```powershell
npm run dev
```
Expected: Vite prints a local URL, usually `http://localhost:5173`. Keep this terminal open.

## Step 12 — Open application
Open `http://localhost:5173` in Chrome or Edge. Sign in with the demo admin or register test users with donor/requester/hospital/blood-bank roles.

## API checks (optional Postman)
- GET `http://localhost:5000/api/health`
- POST `http://localhost:5000/api/auth/register` with JSON `{ "name":"Test Donor", "email":"donor@example.com", "password":"TestPass123", "role":"donor", "blood_group":"O+" }`
- POST `http://localhost:5000/api/auth/login` with email/password. Copy returned token.
- For protected endpoints add header `Authorization: Bearer YOUR_TOKEN`.

## Troubleshooting
- MySQL refused: start MySQL80 service and confirm port 3306.
- Access denied: verify credentials and MySQL user grants.
- Port already used: change backend `PORT`; update frontend `VITE_API_URL` to match.
- CORS: align backend `CLIENT_ORIGIN` with Vite origin.
- API unreachable: start backend before using frontend.
- Missing env: ensure `.env` is in the relevant folder and restart the process.
- Map missing: map tiles require internet; browser geolocation works on localhost/HTTPS with permission.
- Frontend build error: from `frontend`, run `npm install`, then `npm run build`.

## Testing checklist
[ ] Frontend opens; [ ] backend health is OK; [ ] MySQL connected; [ ] database/tables created; [ ] registration/login work; [ ] role restrictions enforced; [ ] request creation/status works; [ ] inventory listing/edit authorization works; [ ] camp listing/creation works; [ ] map renders; [ ] records persist after backend restart.

## Scope and safety
This project is a student demonstration, not a live emergency or medical service. It does not determine eligibility, compatibility or clinical suitability. A licensed blood bank/hospital must verify requests, donor screening and inventory. Emergency response must not rely on this app alone.
