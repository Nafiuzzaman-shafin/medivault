# MediVault — Local Pharmacy Made Simple

A full-stack medicine reservation, prescription verification, and pharmacy inventory management web application designed for local pharmacies and campus health centers. Built with **Express 5 (TypeScript)**, **React (Vite + TypeScript + Tailwind CSS v4)**, **MySQL**, and **Cloudinary**.

---

## Table of Contents

- [Features](#features)
- [Wow Factor: Drug Interaction Warning](#wow-factor-drug-interaction-warning)
- [Tech Stack](#tech-stack)
- [Security & Engineering Standards](#security--engineering-standards)
- [Database Schema](#database-schema)
- [Project Structure](#project-structure)
- [Local Setup Guide](#local-setup-guide)
- [Demo Accounts](#demo-accounts)
- [API Overview](#api-overview)
- [Branching & Team Workflow](#branching--team-workflow)
- [Disclaimer](#disclaimer)

---

## Features

### Customer Experience (Mobile-First & Desktop)

- **Medicine Catalog:** Browse available medicines with price, real-time stock status, expiry date, generic name, and prescription-required badges.
- **Name & Symptom Search:** Search instantly by medicine brand name, generic name, or linked symptoms (e.g., _Fever_, _Acidity_, _Allergy_).
- **Online Reservation for Pickup:** Add medicines to a reservation cart and lock in stock for in-shop pickup.
- **Prescription Upload:** Upload prescription photos for restricted medicines directly to Cloudinary with live image previews.
- **In-App Notifications:** Receive real-time status updates when a pharmacist approves/rejects a prescription or marks an order ready for pickup.
- **Order History & 1-Click Reorder:** View past reservations and reorder previous items in one click (automatically re-checking live stock, expiry, and drug interactions).

### Pharmacist / Admin Panel (Desktop-Optimized)

- **Inventory & Expiry Alerts:** At-a-glance dashboard flagging low-stock medicines, out-of-stock items, and medicines expiring soon or already expired.
- **Medicine CRUD:** Add, edit, and update prices, stock quantities, expiry dates, symptoms, and Cloudinary product images.
- **Prescription Verification Queue:** Inspect uploaded prescription images in a full-size viewer and approve or reject requests with pharmacist notes.
- **Order Status Management:** Move reservations cleanly through `Pending Rx` -> `Approved` -> `Ready for Pickup` -> `Completed` (or `Rejected`).
- **Drug Interaction Management:** Maintain verified interacting generic pairs, severity levels, and patient-facing warnings.

---

## Wow Factor: Drug Interaction Warning

MediVault includes an automated medication safety check that runs before any reservation is confirmed:

1. **Generic-Level Matching:** Checks interactions by `generic_name` rather than brand name so all brand equivalents and strengths (e.g., multiple brands of _Paracetamol_ or _Aspirin_) are caught reliably.
2. **Cart + 7-Day History Check:** Cross-checks every medicine in the customer's active cart against **both** other items in the cart **and** non-rejected orders placed by that customer within the past 7 days.
3. **Hard Server-Side Stop:** If a documented conflict is detected (e.g., _Warfarin + Aspirin_ or _Clopidogrel + Omeprazole_), the server blocks automatic reservation, returns the severity (`moderate` or `major`), explains the clinical risk, and surfaces a high-contrast warning modal in the UI.

---

## Tech Stack

| Layer              | Technology                                    | Purpose                                                                    |
| :----------------- | :-------------------------------------------- | :------------------------------------------------------------------------- |
| **Frontend**       | React 19, Vite, TypeScript, Tailwind CSS v4   | Fast SPA interface, mobile-first customer views, desktop admin panel       |
| **Routing & UI**   | React Router, Lucide React, Sonner            | Shared layout, protected routes, icons, global toast feedback              |
| **Backend**        | Node.js, Express 5, TypeScript (`tsx`)        | REST API, business logic, security middleware                              |
| **Database**       | MySQL (via XAMPP) + `mysql2/promise`          | Normalized relational storage with parameterized queries                   |
| **Validation**     | Zod                                           | Strict server-side (and client-side) input validation                      |
| **Authentication** | `bcryptjs` + `jsonwebtoken` + `cookie-parser` | Hashed passwords and `HttpOnly`, `SameSite=Lax` auth cookies               |
| **Image Storage**  | Cloudinary + `multer` (`memoryStorage`)       | External image bucket; uploads stream from RAM without touching local disk |

---

## Security & Engineering Standards

MediVault enforces every core web security and architecture requirement on the server—never relying solely on frontend checks:

- **Password Hashing:** All passwords are salted and hashed using `bcryptjs` (cost factor `10`). Plain-text passwords are never stored or logged.
- **Role-Based Access & Direct-URL Protection:** Express `requireAuth` and `requireRole('admin')` middleware block unauthorized API requests with `401`/`403`, paired with React `<ProtectedRoute>` guards so customers cannot access admin routes even via direct URL entry.
- **SQL Injection Prevention:** Every MySQL query uses `mysql2` parameterized placeholders (`?`)—zero string interpolation in SQL.
- **XSS Protection:** React escapes rendered content by default (no `dangerouslySetInnerHTML`), reinforced with `helmet` HTTP security headers on Express.
- **CSRF Protection:** Uses a double-submit cookie pattern (`medivault_csrf` cookie matched against `X-CSRF-Token` header via `crypto.timingSafeEqual`) on all `POST`, `PUT`, `PATCH`, and `DELETE` requests.
- **Server-Side Input Validation:** All incoming payloads are validated with `zod` before touching the database; order totals, stock availability, and expiry dates are always verified server-side.
- **External Image Storage & Fallbacks:** Medicine and prescription images are uploaded directly to **Cloudinary** from memory (`multer.memoryStorage()`). Frontend image components include fallback handling so broken image icons never appear.
- **Single Shared Layout:** One reusable `Layout` component renders the shared Header, role-aware navigation, notification bell, and Footer across the application.

---

## Database Schema

The MySQL database (`medivault`) is fully normalized across **9 tables** with foreign key constraints and indexes:

| Table               | Purpose                                                                                                        |
| :------------------ | :------------------------------------------------------------------------------------------------------------- |
| `users`             | Registered accounts (`customer` and `admin`), hashed passwords, and contact info                               |
| `medicines`         | Catalog entries with generic name, price, stock, low-stock threshold, expiry date, Rx flag, and Cloudinary URL |
| `symptoms`          | Normalized symptom list for symptom-based search                                                               |
| `medicine_symptoms` | Many-to-many join table linking medicines to symptoms                                                          |
| `orders`            | Customer reservation records, status lifecycle, and server-calculated totals                                   |
| `order_items`       | Line items per reservation with quantity and unit price snapshot                                               |
| `prescriptions`     | Cloudinary prescription URLs, review status, pharmacist notes, and reviewer reference                          |
| `drug_interactions` | Verified interacting `generic_a` / `generic_b` pairs, severity, explanation, and recommendation                |
| `notifications`     | Per-user in-app notifications triggered by order and prescription updates                                      |

---

## Project Structure

```text
medivault/
├── package.json              # Root scripts (runs client + server via concurrently)
├── .gitignore
├── README.md
├── database/
│   ├── schema.sql            # Normalized 9-table MySQL schema
│   └── seed.sql              # 16 medicines, 10 symptoms, 10 verified drug interactions
├── server/                   # Express 5 + TypeScript API (http://localhost:5000)
│   ├── .env                  # Local environment secrets (not committed)
│   ├── .env.example          # Environment template for teammates
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts          # App entry, helmet, cookie-parser, CSRF, global error handler
│       ├── seedUsers.ts      # Seeds hashed demo admin & customer accounts
│       ├── config/           # db.ts (MySQL pool), cloudinary.ts
│       ├── types/            # Shared TypeScript interfaces
│       ├── middleware/       # auth.ts, csrf.ts, validate.ts, upload.ts
│       ├── routes/           # API route modules
│       ├── controllers/      # Request handlers & Zod schemas
│       └── services/         # Drug interaction checker & business logic
└── client/                   # React + Vite + Tailwind v4 (http://localhost:5173)
    ├── vite.config.ts        # /api proxy to http://localhost:5000
    └── src/
        ├── lib/              # Fetch/API helper with automatic CSRF header
        ├── context/          # AuthContext, CartContext
        ├── components/       # Shared Layout (Header/Footer), ProtectedRoute, SafeImage
        └── pages/            # Customer views & Pharmacist Admin tabs
```

---

## Local Setup Guide

### Prerequisites

- **Node.js** v20 or newer
- **XAMPP** (with **Apache** and **MySQL** running)
- A free **Cloudinary** account (no credit card required)

### 1. Clone the Repository

```bash
git clone https://github.com/Nafiuzzaman-shafin/medivault.git
cd medivault
```

### 2. One-Command Setup (Recommended)

Make sure **XAMPP MySQL** is running, then run a single command from the root `medivault/` folder:

```bash
npm run setup
```

This automatically:
1. Installs dependencies in the root, `server/`, and `client/` folders
2. Creates `server/.env` from `server/.env.example` with a generated `JWT_SECRET` (keeps any existing `server/.env` untouched)
3. Creates the `medivault` MySQL database (if missing) and imports `database/schema.sql` + `database/seed.sql`
4. Seeds the demo Admin and Customer accounts (`seed:users`, idempotent)

> To wipe and re-import the database from scratch at any time, run: `npm run setup:reset-db`
> To enable prescription & medicine image uploads, set your real `CLOUDINARY_URL` inside `server/.env`.

### 3. Run the Application

From the root `medivault/` directory:

```bash
npm start
```

(`npm run dev` does the same thing — starts the **backend first**, waits until `/api/health` is ready, and **then starts the frontend**.)

- **Backend API:** `http://localhost:5000` (Health check: `http://localhost:5000/api/health`)
- **Frontend App:** `http://localhost:5173` (proxies `/api/*` automatically to port `5000`)

### Useful Root Scripts

| Command                | Action                                                                   |
| :--------------------- | :----------------------------------------------------------------------- |
| `npm run setup`        | One-command setup: install deps, create `.env`, init DB & seed accounts  |
| `npm run setup:reset-db` | Same as setup, but resets the database from `schema.sql` and `seed.sql` |
| `npm start` / `npm run dev` | Starts backend first, waits for `/api/health`, then starts frontend |
| `npm run dev:server`   | Starts only the Express API (`server/`)                                  |
| `npm run dev:client`   | Starts only the Vite React app (`client/`)                               |

<details>
<summary><strong>Manual Setup (Alternative)</strong></summary>

1. Start **Apache** and **MySQL** in the XAMPP Control Panel.
2. Create a database named **`medivault`** (`utf8mb4_unicode_ci`) in phpMyAdmin and import `database/schema.sql`, then `database/seed.sql`:

   ```powershell
   Get-Content database\schema.sql -Raw | C:\xampp\mysql\bin\mysql.exe -u root medivault
   Get-Content database\seed.sql -Raw | C:\xampp\mysql\bin\mysql.exe -u root medivault
   ```

3. Copy `server/.env.example` to `server/.env` and fill in your values:

   ```env
   PORT=5000
   NODE_ENV=development

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=medivault

   JWT_SECRET=replace_with_a_strong_random_string_at_least_32_chars
   CLOUDINARY_URL=cloudinary://YOUR_API_KEY:YOUR_API_SECRET@YOUR_CLOUD_NAME
   ```

4. Install dependencies and seed demo users:

   ```bash
   npm install
   cd server && npm install && npm run seed:users && cd ..
   cd client && npm install && cd ..
   ```

5. Start both apps with `npm start` (or run `cd server && npm run dev` standalone).

</details>

### Useful Scripts (`server/`)

| Command              | Action                                               |
| :------------------- | :--------------------------------------------------- |
| `npm run dev`        | Start Express API with live reload (`tsx watch`)     |
| `npm run typecheck`  | Run strict TypeScript type-checking (`tsc --noEmit`) |
| `npm run seed:users` | Create/reset demo Customer and Pharmacist accounts   |

---

## Demo Accounts

After running `npm run seed:users` inside `server/`:

| Role                   | Email                     | Password      |
| :--------------------- | :------------------------ | :------------ |
| **Pharmacist (Admin)** | `admin@medivault.local`   | `Admin123!`   |
| **Customer (Student)** | `student@medivault.local` | `Student123!` |

---

## API Overview

| Method & Endpoint         | Access        | Description                                                              |
| :------------------------ | :------------ | :----------------------------------------------------------------------- |
| `GET /api/health`         | Public        | Verifies Express server and MySQL connectivity                           |
| `GET /api/auth/csrf`      | Public        | Issues CSRF cookie and token for state-changing requests                 |
| `POST /api/auth/register` | Public        | Registers a new customer with Zod validation & bcrypt hash               |
| `POST /api/auth/login`    | Public        | Authenticates user and sets `HttpOnly` JWT cookie                        |
| `POST /api/auth/logout`   | Public        | Clears auth session cookie                                               |
| `GET /api/auth/me`        | Authenticated | Returns the currently logged-in user profile                             |
| `GET /api/medicines`      | Public        | Lists medicines with search by name, generic name, or symptom            |
| `POST /api/orders`        | Customer      | Runs stock, expiry, & 7-day drug interaction checks and reserves items   |
| `GET /api/orders/my`      | Customer      | Fetches past orders for history and 1-click reorder                      |
| `POST /api/prescriptions` | Customer      | Streams prescription photo to Cloudinary and links to order              |
| `GET /api/notifications`  | Authenticated | Fetches user notifications and unread counts                             |
| `/api/admin/*`            | Admin Only    | Inventory CRUD, low-stock/expiry alerts, Rx approvals, interaction rules |

---

## Branching & Team Workflow

- Never commit `server/.env` or `node_modules/`.
- Create a dedicated feature branch from `main` before starting work:
  - `feat/auth-layout`
  - `feat/catalog`
  - `feat/orders-rx`
  - `feat/admin`
- Run `npm run typecheck` before opening a Pull Request into `main`.

---

## Disclaimer

MediVault's **Drug Interaction Warning** uses a curated academic dataset for preliminary safety screening and demonstration purposes only. It is not a certified medical device and does not replace professional advice from a licensed pharmacist or physician.
