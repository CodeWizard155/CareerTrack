# CareerTrack: Job Application Management System

A full-stack MERN web application for job seekers to organize their job search in one private workspace. You can track applications through each hiring stage, keep recruiter contacts, and schedule interviews.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [Technologies Used](#technologies-used)
4. [Application Architecture](#application-architecture)
5. [Project Structure](#project-structure)
6. [Database Models](#database-models)
7. [Authentication and Security](#authentication-and-security)
8. [API Documentation](#api-documentation)
9. [Prerequisites](#prerequisites)
10. [Installation and Setup](#installation-and-setup)
11. [Environment Variables](#environment-variables)
12. [Running the Application](#running-the-application)
13. [Testing and Debugging](#testing-and-debugging)
14. [Screenshots and Demonstration](#screenshots-and-demonstration)
15. [AI-Assisted Development Experience](#ai-assisted-development-experience)
16. [Code0 Development Activities](#code0-development-activities)
17. [Known Limitations](#known-limitations)
18. [Future Enhancements](#future-enhancements)
19. [Conclusion](#conclusion)

---

## Project Overview

An active job search quickly gets hard to manage. A candidate may apply to dozens of companies, each at a different stage, with recruiters to follow up with and interviews to prepare for. This information usually ends up spread across spreadsheets, email threads, and notes, which leads to missed follow-ups and forgotten interviews.

**CareerTrack** puts all of this in one place. Each user gets a private account where they can:

- record every job application and move it through a hiring pipeline (Wishlist → Applied → Assessment → Interview → Offer / Rejected / Withdrawn),
- keep a directory of recruiter contacts,
- schedule interviews linked to specific applications, with meeting links and preparation notes,
- see their progress on a dashboard.

I built the project as a technical assessment for the Software Developer Intern role at Frigga Cloud Labs. It shows a complete MERN stack with authentication, per-user data isolation, validation, and automated tests.

---

## Key Features

### Authentication
- User registration and login with client-side and server-side validation.
- Session stored in an **httpOnly JWT cookie**, valid for 7 days. The session is restored automatically when the page reloads.
- Logout clears the session cookie.
- Protected frontend routes send unauthenticated users to the login page. After login, the user returns to the page they originally requested.

### Dashboard
- Summary cards: total applications, applications in progress (Applied + Assessment + Interview), offers, and recruiters.
- Pipeline view with a count per status. Each status links to the filtered Applications list.
- Next 5 upcoming interviews.
- 5 most recently updated applications.

### Applications Management
- Create, view, edit, and delete job applications.
- Fields: company, job title, job type, status, location, salary, application date, job URL, and personal notes.
- **Search** by company, job title, or location (debounced input).
- **Filter** by status. **Sort** by newest, oldest, company A–Z, or recently updated.
- Filter and sort choices are kept in the URL query string, so a filtered view can be bookmarked or linked.
- Deleting an application also deletes its interviews, after a confirmation prompt.

### Recruiters Management
- Create, view, edit, and delete recruiter contacts: name, email, phone, LinkedIn URL, and notes.
- Search by name or email.
- `mailto:` links for email addresses and external links to LinkedIn profiles.

### Interviews Management
- Schedule, edit, and delete interviews, each linked to one of the user's own applications.
- Fields: date and time, round, type (Phone, Video, On-site, Technical, Behavioral, Other), meeting link, and preparation notes.
- **Upcoming / Past / All** tabs.
- If no applications exist yet, the page prompts the user to create one first.

### User Experience
- Responsive layout. On narrow screens the navigation collapses into a menu and tables become stacked cards.
- Loading spinners, error alerts with clear messages (including "Cannot reach the server"), and messages for empty lists.
- Add and edit forms open in a modal dialog that closes with Escape or a click on the backdrop. Errors are shown next to each field.

---

## Technologies Used

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 | Component-based user interface |
| | Vite 5 | Development server, `/api` proxy, production build |
| | React Router 6 | Client-side routing and protected routes |
| | Axios | HTTP client (`withCredentials` for cookie authentication) |
| | Plain CSS | Responsive styling (no UI framework) |
| **Backend** | Node.js | JavaScript runtime (ES modules) |
| | Express 4 | REST API framework |
| | Mongoose 8 | MongoDB object modeling, schema validation |
| | dotenv | Loads environment variables from `server/.env` |
| | cookie-parser, cors | Cookie handling and cross-origin configuration |
| **Database** | MongoDB | Document database (local instance) |
| **Security** | jsonwebtoken | Signs and verifies JWTs |
| | bcryptjs | Password hashing |
| | helmet | Secure HTTP response headers |
| **Testing** | Jest + Supertest | Backend API integration tests |
| | Vitest + React Testing Library + jsdom | Frontend component tests |
| **Dev tooling** | nodemon | Restarts the backend automatically on file changes |

---

## Application Architecture

CareerTrack uses a client–server architecture with the frontend and backend separated:

1. The **React client** (served by Vite on port 5173) renders the UI and sends requests to `/api/...` with Axios.
2. In development, **Vite forwards** `/api` requests to the **Express server** on port 3001. Browser and API therefore share one origin, and the httpOnly auth cookie works without extra cross-site configuration.
3. **Express** passes each request through its middleware: security headers, CORS, JSON parsing, and cookie parsing. On protected routes, the **JWT authentication middleware** verifies the token and sets `req.user`.
4. **Controllers** validate the input and query **MongoDB** through **Mongoose** models. Every query is limited to the authenticated user's records.
5. Responses return as JSON in a consistent `{ success, data }` / `{ success: false, message }` format. A **centralized error handler** converts errors into the right HTTP status codes.

```mermaid
flowchart LR
    subgraph Browser
        UI[React SPA<br/>React Router + AuthContext]
        AX[Axios client<br/>withCredentials]
        UI --> AX
    end

    subgraph Vite["Vite dev server :5173"]
        PX[/api proxy/]
    end

    subgraph Server["Express API :3001 (Node.js)"]
        MW[helmet · cors · json · cookie-parser]
        AUTH[JWT auth middleware]
        CTRL[Controllers<br/>auth · CRUD factory · dashboard]
        ERR[Central error handler]
        MW --> AUTH --> CTRL
        CTRL -.errors.-> ERR
    end

    subgraph DB["MongoDB :27017"]
        COL[(users · jobapplications<br/>recruiters · interviews)]
    end

    AX -- "HTTP + httpOnly cookie" --> PX --> MW
    CTRL -- Mongoose --> COL
```

### Request flow for a protected route

```mermaid
sequenceDiagram
    participant U as React client
    participant A as Express API
    participant M as JWT middleware
    participant D as MongoDB

    U->>A: POST /api/auth/login {email, password}
    A->>D: find user, bcrypt.compare
    A-->>U: 200 + Set-Cookie: token (httpOnly)
    U->>A: GET /api/applications (cookie sent automatically)
    A->>M: verify JWT
    M-->>A: req.user = { id }
    A->>D: find({ user: req.user.id, ...filters })
    D-->>A: user's applications only
    A-->>U: 200 { success: true, data: [...] }
```

---

## Project Structure

```
CareerTrack/
├── README.md
├── .gitignore
├── .code0/
│   └── tasks/                       # Code0 task record (links to the Code0 development plan)
├── client/                          # React frontend
│   ├── index.html
│   ├── vite.config.js               # Dev server, /api proxy, Vitest config
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── main.jsx                 # App entry: Router + AuthProvider
│       ├── App.jsx                  # Route definitions
│       ├── constants.js             # Status/type enums, date helpers
│       ├── styles.css               # Responsive styles
│       ├── setupTests.js
│       ├── api/client.js            # Axios instance + error message helper
│       ├── context/AuthContext.jsx  # Session state: login, register, logout
│       ├── hooks/
│       │   ├── useFetch.js          # Data loading with loading/error state
│       │   └── useCrudPage.js       # Modal state + delete with confirmation
│       ├── components/
│       │   ├── Layout.jsx           # Top navigation + page container
│       │   ├── ProtectedRoute.jsx   # ProtectedRoute and GuestRoute guards
│       │   ├── ResourceForm.jsx     # Field-driven create/edit form with validation
│       │   └── ui.jsx               # Spinner, Alert, Modal, Field, StatusBadge, EmptyState
│       ├── pages/
│       │   ├── AuthForm.jsx         # Shared login/register form
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Applications.jsx
│       │   ├── Recruiters.jsx
│       │   └── Interviews.jsx
│       └── __tests__/forms.test.jsx
└── server/                          # Express backend
    ├── server.js                    # Entry: load .env → connect DB → listen
    ├── package.json
    ├── .env.example
    ├── src/
    │   ├── app.js                   # Express app: middleware + route mounting
    │   ├── config/db.js             # MongoDB connection
    │   ├── controllers/
    │   │   ├── authController.js    # register, login, logout, me
    │   │   ├── crudFactory.js       # Generic user-scoped list/get/create/update/delete
    │   │   └── resourceControllers.js # Applications, recruiters, interviews, dashboard
    │   ├── middleware/
    │   │   ├── auth.js              # JWT verification
    │   │   └── error.js             # Centralized error handler
    │   ├── models/                  # User, JobApplication, Recruiter, Interview
    │   ├── routes/                  # auth, applications, recruiters, interviews, dashboard, health
    │   └── utils/
    │       ├── asyncHandler.js      # Forwards async errors to Express
    │       └── errorResponse.js     # Error class with HTTP status
    └── tests/api.test.js            # API integration tests
```

---

## Database Models

All models use Mongoose `timestamps`, which add `createdAt` and `updatedAt`.

```mermaid
erDiagram
    USER ||--o{ JOB_APPLICATION : owns
    USER ||--o{ RECRUITER : owns
    USER ||--o{ INTERVIEW : owns
    JOB_APPLICATION ||--o{ INTERVIEW : has

    USER {
        ObjectId _id
        string name
        string email "unique"
        string password "bcrypt hash, hidden"
        string role "user | admin"
    }
    JOB_APPLICATION {
        ObjectId user FK
        string company
        string jobTitle
        string jobType
        string status
        number salary
        date applicationDate
    }
    RECRUITER {
        ObjectId user FK
        string name
        string email
        string phone
        string linkedIn
    }
    INTERVIEW {
        ObjectId user FK
        ObjectId application FK
        date dateTime
        string round
        string type
    }
```

### User
| Field | Type | Rules |
|-------|------|-------|
| `name` | String | Required, trimmed |
| `email` | String | Required, unique, lowercase, email format |
| `password` | String | Required, min. 6 characters, bcrypt-hashed before saving, excluded from queries by default (`select: false`) |
| `role` | String | `user` or `admin`, default `user` |

### JobApplication
| Field | Type | Rules |
|-------|------|-------|
| `user` | ObjectId → User | Required (owner) |
| `company`, `jobTitle` | String | Required |
| `jobType` | String | Required: `Full-time`, `Part-time`, `Contract`, `Internship`, `Other` |
| `status` | String | `Wishlist` (default), `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`, `Withdrawn` |
| `location`, `jobUrl`, `personalNotes` | String | Optional |
| `salary` | Number | Optional, ≥ 0 |
| `applicationDate` | Date | Defaults to the creation date |

Index: `{ user, status }`.

### Recruiter
| Field | Type | Rules |
|-------|------|-------|
| `user` | ObjectId → User | Required (owner) |
| `name` | String | Required |
| `email`, `phone`, `linkedIn`, `notes` | String | Optional (email, phone format, and URL validated by the API) |

Index: `{ user }`.

### Interview
| Field | Type | Rules |
|-------|------|-------|
| `user` | ObjectId → User | Required (owner) |
| `application` | ObjectId → JobApplication | Required; must belong to the same user |
| `dateTime` | Date | Required |
| `round` | String | Required |
| `type` | String | Required: `Phone`, `Video`, `On-site`, `Technical`, `Behavioral`, `Other` |
| `meetingLink`, `preparationNotes` | String | Optional |

Index: `{ user, dateTime }`.

**Relationships:** a User owns many Applications, Recruiters, and Interviews. An Application has many Interviews, which are deleted along with it. Recruiters are standalone contacts and are not linked to applications.

---

## Authentication and Security

| Measure | Implementation |
|---------|---------------|
| **Password hashing** | A `pre('save')` hook in the `User` model hashes passwords with **bcryptjs** (10 salt rounds). Passwords are compared with `bcrypt.compare` and never returned in API responses. |
| **JWT in httpOnly cookie** | On register or login the server signs a JWT (`{ id }`, 7-day expiry) and sets it as a `token` cookie with `httpOnly`, `sameSite: 'lax'`, and `secure` in production. Client JavaScript cannot read it, which protects the token from XSS theft. |
| **Protected API routes** | The `auth.js` middleware verifies the JWT from the cookie, or from an `Authorization: Bearer` header, and rejects missing or invalid tokens with `401`. |
| **Protected UI routes** | `ProtectedRoute` and `GuestRoute` guard the pages. An `AuthContext` interceptor clears the session when the API returns `401`. |
| **User-specific data access** | Every read, update, and delete query includes `{ user: req.user.id }`. The owner is taken from the token, never from the request body. Another user's record returns `404`, so its existence is not revealed. Interviews can only link to the user's own applications. *Covered by automated tests.* |
| **Input validation** | Server-side: required fields, email, URL, phone, number, and date formats, maximum lengths, field whitelisting, plus Mongoose schema and enum validation. Client-side: form validation before submission. |
| **Safe errors** | The centralized error handler returns consistent JSON. Stack traces appear only in `development`, and `500` messages are generic in `production`. |
| **Other** | `helmet` security headers. CORS restricted to `CLIENT_URL` with credentials. JSON body limit of 100 KB. Search input is regex-escaped. Secrets exist only in `server/.env`, which git ignores. |

---

## API Documentation

Base URL: `http://localhost:3001/api` (through the dev proxy: `http://localhost:5173/api`).
All endpoints except **auth** (register, login, logout) and **health** require authentication.
Responses: `{ "success": true, "data": ... }` or `{ "success": false, "message": "..." }`.

### Auth
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | `{ name, email, password }` | Create an account and set the auth cookie. `409` if the email exists. |
| POST | `/auth/login` | `{ email, password }` | Log in and set the auth cookie. `401` on invalid credentials. |
| POST | `/auth/logout` | – | Clear the auth cookie |
| GET | `/auth/me` | – | Current user `{ id, name, email }` (requires auth) |

### Applications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/applications` | List. Query: `status`, `jobType`, `search`, `sort` = `newest` \| `oldest` \| `company` \| `updated` |
| POST | `/applications` | Create (`company`, `jobTitle`, `jobType` required) |
| GET | `/applications/:id` | Get one |
| PUT | `/applications/:id` | Update (partial) |
| DELETE | `/applications/:id` | Delete the application and its interviews |

### Recruiters
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/recruiters` | List (sorted by name). Query: `search` |
| POST | `/recruiters` | Create (`name` required) |
| GET | `/recruiters/:id` | Get one |
| PUT | `/recruiters/:id` | Update (partial) |
| DELETE | `/recruiters/:id` | Delete |

### Interviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/interviews` | List with the linked application's company, title, and status. Query: `when` = `upcoming` \| `past`, `application` |
| POST | `/interviews` | Create (`application`, `dateTime`, `round`, `type` required) |
| GET | `/interviews/:id` | Get one |
| PUT | `/interviews/:id` | Update (partial) |
| DELETE | `/interviews/:id` | Delete |

### Dashboard and Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | `totalApplications`, `statusCounts`, `totalRecruiters`, `upcomingInterviews` (5), `recentApplications` (5) |
| GET | `/health` | Server status and MongoDB connection state (no auth) |

**Common status codes:** `200` OK · `201` Created · `400` Validation error / malformed JSON · `401` Not authenticated · `404` Not found (or not owned by the user) · `409` Duplicate email · `500` Server error.

---

## Prerequisites

| Requirement | Version / Notes |
|-------------|-----------------|
| **Node.js** | 18 or later (developed with Node.js 24), with npm |
| **MongoDB Server** | Community Server running locally at `mongodb://127.0.0.1:27017` |
| **MongoDB Compass** | *Optional*: a GUI for viewing the data |
| **Git** | For cloning the repository |

---

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/CodeWizard155/CareerTrack.git
cd CareerTrack
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment variables

Create `server/.env` from the example file:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Then open `server/.env` and set `JWT_SECRET` to a long random string. To generate one:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 4. Install frontend dependencies

```bash
cd ../client
npm install
```

The frontend needs no `.env` file in development, because Vite forwards `/api` to the backend.

---

## Environment Variables

### Server: `server/.env`

| Variable | Required | Example (placeholder) | Description |
|----------|----------|----------------------|-------------|
| `MONGO_URI` | Yes | `mongodb://127.0.0.1:27017/careertrack` | MongoDB connection string. The server exits with a clear message if it is missing. |
| `JWT_SECRET` | Yes | `replace-with-a-long-random-string` | Secret for signing JWTs. The server refuses to start without it. |
| `PORT` | No | `3001` | API port (default `3001`) |
| `NODE_ENV` | No | `development` | `development` shows stack traces for 500 errors. `production` enables `secure` cookies and generic error messages. |
| `CLIENT_URL` | No | `http://localhost:5173` | Allowed CORS origin (default `http://localhost:5173`) |

### Client: `client/.env` (optional)

| Variable | Required | Example | Description |
|----------|----------|---------|-------------|
| `VITE_API_URL` | No | `/api` | API base URL (default `/api`). Only needed if the API is served from another location. |

> **Security note:** Never put secrets in the client. Vite exposes `VITE_*` variables to the browser. `JWT_SECRET` and `MONGO_URI` belong only in `server/.env`, which `.gitignore` excludes from version control.

---

## Running the Application

> **MongoDB Server must be running** before you start the backend: the Windows "MongoDB" service, or `mongod` on macOS/Linux. **MongoDB Compass is optional.** It is only a viewer and is not required to run the app. The `careertrack` database is created automatically on the first write.

### Option A: Two separate terminals

**Terminal 1: backend**
```bash
cd server
npm run dev
```

**Terminal 2: frontend**
```bash
cd client
npm run dev
```

### Option B: One terminal

```powershell
cd "D:\project new"
npx -y concurrently -k "npm run dev --prefix server" "npm run dev --prefix client"
```

(Replace the path with your own clone location.) `concurrently` runs both dev servers. `-k` stops both if one exits.

### Access

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001 |
| Health check | http://localhost:3001/api/health |

When the backend starts successfully, it logs:

```
MongoDB connected: 127.0.0.1:27017/careertrack
CareerTrack API listening on http://localhost:3001
```

### Production build (frontend)

```bash
cd client
npm run build      # outputs to client/dist
npm run preview    # serves the built bundle locally
```

---

## Testing and Debugging

### Commands

```bash
# Backend API tests (requires local MongoDB running)
cd server
npm test

# Frontend component tests
cd client
npm test

# Production build check
cd client
npm run build
```

The backend tests connect to a **separate `careertrack_test` database**, which they drop before and after the run, so development data is never affected. To use a different test database, set `MONGO_URI_TEST`.

### Test coverage

**Backend: `server/tests/api.test.js` (Jest + Supertest, 12 tests)**
- Registration rejects duplicate emails (`409`), short passwords, and invalid emails (`400`).
- Login sets an `HttpOnly` cookie and never returns the password. A wrong password returns `401`.
- Protected routes return `401` without a token. `/auth/me` returns the current user.
- Application create, list with status/search filters, enum validation on update, and update.
- **Data isolation:** a second user cannot list, read, update, or delete another user's application, and cannot attach an interview to it.
- Interview creation with the populated application, the `upcoming` filter, dashboard counts, and cascade delete with the parent application.
- Recruiter CRUD with email validation and isolation between users.
- An invalid ObjectId returns `404`.

**Frontend: `client/src/__tests__/forms.test.jsx` (Vitest + React Testing Library, 3 tests)**
- The register form shows validation errors and makes no API call.
- The login form shows the server's error message.
- The generic `ResourceForm` validates required and email fields and submits only filled-in fields.

### Results

Verified again on 17 December 2026, during the preparation of this README:

| Check | Result |
|-------|--------|
| Backend tests | ✅ 12 / 12 passed |
| Frontend tests | ✅ 3 / 3 passed |
| Production build (`vite build`) | ✅ Successful |

### Bugs found and fixed during development

| Bug | How it was found | Fix |
|-----|------------------|-----|
| Server could not start: wrong import paths and imports of route files that did not exist | Running `npm run dev` (`ERR_MODULE_NOT_FOUND`) | Moved the app into `src/app.js`, corrected the paths, and added the missing routes |
| Server never connected to MongoDB or started listening | Code review: `connectDB()` and `app.listen()` were never called | New `server.js` entry point: load `.env` → connect DB → listen |
| `dotenv` declared in `package.json` but not installed | Module-not-found error at startup | Installed the declared dependency |
| `JWT_SECRET` could be read before `.env` was loaded (ES module import order) | Code review of `auth.js` | `.env` is now loaded first, and the secret is read when each request is handled |
| Validation errors were returned as an array instead of a string | Testing API responses | Messages are joined into one string |
| Passwords were trimmed and the hash could be returned by queries | Reviewing the `User` model | Removed `trim` and added `select: false` |
| Client `.env.example` contained server secrets, and client/server ports did not match | Configuration review | Separated the client and server environment examples and aligned the ports |
| Form error text was inside `<label>`, which polluted each field's accessible name | Failing Vitest component test | Moved the error message outside the label |

### Debugging tips

| Symptom | Likely cause and fix |
|---------|---------------------|
| `MongoDB connection error` on startup | MongoDB Server is not running. Start the MongoDB service or `mongod`. |
| `JWT_SECRET is not set` | `server/.env` is missing or incomplete. See [Environment Variables](#environment-variables). |
| UI shows "Cannot reach the server" | The backend is not running on port 3001. |
| `GET /api/health` returns `dbState` other than `1` | The database is disconnected (`1` = connected). |
| Port already in use | Stop the other process, or change `PORT` and update the proxy target in `client/vite.config.js`. |

---

## Screenshots and Demonstration

> Screenshots will be added here.

### Demo video
<!-- Add demonstration video link here (e.g. YouTube / Google Drive / Loom) -->

### Login page
<!-- Add Login screenshot here -->

### Registration page
<!-- Add Registration screenshot here -->

### Dashboard
<!-- Add Dashboard screenshot here -->

### Applications management
<!-- Add Applications management screenshot here -->

### Recruiters management
<!-- Add Recruiters management screenshot here -->

### Interviews management
<!-- Add Interviews management screenshot here -->

---

## AI-Assisted Development Experience

I used two AI development tools on this project, at different stages. I directed the work, reviewed what each tool produced, and verified the results.

| Tool | Stage | Role |
|------|-------|------|
| **Code0 (Code-Zero, Frigga Cloud)** | Planning and early implementation | Analyzed the empty repository and wrote a phased development plan covering architecture, schemas, the REST API, the auth flow, testing, and security risks. After I approved the plan, it carried out the first three phases, recorded as three Git commits co-authored by Code-Zero. |
| **Claude Code (Anthropic)** | Assessment, completion, and documentation | Reviewed the Code0 output and found the blocking issues: wrong import paths, missing route files, no database connection call, and an uninstalled `dotenv`. It then implemented authentication, the CRUD API, the React frontend, and the automated tests, and helped write this README. That work is in commit `bcade09` ("Complete CareerTrack MERN application"). |

**What I learned:**
- Code generated by AI has to be run and checked, not just read. The Code0 scaffold looked complete, but the server could not start until import paths and startup logic were fixed.
- Working in small, verified stages made problems easy to find: first the backend, checked with `curl`; then the frontend, then the integration through the proxy, then the tests.
- Automated tests caught a real defect. A form test showed that validation messages were inside the `<label>` elements and polluted each field's accessible name, so the component was fixed.
- I kept control of the important decisions myself: httpOnly cookies instead of localStorage, per-user query scoping, a separate test database, and no unnecessary dependencies.

---

## Code0 Development Activities

The repository contains this evidence of Code0 work: the task record at `.code0/tasks/6b1f984064032c355053bb62.md`, the approved Code0 plan `careertrack-development-plan.md`, and three commits with the trailer `Co-authored-by: Code-Zero <codezero@frigga.cloud>` (work ID `6b1f984064032c355053bb62`).

| Development activity | How Code0 assisted | What I independently verified | Final outcome |
|---------------------|--------------------|-------------------------------|---------------|
| **Planning the architecture** | Analyzed the repository and produced a phased plan: client/server separation, MongoDB schemas and relationships, REST endpoints, JWT httpOnly-cookie auth flow, testing strategy, and security risks. | Reviewed and approved the plan before any code was written. Checked that the status values and models matched the assessment requirements. | The plan became the roadmap. Its schema design and API endpoint list were kept in the final application. |
| **Scaffolding client and server** (`baae742`) | Created the `client/` and `server/` folders, `package.json` files with dev/build/test scripts and dependencies, `.env.example` files, `.gitignore` files, and the first README. | Reviewed the dependency choices and scripts. Later found that the client `.env.example` contained server-only variables and that the client and server ports did not match. | The package structure and scripts were kept. The environment examples were corrected afterwards. |
| **Express app, DB config, middleware** (`db7b945`) | Wrote the Express app with helmet, CORS, and cookie-parser, the MongoDB connection module, the JWT authentication middleware, and the centralized error handler. | Ran the server and found it could not start: wrong import paths, imports of route files that did not exist, and no `connectDB()` or `listen()` call. Also found that the JWT secret was read before `.env` was loaded. | The middleware and error handler were kept. Startup was then restructured (with Claude Code) into `server.js` + `src/app.js`. |
| **Mongoose models** (`a5f78fb`) | Created the `User`, `JobApplication`, `Recruiter`, and `Interview` schemas with enums, owner references, indexes, timestamps, and bcrypt password hashing. | Checked the fields and relationships against the requirements. Hid the password from queries (`select: false`) and stopped passwords from being trimmed. Confirmed the models worked through the API tests. | Reused in the final application with only those two small changes to `User`. |

> **Note on attribution:** Code0's recorded work covers the plan and the first three phases above. The other planned phases (auth, CRUD, frontend, integration, tests, polish) were completed with **Claude Code**, so they are not listed as Code0 activities.

---

## Known Limitations

- **No pagination.** List endpoints return all of a user's records, which is fine for personal use but not for very large datasets.
- **Recruiters are not linked to applications.** The `Recruiter` model has no reference to `JobApplication`, so a recruiter cannot be attached to a specific job.
- **No rate limiting** on login and registration.
- **No password reset or email verification.**
- **Stateless JWT logout.** Logout clears the cookie, but a token copied before logout stays valid until it expires (7 days), because there is no server-side token blocklist.
- **The `role` field is unused.** `User.role` (`user` / `admin`) exists in the schema, but there are no admin features or role-based permissions.
- **The development setup depends on the Vite proxy.** No production deployment configuration is included. Serving the frontend and API from different domains would need `VITE_API_URL`, `CLIENT_URL`, and possibly different cookie `sameSite` settings.
- **Limited frontend test coverage.** The component tests cover the authentication and generic forms, but not every page.

---

## Future Enhancements

*Planned or possible improvements, not yet implemented:*

- Pagination and server-side page sizes for the list views.
- Linking recruiters to applications, and showing related contacts on each application.
- Rate limiting on the authentication endpoints, plus password reset by email.
- Kanban board view for the application pipeline, with drag-and-drop status changes.
- Interview reminders (email or browser notifications) and calendar (`.ics`) export.
- Analytics: response rates, time spent in each stage, and applications over time.
- CSV import and export of applications.
- File attachments (résumé or cover letter for each application).
- Production deployment (e.g. Docker, MongoDB Atlas, CI with GitHub Actions).
- Wider frontend tests and end-to-end tests (e.g. Playwright).

---

## Conclusion

CareerTrack is a working full-stack MERN application. It covers the full flow of a real product: secure registration and login with httpOnly JWT cookies and bcrypt hashing, a REST API where every query is limited to the logged-in user, validation on both client and server, and a responsive React interface with loading and error states. Automated backend and frontend tests check the main behavior, including data isolation between users.

The project also documents an honest, verified way of working with AI development tools. Code0 produced the plan and the foundation, Claude Code helped complete and test the application, and I reviewed, directed, and verified the work at each stage.
