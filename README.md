# Kashi Service Enterprise SaaS Platform

Multi-vertical white-label enterprise SaaS platform built with **Next.js 15** (Frontend on port `4000`), **NestJS 11** (API + Socket.IO Gateway on port `5000`), and **PostgreSQL + Prisma ORM**. Designed with an adaptive **Mobile App (`< 1024px` bottom navigation + Menu drawer)** and **Desktop Web (`>= 1024px`)** layout in a crisp Monochrome Black & Soft Warm Ivory (`#09090B` / `#F8F5F0`) theme.

---

## Business Verticals & Dedicated Websites

1. **Golden Beauty Parlour & Academy (`/golden-beauty`, `/book`, `/live-queue`)**
   - **Services & Offers CRUD:** Full salon service catalog + promotional offers (`/admin/offers`) + promo coupons (`/admin/coupons`).
   - **Inventory, Retail POS Sales & Staff Product Hisab:** Product SKU entry, restocking, customer POS product sale bills (`/admin/bills`), AND issuing products directly to Parlour Staff (`/admin/dashboard/assign-product`) with automatic inventory deduction & valuation tracking.
   - **Academy Courses, Quotas & Over-Limit Practicals:** Create Basic / Advanced / Master course plans (`/admin/parlour-plans`, `/admin/courses`), assign course plans to students (`/admin/students/:id/assign-plan`), log per-service practical sessions including unlimited extra over-limit practicals (`/admin/students/:id/deduct-service`), issue training kit products (`/admin/students/:id/assign-product`), manage fees / advance / balance due receipts (`/admin/students/:id/payments`), and issue certificates (`/admin/students/:id/certificates`).
   - **HR, Check-In/Check-Out Attendance, Leaves & Salary Hisab:** Daily Check-In / Check-Out & absent punch for both Staff (`/admin/attendance/check-in`) and Students (`/admin/student-attendance/punch`), Leave approvals (`/admin/leaves`, `/admin/student-leaves`), and Employee Salary / Payslip settlements (`/admin/salaries`).
   - **Appointments, Master Slot Timing, Tokens & CRM History:** Direct walk-in/online appointment creation generating `B-1xx` live tokens (`/admin/appointments`), configurable Master Time Slots (`/admin/slots`), Staff specialist assignment (`/admin/appointments/:id/assign-staff`), and full Customer CRM history (`/admin/customers/:id/history`).
2. **Jay Gurudev Events & Management (`/events`) — Bridal Entry & Stage Entry Console**
   - Focused Shadi Bridal Entry & Stage Entry management inside Admin: Plans, Services & Crew/FX Server allocation, Shadi Customer Bookings & Advance/Balance tracking, Dedicated Event Inquiries, Completed Event History, Photo Gallery (`/events/media`), and Uploaded / YouTube Video embeds synced with `/events`.
3. **Real Estate Plotting — KashiPlot (`/plotting`)**
   - Colony management (`Colony`), Plot inventory CRUD (`Plot`: Available/Booked/Sold), interactive Plot EMI Estimator on `/plotting`, and `PlotBooking` registry.
4. **Office & Commercial Rent + Bijli Sub-Meter (`/rent`)**
   - Commercial Floors (`RentalFloor`), Showrooms/IT Halls (`CommercialHall`), Leases (`RentalLease`), and monthly Bijli Electricity sub-meter unit calculation + payment ledger.
5. **RB Software Hub & Computer Training (`/software`)**
   - Live software product showcase, engineering capabilities, client inquiries, 6-month tech internships, and Computer Training courses (`COMPUTER`: CCC, Tally Prime GST, ADCA).

---

## Master Folder & Common Admin APIs

