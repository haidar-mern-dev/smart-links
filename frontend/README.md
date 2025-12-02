# Smart Links Frontend

Frontend application for the Smart Links Website built with Next.js, Redux Toolkit, and Styled Components.

## Features

- User authentication (Login/Signup)
- Public home page with site cards
- Admin dashboard for managing links

# Smart Links — Frontend

This is the Next.js frontend for the Smart Links project. It provides a public site directory, user authentication (login/signup), and an admin dashboard for managing links and generating AI descriptions.

This README explains how to run the frontend locally and how it communicates with the backend API.

## Quick start (Windows / PowerShell)

1. Open PowerShell and go to the frontend folder:

```powershell
cd g:\myself\smart-links-project\frontend
```

2. Install dependencies:

```powershell
npm install
```

3. Create your environment file (copy the example):

```powershell
Copy-Item .env.local.example .env.local
```

4. Edit `.env.local` and set the backend API URL if needed (default points to port 5000):

```text
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

5. Start the dev server:

```powershell
npm run dev
```

Open http://localhost:3000 in your browser.

## Available scripts

- `npm run dev` — start development server (hot reload)
- `npm run build` — create a production build
- `npm start` — run the production server after build

## How the frontend talks to the backend

All HTTP requests are made through `frontend/services/api.js`. Key details:

- Base URL: read from `process.env.NEXT_PUBLIC_API_URL` (example: `http://localhost:5000/api`).
- Axios instance is configured with `withCredentials: true`, so the frontend sends and expects cookies for auth flows.
- Authentication flow used by this project:
  - `POST /auth/login` — backend sets an HTTP-only cookie (access/refresh cookie) on successful login.
  - Axios responses use an interceptor that attempts to refresh the session on 401/403 by calling `POST /auth/refresh-token` (with credentials). If refresh succeeds, the original request is retried.
  - If refresh fails the client navigates to `/login`.

API groups in `services/api.js`:

- `authAPI` — `signup`, `login`
- `sitesAPI` — `getAll`, `getById`, `create`, `update`, `delete`
- `aiAPI` — `generateDescription`

Notes:

- Because auth uses cookies, the backend must enable CORS with credentials and set `Access-Control-Allow-Credentials: true` and allow your frontend origin.
- If you prefer token-based Authorization headers instead of cookies, you'll need to update `services/api.js` and backend auth logic accordingly.

## Environment variables

- `NEXT_PUBLIC_API_URL` — full backend API base URL (must include `/api` if your backend routes are mounted there). Example: `http://localhost:5000/api`.
- Other backend-specific env vars live in the `backend/` folder (see `backend/README.md`).

## Typical local development workflow

1. Start the backend API (from repository root or `backend` folder):

```powershell
cd g:\myself\smart-links-project\backend
npm install
npm run dev
```

2. Start the frontend (in another terminal):

```powershell
cd g:\myself\smart-links-project\frontend
npm run dev
```

3. Use the app in the browser. Admin functionality requires an admin user or role; you can create one with the signup endpoint or via the backend database.

## Troubleshooting

- API connection errors:
  - Confirm backend is running and reachable at the URL in `NEXT_PUBLIC_API_URL`.
  - Check browser console/network tab for CORS or cookie errors.
  - Ensure backend CORS allows your frontend origin and credentials. Example Express CORS config:

```js
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
```

- Auth refresh/redirect loop:

  - The frontend expects a `/auth/refresh-token` endpoint that accepts credentials (cookies) and rotates tokens. Check backend refresh logic.

- Styled Components SSR issues:
  - Make sure the `registry.js` is wired up in `app/layout.js` (this project includes a registry file).

## Deployment

- Set `NEXT_PUBLIC_API_URL` in your hosting platform to point to the production backend.
- Build and deploy (Vercel is recommended for Next.js):

```powershell
npm run build
npm start
```

or use the Vercel CLI/dashboard to deploy the frontend and set environment variables there.

## Where to look next in the codebase

- `app/` — Next.js App Router pages and layout
- `components/` — UI components (SitesGridClient, admin components, etc.)
- `services/api.js` — API client and interceptors
- `redux/` — slices and store configuration

## Need help?

If something doesn't work, paste the browser console/network error and I can help troubleshoot CORS, cookie, or interceptor issues.

---

## Docker & docker-compose

You can run the frontend as a Docker container or as part of the repository-level `docker-compose` setup.

1. Copy the example env to `.env` in the repository root (do not commit):

```powershell
Copy-Item ..\..\.env.example .env
```

2. Build and start with docker-compose (from repo root):

```powershell
docker-compose up --build
```

3. Or build only the frontend image locally:

```powershell
cd frontend
docker build -t smartlinks-frontend .
docker run -p 3000:3000 --env NEXT_PUBLIC_API_URL=http://host.docker.internal:5000/api smartlinks-frontend
```

Notes:

- When running in Docker compose, the frontend will connect to the backend service exposed by the compose network. The `NEXT_PUBLIC_API_URL` variable should point to the backend API (for local compose it's usually `http://backend:5000/api` or use `http://host.docker.internal:5000/api` when running from a container to reach a host service).
- Make sure the backend is reachable and CORS allows the frontend origin.
