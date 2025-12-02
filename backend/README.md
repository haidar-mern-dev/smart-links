# Smart Links Backend

Backend API for the Smart Links Website built with Node.js, Express, and PostgreSQL.

## Features

- User authentication with JWT
- Role-based access control (Admin/User)
- CRUD operations for website links
- AI-powered description generation using Google Gemini
- Search and filter functionality
- Secure password hashing with bcrypt

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Google Gemini API Key

## Installation

1. **Install dependencies:**

```bash
npm install
```

2. **Set up PostgreSQL database:**
   - Create a new database named `smart_links`
   - Run the schema file to create tables:

```bash
psql -U postgres -d smart_links -f database/schema.sql
```

3. **Configure environment variables:**
   - Copy `.env.example` to `.env`
   - Update the values:

```bash
cp .env.example .env
```

Edit `.env` file:

- `DB_PASSWORD`: Your PostgreSQL password
- `JWT_SECRET`: Generate a secure random string
- `GEMINI_API_KEY`: Your Google Gemini API key (get it from https://makersuite.google.com/app/apikey)

## Running the Server

**Development mode (with auto-restart):**

````bash
npm run dev
# Smart Links — Backend

Backend API for the Smart Links project built with Node.js, Express and PostgreSQL. This document explains how to run the backend locally, how to configure secret keys and other environment variables, and includes helpful troubleshooting tips.

---

## Quick start (Windows / PowerShell)

1. Open PowerShell and go to the backend folder:

```powershell
cd ...\smart-links-project\backend
````

2. Install dependencies:

```powershell
npm install
```

3. Create the `.env` file from the example:

```powershell
Copy-Item .env.example .env
```

4. Edit `.env` and set your secrets (see below for recommended values).

5. Create the database and run the schema SQL (example uses psql):

```powershell
# create database (adjust user if needed)
psql -U postgres -c "CREATE DATABASE smart_links;"
# run the schema file
psql -U postgres -d smart_links -f database/schema.sql
```

6. Start the server in development mode (auto-restart with nodemon):

```powershell
npm run dev
```

The server will listen on the port configured in `.env` (default `5000`). Open http://localhost:5000 or the frontend defined API URL.

---

## Environment / Secret configuration

Create a `.env` file in the `backend/` folder (do not commit it). Example variables used by this project:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_db_password_here
DB_NAME=smart_links

JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d

GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_MODEL=gpt-4o-mini
```

Recommendations for secrets:

- JWT_SECRET: generate a long, random string. On Windows (PowerShell) you can generate one with OpenSSL (if installed) or Node:

```powershell
# with OpenSSL (if available):
openssl rand -hex 32

# or using Node (works without other tools):
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

- GEMINI_API_KEY: get this from your Google Cloud / Maker Suite API key management page. Keep it secret and never commit to Git.

Security best practices:

- Never check `.env` into source control. Add it to `.gitignore`.
- Use different secrets for dev/staging/production.
- For production, store secrets in your hosting provider's environment configuration (e.g., Azure Key Vault, AWS Secrets Manager, Vercel Environment Variables).

---

## Running & scripts

- `npm run dev` — development server with automatic restarts (nodemon)
- `npm start` — start the server (production)

Adjust the `PORT` variable in `.env` if you need a different listening port.

## How auth works (brief)

- The backend issues JWT tokens and/or cookies depending on current implementation. The frontend `services/api.js` expects cookie-based auth and uses `withCredentials: true` so that cookies are sent automatically.
- There is an endpoint `POST /auth/refresh-token` that the frontend calls to rotate or refresh session cookies when a 401/403 occurs; ensure this route exists and returns success on valid refresh.

## Example API endpoints

- `POST /api/auth/signup` — register new user
- `POST /api/auth/login` — login (returns cookie or token)
- `POST /api/auth/refresh-token` — rotate/refresh session cookie (used by frontend interceptor)
- `GET /api/sites` — list sites
- `POST /api/sites` — create site (admin)
- `POST /api/ai/generate-description` — generate description via Gemini (admin)

## Creating a test admin user

You can create an admin via the signup endpoint or directly in the database. Example HTTP request (use curl, Postman, or similar):

```http
POST http://localhost:5000/api/auth/signup
Content-Type: application/json

{
   "username": "admin",
   "email": "admin@example.com",
   "password": "admin123",
   "role": "admin"
}
```

Note: in production use a strong password and remove test accounts.

---

## Troubleshooting

- Database connection errors:

  - Ensure PostgreSQL is running and reachable at the `DB_HOST`/`DB_PORT` you configured.
  - Confirm credentials (DB_USER/DB_PASSWORD) and that the `DB_NAME` database exists.
  - Try connecting manually from PowerShell: `psql -U <user> -h <host> -p <port> -d <db>`.

- Port-in-use errors:

  - Another process might be using the port. Change `PORT` in `.env` or free the port.

- Gemini API errors:

  - Ensure `GEMINI_API_KEY` is valid and has required permissions.
  - Check quota and model name; review the backend logs for error messages.

- JWT/auth issues:
  - Ensure `JWT_SECRET` is set and consistent across instances.
  - If using cookies, verify CORS and `withCredentials` behavior between frontend and backend.

---

## Deployment checklist

1. Move secrets to environment variables in your hosting provider (do not use `.env` in repo).
2. Use a managed PostgreSQL service in production.
3. Enable HTTPS and strong CORS policy (only allow the frontend origin).
4. Monitor logs and set up alerts for errors and quota issues.

---

If you want, I can also:

- Add a `.env.example` file to the `backend/` folder with the variable names above (without values).
- Add a small PowerShell script to run database setup (`database/run-schema.ps1` already exists in the repo — I can wire a recommended command into README).

If you'd like me to add the `.env.example` or wire the `run-schema.ps1` example command into the README, tell me and I'll apply that change.

---

## Docker & docker-compose (local)

You can run the full stack (Postgres + backend + frontend) with Docker and `docker-compose`.

1. Copy the example env file at the repo root to `.env` (do not commit this file):

```powershell
Copy-Item .env.example .env
```

2. Build and start everything:

```powershell
# from the repository root
docker-compose up --build
```

This will:

- Start a Postgres container (data persisted to a Docker volume `db-data`).
- Build and run the backend image (listening on the port defined by `BACKEND_PORT`, default 5000).
- Build and run the frontend image (listening on `FRONTEND_PORT`, default 3000).

3. Stop and remove containers:

```powershell
docker-compose down
```

Notes:

- The backend reads DB connection values from `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`. In the compose setup `DB_HOST` should be `db` so the backend can reach the Postgres service.
- Keep your real secrets out of the repo; use the `.env` file or your host's secret management in production.
- If you prefer building images separately, you can build each service in its folder with `docker build -t smartlinks-backend ./backend` and similar for frontend.
