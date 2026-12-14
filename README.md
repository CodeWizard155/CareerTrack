# CareerTrack

Full-stack MERN Job Application Management System.

## Project Structure

```
careertrack/
├── client/          # React frontend (Vite, React 18, React Router, Axios)
│   ├── .env.example # VITE_API_URL
│   └── package.json
└── server/          # Node/Express backend (Mongoose, bcryptjs, JWT)
    ├── .env.example # MONGO_URI, JWT_SECRET, PORT
    └── package.json
```

## Quick Start

### Backend

```bash
cd server
npm install
cp .env.example .env
# Set MONGO_URI, JWT_SECRET
npm install
npm run dev
```

### Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

## Scripts

| Package | Command | Purpose |
|---------|---------|---------|
| client | `npm run dev` | Start Vite dev server |
| client | `npm run build` | Build production bundle |
| client | `npm test` | Run Vitest |
| server | `npm run dev` | Start Express with nodemon |
| server | `npm start` | Start Express without nodemon |
| server | `npm test` | Run Jest tests |

## Testing

- Backend: Jest + Supertest (API tests)
- Frontend: Vitest + React Testing Library (component tests)

## API Endpoints (planned)

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/applications`, `POST /api/applications`, `GET/PUT/DELETE /api/applications/:id`
- `GET /api/recruiters`, `POST /api/recruiters`, `GET/PUT/DELETE /api/recruiters/:id`
- `GET /api/interviews`, `POST /api/interviews`, `GET/PUT/DELETE /api/interviews/:id`
- `GET /api/health`
