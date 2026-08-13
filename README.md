# Military Asset Management System

An enterprise-grade Military Asset Management System that tracks critical
military assets (vehicles, weapons, ammunition) across multiple bases, with
role-based access control, atomic cross-base transfers, and a full audit
trail.

This is a working full-stack scaffold: a Node.js/Express/MySQL backend and a
React (Vite + Tailwind) frontend. Wire up a MySQL database, install
dependencies, and it runs end-to-end.

## Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios, Recharts, lucide-react
- **Backend:** Node.js, Express.js, `mysql2` (promise API)
- **Database:** MySQL 8+
- **Auth:** JWT + bcrypt

## Project Structure

```
military-asset-management/
├── backend/
│   ├── config/db.js              # MySQL connection pool
│   ├── controllers/              # Route handlers / business logic
│   ├── middlewares/              # JWT auth, RBAC, audit logging
│   ├── routes/                   # Express routers
│   ├── schema.sql                # Full MySQL schema (tables + indexes)
│   ├── seed.js                   # Seeds bases, equipment types, sample users
│   ├── server.js                 # App entrypoint
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, Sidebar, StatCard, NetMoveModal
│   │   ├── pages/                # Login, Dashboard, Purchases, Transfers, Assignments
│   │   ├── context/AuthContext.jsx
│   │   ├── services/api.js       # Axios instance with JWT interceptor
│   │   └── App.jsx               # Routing + protected routes
│   └── .env.example
└── README.md
```

## 1. Set up the database

```bash
mysql -u root -p < backend/schema.sql
```

This creates the `military_asset_management` database and all tables
(`bases`, `users`, `equipment_types`, `purchases`, `transfers`,
`assignments`, `expenditures`, `audit_logs`).

## 2. Configure and run the backend

```bash
cd backend
cp .env.example .env
# edit .env with your MySQL credentials and a strong JWT_SECRET

npm install
npm run seed     # creates sample bases, equipment types, and test users
npm run dev       # starts the API on http://localhost:5000 (nodemon)
# or: npm start
```

Health check: `GET http://localhost:5000/api/health`

### Sample credentials (created by `npm run seed`)

| Role | Username | Password |
|---|---|---|
| Admin | `admin_user` | `AdminPass123!` |
| Base Commander | `commander_alpha` | `CommandPass123!` |
| Logistics Officer | `logistics_officer` | `LogisticsPass123!` |

## 3. Configure and run the frontend

```bash
cd frontend
cp .env.example .env
# edit .env if your API isn't on http://localhost:5000/api

npm install
npm run dev       # starts Vite dev server on http://localhost:5173
```

Open `http://localhost:5173` and log in with one of the seeded accounts.

## RBAC summary

| Role | Dashboard | Purchases | Transfers | Assignments / Expenditures |
|---|---|---|---|---|
| Admin | All bases | Create + view | Create + view | Create + view |
| Base Commander | Own base only | View only | View only | Create + view (own base) |
| Logistics Officer | All bases | Create + view | Create + view | No access |

RBAC is enforced on the backend (`authorizeRoles`, `enforceBaseScope`
middlewares) — the frontend's role-based UI (hidden nav links, disabled
forms) is a convenience layer only, not the security boundary.

## Core business logic

- **Closing Balance** = Opening Balance + Net Movement − Assigned − Expended
- **Net Movement** = Purchases + Transfers In − Transfers Out

These are computed live from the transaction tables (`purchases`,
`transfers`, `assignments`, `expenditures`) in `getDashboardMetrics`
(`backend/controllers/assetController.js`), not stored as a running total.

## Deployment notes

- **Backend:** Render / Railway. Set `DATABASE_URL`-equivalent env vars
  (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`), `JWT_SECRET`, and
  `CORS_ORIGIN` to your deployed frontend URL.
- **Frontend:** Vercel / Netlify. Set `VITE_API_BASE_URL` to your deployed
  backend's `/api` URL.
- **Database:** PlanetScale, Railway MySQL, or AWS RDS MySQL all work with
  the `mysql2` driver used here.

## Notes / things to harden before production

- Add input validation (e.g. `zod` or `express-validator`) on all POST bodies.
- Add rate limiting on `/api/auth/login`.
- Rotate `JWT_SECRET` and store it in a secrets manager, not `.env`, in production.
- The dashboard's "Opening Balance" is currently a fixed baseline of 0 — for
  true period-over-period opening balances, add a periodic stock-take/snapshot
  table and compute opening balance as the prior period's closing balance.
