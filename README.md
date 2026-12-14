# Clarigo People — Full-Stack Employee Directory (MERN)

A production-ready internal Employee Directory application built with **MongoDB, Express.js, React (Vite), and Node.js**, styled with **Tailwind CSS** and featuring role-based access control (**Admin** & **Employee**), HTTP-only JWT cookie authentication, server-side search/filtering/sorting/pagination, Cloudinary profile photo uploads, and CSV export.

---

## Architecture & Folder Structure

```text
Employee_directory/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB & Cloudinary configuration
│   │   ├── models/          # Mongoose schemas (User, Employee, Department, Designation)
│   │   ├── controllers/     # MVC business logic
│   │   ├── routes/          # Express route definitions
│   │   ├── middlewares/     # Auth, RBAC, Multer upload, centralized error handler
│   │   ├── utils/           # JWT cookie helper, validation/sanitization, seed scripts
│   │   └── app.js           # Express app setup (CORS, Helmet, CSRF, routes)
│   ├── tests/               # Automated API integration tests
│   ├── server.js            # Server entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components (EmployeeCard, EmployeeForm, Sidebar, etc.)
│   │   ├── pages/           # Application views (Dashboard, Employees, Departments, etc.)
│   │   ├── layouts/         # Responsive DashboardLayout
│   │   ├── context/         # AuthContext & ToastContext
│   │   ├── hooks/           # useAuth & useDebounce
│   │   ├── services/        # Centralized Axios client & service modules
│   │   ├── App.jsx          # Router & role-protected routes
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── vite.config.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x
- **MongoDB Atlas** cluster (or local MongoDB instance)
- **Cloudinary** account (for production profile photo storage; local development includes a `/uploads` fallback when Cloudinary credentials are left as placeholders)

---

## Environment Configuration

### 1. Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and update the values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/employee_directory
JWT_SECRET=replace_with_a_long_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d
COOKIE_NAME=emp_dir_token
CORS_ORIGIN=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

SEED_ADMIN_EMAIL=admin@company.com
SEED_ADMIN_PASSWORD=replace_with_a_unique_strong_password
SEED_ADMIN_FIRST_NAME=System
SEED_ADMIN_LAST_NAME=Administrator
SEED_ADMIN_EMPLOYEE_ID=EMP-0001
```

### 2. Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> During local development with Vite (`npm run dev`), `/api` and `/uploads` requests are also proxied to `http://localhost:5000` via `frontend/vite.config.js`.

---

## Installation & Running Locally

### 1. Install Dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Seed Initial Administrator (Required)

Creates the initial Admin user and linked Employee profile using `SEED_ADMIN_*` values from `backend/.env`:

```bash
npm --prefix backend run seed:admin
```

*(Optional)* Seed sample departments, designations, and fictional demo employees for development/testing:

```bash
npm --prefix backend run seed:demo
```

### 3. Start Development Servers

Run the backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm --prefix backend run dev

# Terminal 2 — Frontend App (http://localhost:5173)
npm --prefix frontend run dev
```

### 4. Run Automated Tests & Production Build

```bash
# Backend integration tests (uses mongodb-memory-server)
npm --prefix backend test

# Frontend production bundle
npm --prefix frontend run build
```

---

## Role-Based Capabilities

| Capability | Admin | Employee |
| :--- | :---: | :---: |
| Login / Logout / Change own password | Yes | Yes |
| View Dashboard stats & department distribution | Yes | Yes (active workforce) |
| Search, filter, sort & paginate Directory | Yes | Yes (active colleagues) |
| View colleague profiles & contact via email/phone | Yes | Yes |
| Update own permitted fields (`phone`, `officeLocation`, `bio`, `skills`, `profilePhoto`) | Yes | Yes |
| Add new employees & provision login credentials | Yes | No |
| Edit any employee, activate/deactivate accounts, delete employees | Yes | No |
| Create, edit & delete Departments & Designations | Yes | No |
| Export Employee Directory as CSV | Yes | No |

---

## REST API Reference

Base URL: `/api`

### Authentication

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public (rate-limited) | Authenticates user and sets HTTP-only JWT cookie |
| `POST` | `/auth/logout` | Public | Clears authentication cookie |
| `GET` | `/auth/me` | Authenticated | Returns current user and linked employee profile |
| `PATCH` | `/auth/change-password` | Authenticated | Updates current user's password (`currentPassword`, `newPassword`) |

### Employees

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/employees` | Authenticated | Server-side `search`, `department`, `designation`, `status` (admin), `sort`, `order`, `page`, `limit` |
| `POST` | `/employees` | Admin | Creates User + Employee (`multipart/form-data`, optional `profilePhoto`) |
| `GET` | `/employees/me` | Authenticated | Fetches logged-in user's employee profile |
| `PATCH` | `/employees/me` | Authenticated | Updates permitted personal fields & profile photo |
| `GET` | `/employees/export` | Admin | Exports filtered directory as RFC-4180 CSV |
| `GET` | `/employees/:id` | Authenticated | Fetches employee profile and direct reports |
| `PATCH` | `/employees/:id` | Admin | Updates employee details and syncs `User` email/status |
| `DELETE` | `/employees/:id` | Admin | Deletes employee, linked user, and Cloudinary photo |
| `PATCH` | `/employees/:id/status` | Admin | Activates or deactivates employee & linked login account |

### Departments & Designations

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/departments` | Authenticated | Lists all departments with employee & designation counts |
| `POST` | `/departments` | Admin | Creates a department |
| `PATCH` | `/departments/:id` | Admin | Updates a department |
| `DELETE` | `/departments/:id` | Admin | Deletes department (blocked with `409` if employees are assigned) |
| `GET` | `/designations` | Authenticated | Lists designations (optional `?departmentId=`) |
| `POST` | `/designations` | Admin | Creates a designation under a department |
| `PATCH` | `/designations/:id` | Admin | Updates a designation |
| `DELETE` | `/designations/:id` | Admin | Deletes designation (blocked with `409` if employees hold it) |

### Dashboard

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard/stats` | Authenticated | Summary headcounts, department distribution, and recent hires |

---

## Security Highlights

- **HTTP-Only JWT Cookies** with `SameSite` (`strict` in production, `lax` in development), `Secure` in production, and `X-Requested-With` CSRF header verification.
- **Bcrypt password hashing** (`12` salt rounds) with `select: false` on password fields so hashes are never returned in JSON responses.
- **NoSQL injection & mass assignment protection** via operator stripping (`$`, `.` keys removed) and explicit field allowlists (`pickFields`).
- **Login rate limiting** via `express-rate-limit` on `POST /api/auth/login`.
- **Upload validation** enforcing 2 MB file size limit, allowed MIME types (`image/jpeg`, `image/png`, `image/webp`), and binary magic-byte verification.
- **Synchronized status enforcement** preventing deactivated users or inactive employees from accessing protected endpoints.

---

## Deployment Checklist

1. Provision a **MongoDB Atlas** cluster and whitelist your backend server IPs.
2. Configure **Cloudinary** credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
3. Set `NODE_ENV=production`, a strong random `JWT_SECRET`, and the exact deployed frontend URL in `CORS_ORIGIN`.
4. Build the frontend (`npm --prefix frontend run build`) and deploy `frontend/dist` to Vercel, Netlify, or Cloudflare Pages with `VITE_API_BASE_URL` pointing to your backend `/api` URL.
5. Deploy `backend/` to Render, Railway, or Fly.io and run `npm run seed:admin` once via the platform shell to create your initial administrator account.
