# CareerTrack: Job Application Management System

A full-stack **MERN** web application that helps job seekers manage their job search in one place: applications, recruiter contacts, and interviews.

Built for the **Frigga Cloud Software Developer Intern** technical assessment.

---

## Contents
- [Problem and Solution](#problem-and-solution)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Architecture](#architecture)
- [Setup and Installation](#setup-and-installation)
- [Running the Application](#running-the-application)
- [Screenshots and Demo](#screenshots-and-demo)
- [Testing and Debugging](#testing-and-debugging)
- [AI Development Experience (Code0)](#ai-development-experience-code0)
- [Known Limitations](#known-limitations)

---

## Problem and Solution

**Problem:** During a job search, candidates apply to many companies at once. Application status, recruiter details, and interview dates end up spread across spreadsheets, emails, and notes, which leads to missed follow-ups and forgotten interviews.

**Solution:** CareerTrack gives each user a secure, private account to track every application through the hiring pipeline, store recruiter contacts, schedule interviews, and see progress on a dashboard.

**User workflow:** Register / Log in → add applications → update their status as you progress → add recruiters → schedule interviews → check the dashboard.

---

## Features

| Area | What the user can do |
|------|---------------------|
| **Authentication** | Register, log in, and log out. The session is kept securely in an httpOnly cookie. |
| **Dashboard** | Totals for applications, applications in progress, offers, and recruiters; a status pipeline; upcoming interviews; recently updated applications |
| **Applications** | Add, edit, and delete applications; search by company, title, or location; filter by status (Wishlist → Applied → Assessment → Interview → Offer / Rejected / Withdrawn); sort |
| **Recruiters** | Add, edit, delete, and search recruiter contacts (email, phone, LinkedIn, notes) |
| **Interviews** | Schedule interviews linked to an application (date, round, type, meeting link, preparation notes); view upcoming, past, or all |
| **Usability** | Responsive design for mobile and desktop, loading indicators, clear error messages, form validation, delete confirmation |
| **Privacy** | Each user sees and changes **only their own data** |

---

## Technologies Used

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite, React Router, Axios, CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB with Mongoose |
| **Security** | JWT (httpOnly cookies), bcryptjs password hashing, helmet, CORS |
| **Testing** | Jest + Supertest (backend), Vitest + React Testing Library (frontend) |
| **AI tools** | Code0 VS Code Extension, Claude Code |

---

## Architecture

```mermaid
flowchart LR
    A[React Frontend<br/>localhost:5173] -- "Axios requests<br/>(/api, JWT cookie)" --> B[Express API<br/>localhost:3001]
    B -- "JWT auth middleware<br/>+ validation" --> C[Controllers]
    C -- Mongoose --> D[(MongoDB<br/>careertrack)]
```

- **React** shows the user interface and calls the REST API with Axios.
- **Express (Node.js)** handles requests, checks the user's login token, validates input, and returns JSON.
- **MongoDB** stores four collections: **Users**, **Job Applications**, **Recruiters**, and **Interviews**. Every record belongs to one user, and each interview is linked to an application.

**Project structure**
```
client/   React app: pages, components, auth context, API client
server/   Express API: routes, controllers, models, middleware, tests
```

**Main API endpoints:**

| Endpoint | Purpose |
|----------|---------|
| `POST /api/auth/register` · `login` · `logout` · `GET /api/auth/me` | Authentication |
| `GET/POST /api/applications` · `GET/PUT/DELETE /api/applications/:id` | Applications |
| `GET/POST /api/recruiters` · `GET/PUT/DELETE /api/recruiters/:id` | Recruiters |
| `GET/POST /api/interviews` · `GET/PUT/DELETE /api/interviews/:id` | Interviews |
| `GET /api/dashboard` · `GET /api/health` | Dashboard stats, server status |

---

## Setup and Installation

**Prerequisites:** Node.js 18+, MongoDB Server running locally. MongoDB Compass is optional.

```bash
# 1. Clone the repository
git clone https://github.com/CodeWizard155/CareerTrack.git
cd CareerTrack

# 2. Install backend dependencies
cd server
npm install

# 3. Install frontend dependencies
cd ../client
npm install
```

**4. Create `server/.env`** (copy it from `server/.env.example`):

```env
MONGO_URI=mongodb://127.0.0.1:27017/careertrack
JWT_SECRET=replace-with-a-long-random-string
PORT=3001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

> Secrets are stored only in `server/.env`, which is excluded from Git. The frontend contains no secrets.

---

## Running the Application

Make sure **MongoDB Server is running**.

**Option 1: one terminal**
```bash
cd "D:\project new"
npx -y concurrently -k "npm run dev --prefix server" "npm run dev --prefix client"
```

**Option 2: two terminals**
```bash
cd server && npm run dev     # Terminal 1: backend
cd client && npm run dev     # Terminal 2: frontend
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3001 |

---

## Screenshots and Demo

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

### Demo video
<!-- Add demonstration video link here -->

---

## Testing and Debugging

```bash
cd server && npm test    # backend API tests (uses a separate test database)
cd client && npm test    # frontend tests
```

| Check | Result |
|-------|--------|
| Backend API tests | ✅ 12 / 12 passed |
| Frontend tests | ✅ 3 / 3 passed |
| Production build | ✅ Successful |

**What the tests check:** registration and login, validation errors, protected routes, create/read/update/delete for all three features, deleting an application also deleting its interviews, and **that one user cannot access another user's data**.

**Bugs found and fixed:**
- The server could not start because of wrong import paths, missing route files, and no database connection. Restructured the server startup.
- A required package (`dotenv`) was declared but not installed. Installed it.
- Passwords were being trimmed, and the password hash could be returned by queries. Fixed in the User model.
- Validation error messages came back as an array instead of a sentence. Changed them to readable messages.
- Server secrets were listed in the frontend config example. Removed them.
- An accessibility issue in form error messages, caught by a test. Fixed.

---

## AI Development Experience (Code0)

I used the **Code0 VS Code Extension** for planning and the first development phases. I later used **Claude Code** to review, complete, and test the application. I reviewed and verified every stage myself.

| # | Development activity | How Code0 helped | What I independently verified | Final outcome |
|---|---------------------|------------------|-------------------------------|---------------|
| 1 | **Application planning** | Analyzed the repository and created a phased plan covering architecture, database schemas, API endpoints, the authentication flow, and testing | Reviewed the plan against the assessment requirements before approving it | The plan became the project roadmap |
| 2 | **Project scaffolding** | Created the `client` and `server` folders, package files, scripts, and environment examples | Checked the dependencies and scripts; found a port mismatch and server secrets in the client config | Structure kept; configuration corrected |
| 3 | **Express server and middleware** | Wrote the Express app setup, MongoDB connection, JWT authentication middleware, and error handler | Ran the server and found it could not start (wrong imports, no database connection) | Middleware kept; startup fixed and restructured |
| 4 | **Database models** | Created the User, JobApplication, Recruiter, and Interview Mongoose schemas with validation and password hashing | Checked fields and relationships; fixed password handling; confirmed the models work through the API tests | Models used in the final application |

Code0 commits can be seen in the Git history, co-authored by **Code-Zero**. The remaining features (auth APIs, CRUD, the React frontend, and tests) were completed with Claude Code.

**Key learning:** AI-generated code must be run and tested, not just read. Working in small, verified steps made bugs easy to find and fix.

---

## Known Limitations

- No pagination on lists.
- Recruiters are not linked to specific applications.
- No password reset or rate limiting on login.
- Runs locally; not yet deployed online.

**Future improvements:** Kanban board for statuses, interview reminders, analytics charts, online deployment.

---

**Author:** Garima Mathur · [GitHub Repository](https://github.com/CodeWizard155/CareerTrack)
