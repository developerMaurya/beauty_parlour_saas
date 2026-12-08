# Kashi Service Ecosystem — Enterprise Multi-Vertical SaaS Platform

Multi-tenant PostgreSQL (`Prisma + Supabase`) + `NestJS 11` + `Next.js 15` enterprise platform unifying **9 core business verticals**, **Dynamic Partner Websites**, and a **4-Portal Architecture**.

---

## 1. 4-Portal Architecture (Zero Standalone Employee Portal)

| Portal | Route | Purpose |
| :--- | :--- | :--- |
| **Public & Vertical Storefronts** | `/`, `/golden-beauty`, `/events`, `/plotting`, `/rent`, `/software`, `/electronics`, `/construction`, `/videography`, `/car-booking`, `/company/[slug]`, `/book`, `/live-queue` | Public browsing, dynamic search/filter/sort, instant booking, e-commerce orders, repair requests, solar surveys, site visits, and live queue tracking |
| **Customer Portal** | `/customer`, `/login` | Customer appointments, billing ledger, loyalty credits, and service requests |
| **Student Portal** | `/student`, `/student/login` | Beauty Academy & RB Software Institute LMS courses, practical usage limits, attendance, fee installments, exams & certificates |
| **Admin Dashboard** | `/admin`, `/admin/login` | Full owner/manager console managing ALL 9 verticals, Employees/Crew (Check-In/Out, Leaves, Salary, Commissions, Assignments — managed strictly by Admin), Master Entries, Make Website builder, and Cross-Vertical P&L |

> Note: Standalone `/staff/*` routes and `StaffModule` / `staff/auth/*` endpoints are intentionally disabled. Employees across Beauty Parlour, Events, Plotting, Rent, Software, Electronics, Construction, Videography, and Car Fleet are managed completely inside the **Admin Dashboard**.

---

## 2. Default Seeded Database Credentials

Tenant slug header: `x-tenant-slug: blossom-salon` (PostgreSQL `backend/prisma/seed.ts`)

| Role | Portal URL | Identifier | Default Password |
| :--- | :--- | :--- | :--- |
| **Admin (Primary Default)** | `/admin/login` | `admin@gmail.com` | `admin@123` |
| **Admin (Tenant Owner)** | `/admin/login` | `admin@blossomsalon.com` | `Admin@123` |
| **Beauty Academy Student** | `/student/login` | `neha.student@goldenbeauty.in` | `Admin@123` |
| **Software Intern Student** | `/student/login` | `aarav.intern@rbsoftware.in` | `Admin@123` |
| **Customer VIP Account** | `/login` | `meera.kapoor@example.com` | `Admin@123` |
| **SuperAdmin** | `/superadmin/login` | `superadmin@kashiservice.in` | `Admin@123` |

---

## 3. All 9 Business Verticals & PostgreSQL Schema Relations

All tables carry composite `tenantId` indexes (`@@index([tenantId, status])`, `@@index([tenantId, createdAt])`, etc.) and shared query optimization (`backend/src/common/utils/query-builder.ts`) supporting `?search=`, `?status=`, `?category=`, `?vertical=`, `?from=`, `?to=`, `?sortBy=`, `?sortOrder=asc|desc`, `?page=`, `?limit=`.

### 01. Beauty Parlour & Academy (`parolor.md`)
- **Models**: `ServiceCategory`, `ServiceSubcategory`, `Service`, `Offer`, `Coupon`, `ParlourPlan`, `Package`, `Appointment`, `Bill`, `BillItem`, `Product`, `InventoryTransaction`, `ProductAssignment`, `Customer`, `Course`, `CourseModule`, `Student`, `StudentAttendance`, `StudentLeave`, `StudentPayment`, `StudentCertificate`, `Staff`, `Attendance`, `Leave`, `Salary`
- **Features**: Product purchase/sales/POS GST billing, staff product assignments & hisab, course practical quota tracking, fee installment tracking, certificates, staff check-in/out & salary managed inside Admin.

### 02. House, Office Rent & Electricity Bijli (`houseRant.md`)
- **Models**: `RentalFloor`, `CommercialHall`, `RentalLease`, `RentRecord`, `ElectricityBill`, `UtilityBill`, plus `rentConfig` (`defaultRatePerUnit`, `defaultFixedCharge`, `houseOwners`)
- **Features**: Multi-floor commercial & residential rentals, road direction & landmark metadata, dynamic ₹/unit rate, Old vs New electricity sub-meter calculations, tenant applications & lease management.

