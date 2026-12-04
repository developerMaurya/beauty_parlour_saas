# Kashi Service Enterprise SaaS Platform

Multi-vertical white-label enterprise SaaS platform built with **Next.js 15** (Frontend on port `4000`), **NestJS 11** (API + Socket.IO Gateway on port `5000`), and **PostgreSQL + Prisma ORM**. Designed for adaptive dual-mode usage across **Mobile (`< 1024px` app-shell bottom tab bar)** and **Desktop Web (`>= 1024px`)**.

---

## Business Verticals Covered

1. **Golden Beauty Parlour & Academy (`/golden-beauty`)**
   - Salon appointments, 13-stage queue lifecycle (`B-101` tokens), online booking (`/book`), beauty product retail POS billing (admin & parlour staff), student enrollment, admin-defined service quota plans (`ParlourPlan`), and live practical class session deductions.
2. **Jay Gurudev Events & Management (`/events`)**
   - Event decor catalog & turnkey combo packages, bookings with advance/balance settlement, plus **Event Productions** with **Crew/Employee assignment** and **Audio/Lighting Server & Equipment deployment**.
3. **Real Estate Plotting — KashiPlot (`/plotting`)**
   - Colony management (`Colony`), individual residential plots CRUD (`Plot`: available/booked/sold, dimensions, facing, road width), and plot booking registry (`PlotBooking`).
4. **Office & Commercial Rent + Bijli Sub-Meter (`/rent`)**
   - Floors (`RentalFloor`), commercial halls/suites (`CommercialHall`), tenant leases (`RentalLease`), and complete **Bijli (Electricity) Meter Reading** management with previous/current readings, ₹/unit rate, fixed charges, monthly combined Rent + Electricity bill calculation, and monthly payment history ledger.
5. **RB Software Hub & Computer Training (`/software`)**
   - Software build showcase (`SoftwareProject`), client lead inquiries, 6-month tech internships, AND **Normal Computer Training Courses (`COMPUTER` vertical: CCC & MS Office, Tally Prime with GST, ADCA)**.

---

## Quick Start (Local Development)

### 1. Prerequisites
- Node.js 20+
- PostgreSQL running (configured in `backend/.env` via `DATABASE_URL`)

### 2. Backend (`http://localhost:5000`)
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run seed
npm start
```

### 3. Frontend (`http://localhost:4000`)
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:4000** in desktop or mobile viewport.

---

## Portals & Demo Credentials

| Portal | Route | Track | Demo Email |
| :--- | :--- | :--- | :--- |
| **Customer Portal** | `/login` → `/customer` | VIP Customer Lounge & Token Tracker | `meera.kapoor@example.com` |
| **Admin Console** | `/admin/login` → `/admin` | Master Control Across All 5 Verticals | `admin@blossomsalon.com` |
| **Parlour Staff Desk** | `/staff/login` → `/staff/parlour-dashboard` | Golden Beauty Employees Only | `priya@blossomsalon.com` |
| **Software Staff Hub** | `/staff/login` → `/staff/software-dashboard` | RB Software Employees Only | `aman@rbsoftware.in` |
| **Beauty Academy Student** | `/student/login` → `/student` | Beauty Parlour Course | `neha.student@goldenbeauty.in` |
| **Tech Intern** | `/student/login` → `/student` | RB Software Internship | `aarav.intern@rbsoftware.in` |
| **Computer Course Student** | `/student/login` → `/student` | CCC / Tally Prime GST / ADCA | `rohan.computer@kashiservice.in` |
| **SuperAdmin Plane** | `/superadmin/login` → `/superadmin` | Multi-Tenant Governance | `superadmin@kashiservice.in` |

> Default seeded password across demo accounts: see `backend/prisma/seed.ts`.

---

## Mobile App & Web Navigation Map

- **Mobile Bottom Tab Bar (`< 1024px`)**: **Home** (`/`), **Booking** (`/book`), **Explore** (`/explore` — directory of all 5 verticals & portals), **About** (`/about`), **Contact** (`/contact`).
- **Online Live Queue & Token Tracking**: `/live-queue` and homepage hero tracker query `/api/v1/public/track?q=<phone|token|appointmentNumber>`.
- **Role-Gated Staff Login**: `/api/v1/staff/auth/login` permits **only** `BEAUTY`/`PARLOUR` and `SOFTWARE` staff employees, routing each directly to their dedicated workspace.

---

## Build & Verification Commands

```bash
# Backend build
npm --prefix backend run build

# Frontend TypeScript check & production build
npm --prefix frontend run typecheck
npm --prefix frontend run build
```
