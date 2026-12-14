# CareerTrack

Full-stack MERN job application tracker. Users register, log in, and privately manage their job applications, recruiter contacts and interviews.

## Stack

- **Client:** React 18, Vite, React Router 6, Axios
- **Server:** Node.js, Express 4, Mongoose 8, JWT (httpOnly cookie), bcryptjs, helmet
- **Tests:** Jest + Supertest (API), Vitest + React Testing Library (UI)

## Prerequisites

- Node.js 18+
- MongoDB running locally at `mongodb://127.0.0.1:27017`

## Setup

```bash
# Backend
cd server
npm install
cp .env.example .env        # then set JWT_SECRET to a long random string
npm run dev                 # http://localhost:3001

# Frontend (second terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

In development, Vite proxies `/api` to the backend, so the auth cookie is same-origin. The client has no secrets: `JWT_SECRET` and `MONGO_URI` live only in `server/.env`.

## Scripts

| Package | Command | Purpose |
|---------|---------|---------|
| server | `npm run dev` / `npm start` | Start API (nodemon / node) |
| server | `npm test` | API tests (uses the separate `careertrack_test` database) |
| client | `npm run dev` | Vite dev server |
| client | `npm run build` | Production build |
| client | `npm test` | Component tests |

## API

All routes except auth and health require login. Every query is scoped to the logged-in user, so one user can never read or change another user's records (they get a 404).

| Method | Path | Notes |
|--------|------|-------|
| POST | `/api/auth/register` | `{ name, email, password }`, sets cookie |
| POST | `/api/auth/login` | `{ email, password }`, sets cookie |
| POST | `/api/auth/logout` | clears cookie |
| GET | `/api/auth/me` | current user |
| GET/POST | `/api/applications` | list filters: `status`, `jobType`, `search`, `sort=newest\|oldest\|company\|updated` |
| GET/PUT/DELETE | `/api/applications/:id` | delete also removes the application's interviews |
| GET/POST | `/api/recruiters` | list filter: `search` |
| GET/PUT/DELETE | `/api/recruiters/:id` | |
| GET/POST | `/api/interviews` | list filters: `when=upcoming\|past`, `application` |
| GET/PUT/DELETE | `/api/interviews/:id` | linked application must belong to the user |
| GET | `/api/dashboard` | counts by status, upcoming interviews, recent applications |
| GET | `/api/health` | server and DB status |

Responses use `{ success, data }` or `{ success: false, message }`.

## Project structure

```
server/
  server.js                 entry: loads .env, connects DB, starts listening
  src/app.js                Express app (middleware + routes)
  src/config/db.js          Mongo connection
  src/controllers/          auth, generic user-scoped CRUD factory, resource configs
  src/middleware/           JWT auth, error handler
  src/models/               User, JobApplication, Recruiter, Interview
  src/routes/
  tests/api.test.js
client/
  src/api/client.js         Axios instance (withCredentials)
  src/context/AuthContext   session state
  src/components/           Layout, ProtectedRoute, ResourceForm, UI primitives
  src/pages/                Login, Register, Dashboard, Applications, Recruiters, Interviews
```