### 03. Plotting & Lands (`ploting.md`)
- **Models**: `Colony`, `Plot`, `PlotBooking`
- **Features**: Township colonies, plot status sync (`AVAILABLE` / `BOOKED` / `SOLD`), Khasra/dimensions/facing metadata, EMI & token tracking, broker assignment.

### 04. Bridal Entry & Stage Decoration (`event.md`)
- **Models**: `EventCatalogItem`, `EventPackageItem`, `EventBooking` (`expensesTotal`, `netProfit`, `crewAssignments`, `materialUsage`, `addOnCharges`), `EventProduction`
- **Features**: Individual event services & combo packages, per-event crew salary & reusable material tracking, event-linked expenses via `Expense(vertical='EVENT', referenceId)` auto-recomputing `netProfit = totalAmount - expensesTotal`.

### 05. Software Company & Computer Institute (`software.md`)
- **Models**: `SoftwareCategory`, `SoftwareService`, `SoftwareProject` (`frontendPct`, `backendPct`, `dbPct`, `testingPct`, `domainName`, `hostingProvider`, `sslExpiry`, `amcFee`, `licenseKey`, `renewalDate`), `SoftwareInquiry`, `InternshipProgram`, `InternContract`
- **Features**: Custom web/app project progress tracking, AMC/SaaS license renewals, software enquiries, courses, exams/certificates & industrial internship contracts.

### 06. Electronics, Electrical & Solar Shop (`electronic.md`)
- **Models**: `ElectronicsCategory`, `ElectronicsProduct` (`shopPrice`, `onlinePrice`, `wholesalePrice`, `gstRate`, `warrantyMonths`, `isSolar`, `subsidyEligible`, `solarCapacityKw`), `ElectronicsOrder` (`ONLINE | POS_SHOP | WHOLESALE`), `RepairJobCard`, `SolarProject`
- **Features**: Multi-tier pricing, online order placement with atomic stock decrement, GST invoicing, appliance repair job cards, PM Surya Ghar rooftop solar surveys & subsidy tracking.

### 07. Building Construction Consultancy (`building constructin.md`)
- **Models**: `ConstructionProject` (`PLANNING` → `HANDED_OVER`, `nocChecklist`, `materialPlan`), `ConstructionMaterialRate`, `SiteVisitRequest`, `ConstructionContractor`
- **Features**: Instant built-up area BOQ & material quantity estimator (`cementBags`, `steelKg`, `sandCuFt`, `gittiCuFt`, `bricksCount`), market vs our material rate matrix, free/paid engineer site visits & contractor payouts.

### 08. Photography & Videography Studio (`vediography.md`)
- **Models**: `PhotographyPackage`, `PhotographyBooking` (`functions`, `crewAssigned`, `equipmentIssued`, `deliveryStatus`, `albumSize`, `netProfit`), `CameraEquipment`
- **Features**: Wedding/Haldi/Mehndi multi-function schedules, date-wise availability check, post-production album & cloud delivery pipeline, camera/drone gear ledger.

### 09. Car Booking & Vehicle Fleet (`carbooking.md`)
- **Models**: `VehicleCategory`, `VehicleMaster`, `VehicleBooking`
- **Features**: Dulha Luxury cars, Baraat SUV convoys & loading pickups; multi-vehicle bookings per wedding; automatic date-wise double-booking conflict check; driver allowance, owner rent & fuel P&L.

---

## 4. Complete API Endpoint Reference (`/api/v1`)

### Authentication (4 Portals)
- `POST /api/v1/auth/login` — Unified auto-detect login (Admin / Student / Customer / SuperAdmin; returns `403` if standalone employee attempts direct login)
- `POST /api/v1/admin/auth/register` & `POST /api/v1/admin/auth/login`
- `POST /api/v1/student/auth/login`
- `POST /api/v1/customer/auth/register` & `POST /api/v1/customer/auth/login` & `POST /api/v1/customer/auth/google`
- `POST /api/v1/superadmin/auth/login`