| Endpoint | Purpose |
| :--- | :--- |
| `GET/PATCH /api/v1/admin/master-settings` | SMS/WhatsApp API credentials, Brand Name, Logo Upload (`/upload`), Theme Colors, Auto-Enquiry rules & Tax % |
| `GET/POST/PATCH/DELETE /api/v1/admin/other-companies` | Dynamic Partner Companies (`Company Name, Category, Address, Pincode, State, Road/Village, Landmark, Redirect URL, WhatsApp, Multiple Cloud Photos, Services Offered`) rendered dynamically in Homepage Default Services, "Other Company" tab & `/company/[slug]` |
| `GET /api/v1/public/other-companies` & `/:slug` | Public listing & dynamic dedicated website endpoint for Admin-published partner companies |
| `GET/POST/PATCH/DELETE /api/v1/admin/users` | Master User Directory across Admin, Manager, Staff, Student & Customer roles |
| `GET/POST/PATCH/DELETE /api/v1/admin/offers` | Parlour Offers CRUD & Promo Coupons (`/admin/coupons`) |
| `GET/PATCH /api/v1/admin/slots` | Master Salon Time Slots & Chairs/Stations configuration |
| `POST /api/v1/admin/appointments` & `PATCH /admin/appointments/:id/assign-staff` | Admin walk-in booking with automatic `B-1xx` token & Staff specialist assignment |
| `GET /api/v1/admin/customers/:id/history` | Full Customer Booking Token numbers, Appointment history & POS Invoice bills |
| `POST/DELETE /api/v1/admin/dashboard/assign-product` | Issue beauty products to Staff & automatic inventory stock deduction/hisab |
| `POST /api/v1/admin/students/:id/assign-plan` | Assign Parlour Course Plan (`Basic` / `Advance`) with per-service practical limits |
| `POST /api/v1/admin/students/:id/deduct-service` | Log student practical usage (`usedCount`, `remainingLimit`, plus `extraPracticalCount` beyond limit) |
| `POST /api/v1/admin/students/:id/assign-product` | Assign training kit products to Student with stock deduction & valuation |
| `GET/POST /api/v1/admin/students/:id/payments` | Record Student Fees / Advance / Installments & compute Balance Remaining |
| `GET/POST/DELETE /api/v1/admin/certificates` | Issue & manage verified `CERT-XXXX` Student Certificates |
| `GET/POST /api/v1/admin/student-attendance/punch` & `/admin/attendance/check-in` | Student & Employee Check-In / Check-Out with automatic hours tracking |
| `GET/POST /api/v1/admin/salaries` & `PATCH/DELETE /api/v1/admin/salaries/:id` | Employee Monthly Salary calculation (`Base + Comm + Bonus - Advance`), Net Paid & Balance settlement |
| `GET/POST/DELETE /api/v1/events/media` | Jay Gurudev Bridal & Stage Entry Photo Gallery + MP4 Upload & YouTube Video showcase |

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
| **Admin Console** | `/admin/login` → `/admin` | One-Click Test Fill → Master Admin Dashboard | `admin@blossomsalon.com` |
| **Parlour Staff Desk** | `/staff/login` → `/staff/parlour-dashboard` | Golden Beauty Employees Only | `priya@blossomsalon.com` |
| **Software Staff Hub** | `/staff/login` → `/staff/software-dashboard` | RB Software Employees Only | `aman@rbsoftware.in` |
| **Beauty Academy Student** | `/student/login` → `/student` | Beauty Parlour Course | `neha.student@goldenbeauty.in` |
| **Tech Intern** | `/student/login` → `/student` | RB Software Internship | `aarav.intern@rbsoftware.in` |
| **Computer Course Student** | `/student/login` → `/student` | CCC / Tally Prime GST / ADCA | `rohan.computer@kashiservice.in` |
| **SuperAdmin Plane** | `/superadmin/login` → `/superadmin` | Multi-Tenant Governance | `superadmin@kashiservice.in` |

> Default seeded password across demo accounts: see `backend/prisma/seed.ts` (`SEED_DEFAULT_PASSWORD` or `Admin@123`).

---

## Build & Verification Commands

```bash
# Backend NestJS TypeScript build
npm --prefix backend run build

# Frontend TypeScript check & Next.js build
npm --prefix frontend run typecheck
npm --prefix frontend run build
```