### Master Admin, HR, Suppliers, Rent & Institute Controls
- `GET /api/v1/admin/dashboard/overview`
- `GET/POST/PATCH/DELETE /api/v1/admin/staff` & `/admin/attendance`, `/admin/leaves`, `/admin/salaries` (filterable by `?vertical=` for all 9 verticals)
- `GET/POST/DELETE /api/v1/admin/branches`, `departments`, `designations`, `skills`, `roles`, `holidays`
- `GET/POST/DELETE /api/v1/admin/suppliers` & `GET/POST /api/v1/admin/purchases` (auto stock-in transaction)
- `GET/POST/PATCH /api/v1/admin/rent/records` & `/api/v1/admin/rent/complaints`
- `PATCH /api/v1/admin/events/bookings/:id/ops` (crew salary, material issue/return, add-ons, netProfit)
- `POST /api/v1/admin/plotting/bookings/:id/installment` (EMI/installment payment & auto-SOLD transition)
- `GET/POST /api/v1/admin/software/internships`, `POST /api/v1/admin/software/contracts`, `GET/POST /api/v1/admin/academy/tests`, `POST /api/v1/admin/academy/tests/:id/attempt`
- `GET/POST/PATCH/DELETE /api/v1/admin/other-companies` + `GET /api/v1/public/other-companies/:slug` + `POST /api/v1/public/other-companies/:slug/register`
- `GET/POST/PATCH /api/v1/admin/integrations/credentials` + `GET /api/v1/public/integrations/client-config` (PostgreSQL-backed `.env` & Integration Credentials Vault for Cloudflare, Cloudinary, Google OAuth, Razorpay, SMTP, MSG91, WhatsApp, and Redis; secrets automatically masked on read)
- `POST /api/v1/upload` & `POST /api/v1/upload/images` (reads Cloudflare credentials from DB Vault first, `.env` fallback)

### Parlour, Academy, Events, Plotting, Rent & Software
- `GET/POST/PATCH/DELETE /api/v1/admin/services`, `products`, `offers`, `coupons`, `customers`, `appointments`, `students`, `certificates`, `bills`
- `GET/POST/PATCH/DELETE /api/v1/events/catalog`, `bookings`, `productions`, `media`
- `GET/POST/PATCH/DELETE /api/v1/plotting/colonies`, `plots`, `bookings`
- `GET/POST/PATCH/DELETE /api/v1/rent/config`, `floors`, `leases`, `applications`, `electricity`
- `GET/POST/PATCH/DELETE /api/v1/software/services`, `projects`, `inquiries`

### Electronics & Solar (`/public/electronics/*` & `/admin/electronics/*`)
- `GET /api/v1/public/electronics/overview` & `GET /api/v1/public/electronics/products` (`search`, `brand`, `categoryId`, `isSolar`, `minPrice`, `maxPrice`, `sortBy`, `sortOrder`)
- `POST /api/v1/public/electronics/orders`, `POST /api/v1/public/electronics/repairs`, `POST /api/v1/public/electronics/solar-survey`
- `GET /api/v1/admin/electronics/summary`
- `GET/POST/PATCH/DELETE /api/v1/admin/electronics/categories`, `products`, `orders`, `repairs`, `solar`

### Building Construction (`/public/construction/*` & `/admin/construction/*`)
- `GET /api/v1/public/construction/overview`, `GET /api/v1/public/construction/estimate`, `POST /api/v1/public/construction/site-visit`
- `GET/POST/PATCH/DELETE /api/v1/admin/construction/projects`, `material-rates`, `site-visits`, `contractors`

### Photography & Videography (`/public/videography/*` & `/admin/videography/*`)
- `GET /api/v1/public/videography/overview`, `GET /api/v1/public/videography/availability`, `POST /api/v1/public/videography/bookings`
- `GET/POST/PATCH/DELETE /api/v1/admin/videography/packages`, `bookings`, `equipment`

### Car Booking & Fleet (`/public/car-booking/*` & `/admin/car-booking/*`)
- `GET /api/v1/public/car-booking/overview`, `GET /api/v1/public/car-booking/availability`, `POST /api/v1/public/car-booking/bookings`
- `GET/POST/PATCH/DELETE /api/v1/admin/car-booking/categories`, `vehicles`, `bookings`

### Unified Accounts, Expenses & 9-Vertical P&L
- `GET /api/v1/admin/accounts/pnl` — Consolidated Income, Collected, Expenses & Net Profit across all 9 verticals
- `GET/POST/DELETE /api/v1/admin/accounts/expenses` (`?vertical=&search=&from=&to=&sortBy=&sortOrder=`)

---

## 5. Development & Verification Commands

```bash
# 1. Push PostgreSQL schema & generate Prisma Client
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:push

# 2. Seed all 9 verticals & default accounts
npm --prefix backend run seed

# 3. Build & verify backend + E2E tests
npm --prefix backend run build
npm --prefix backend run test:e2e

# 4. Typecheck & run Next.js frontend (port 4000)
npm --prefix frontend run typecheck
npm --prefix frontend run dev

# 5. Start NestJS backend (port 5000)
npm --prefix backend run dev
```
