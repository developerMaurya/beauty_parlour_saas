import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

jest.setTimeout(30000);

describe('Kashi SaaS Enterprise API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health should verify PostgreSQL + NestJS health', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.database.status).toBe('connected');
    expect(res.body.data.database.engine).toBe('postgresql');
  });

  it('GET /api/v1/public/website returns seeded tenant catalog', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/public/website')
      .set('x-tenant-slug', 'blossom-salon')
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tenant.slug).toBe('blossom-salon');
    expect(res.body.data.services.length).toBeGreaterThan(0);
  });

  it('GET /api/v1/events/catalog returns Jay Gurudev events & packages', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/events/catalog')
      .set('x-tenant-slug', 'blossom-salon')
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('POST /api/v1/public/coupons/validate validates promo code KASHI20', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/public/coupons/validate')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ code: 'KASHI20', amount: 5000 })
      .expect(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.valid).toBe(true);
    expect(res.body.data.discountAmount).toBe(1000);
  });

  it('GET /api/v1/admin/dashboard/overview blocks unauthenticated callers (401)', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/dashboard/overview').expect(401);
  });

  it('Employee/Staff standalone portal is disabled (404 on /staff/auth/login & 403 on unified staff login)', async () => {
    const pwd = process.env.SEED_DEFAULT_PASSWORD || 'Admin@123';
    await request(app.getHttpServer())
      .post('/api/v1/staff/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'aman@rbsoftware.in', password: pwd })
      .expect(404);

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'priya@blossomsalon.com', password: pwd })
      .expect(403);
  });

  it('POST /api/v1/admin/auth/login logs in Owner Admin & accesses overview', async () => {
    const pwd = process.env.SEED_DEFAULT_PASSWORD || 'Admin@123';
    const res = await request(app.getHttpServer())
      .post('/api/v1/admin/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'admin@blossomsalon.com', password: pwd })
      .expect(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTruthy();

    const ref = await request(app.getHttpServer())
      .post('/api/v1/admin/auth/refresh')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ refreshToken: res.body.data.refreshToken })
      .expect(201);
    expect(ref.body.data.accessToken).toBeTruthy();

    const ov = await request(app.getHttpServer())
      .get('/api/v1/admin/dashboard/overview')
      .set('Authorization', `Bearer ${res.body.data.accessToken}`)
      .expect(200);
    expect(ov.body.success).toBe(true);

    const token = res.body.data.accessToken;
    const masterEndpoints = [
      '/api/v1/admin/master-settings',
      '/api/v1/admin/other-companies',
      '/api/v1/public/other-companies',
      '/api/v1/admin/users',
      '/api/v1/admin/slots',
      '/api/v1/admin/offers',
      '/api/v1/admin/coupons',
      '/api/v1/admin/dashboard/assigned-products',
      '/api/v1/admin/students',
      '/api/v1/admin/certificates',
      '/api/v1/admin/student-attendance',
      '/api/v1/admin/student-leaves',
      '/api/v1/admin/attendance',
      '/api/v1/admin/leaves',
      '/api/v1/admin/salaries',
      '/api/v1/events/media',
    ];
    for (const ep of masterEndpoints) {
      const r = await request(app.getHttpServer())
        .get(ep)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      expect(r.body.success).toBe(true);
    }

    // Verify seeded admin@gmail.com / admin@123 DB credentials & overview access
    const gmailLogin = await request(app.getHttpServer())
      .post('/api/v1/admin/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'admin@gmail.com', password: 'admin@123' })
      .expect(201);
    expect(gmailLogin.body.success).toBe(true);
    expect(gmailLogin.body.data.user.email).toBe('admin@gmail.com');
    const gmailOv = await request(app.getHttpServer())
      .get('/api/v1/admin/dashboard/overview')
      .set('Authorization', `Bearer ${gmailLogin.body.data.accessToken}`)
      .expect(200);
    expect(gmailOv.body.data?.stats).toBeTruthy();

    // Verify unified login (/api/v1/auth/login) and admin registration (/api/v1/admin/auth/register)
    const unifiedRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'admin@gmail.com', password: 'admin@123' })
      .expect(201);
    expect(unifiedRes.body.data.accessToken).toBeTruthy();
    expect(unifiedRes.body.data.user.userType).toBe('ADMIN');

    const regEmail = `newadmin.${Date.now()}@gmail.com`;
    const regRes = await request(app.getHttpServer())
      .post('/api/v1/admin/auth/register')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ name: 'New Test Admin', phone: `98${Date.now().toString().slice(-8)}`, email: regEmail, password: 'Password@123' })
      .expect(201);
    expect(regRes.body.success).toBe(true);
    expect(regRes.body.data.accessToken).toBeTruthy();
    expect(regRes.body.data.user.email).toBe(regEmail.toLowerCase());

    // Verify Make Website company creation + custom registration endpoint + cleanup
    const compRes = await request(app.getHttpServer())
      .post('/api/v1/admin/other-companies')
      .set('Authorization', `Bearer ${gmailLogin.body.data.accessToken}`)
      .send({
        companyName: 'Test Electric Company E2E',
        category: 'Electric & Utility',
        registrationEnabled: true,
        registrationTabLabel: 'Electric Registration',
        aboutTitle: 'About Test Electric',
        servicesOffered: [{ id: 's1', name: 'New Connection', price: '999', description: 'Meter setup', image: 'https://example.com/meter.jpg' }],
      })
      .expect(201);
    const createdComp = compRes.body.data;
    expect(createdComp?.slug).toBeTruthy();

    await request(app.getHttpServer())
      .post(`/api/v1/public/other-companies/${createdComp.slug}/register`)
      .set('x-tenant-slug', 'blossom-salon')
      .send({ name: 'Ramesh Test', phone: '9876540000', registrationType: 'Electric Registration' })
      .expect(201);

    await request(app.getHttpServer())
      .delete(`/api/v1/admin/other-companies/${createdComp.id}`)
      .set('Authorization', `Bearer ${gmailLogin.body.data.accessToken}`)
      .expect(200);

    // Verify Vertical HR filters & Plotting + Office Rent + Bijli Config endpoints
    for (const vep of [
      '/api/v1/admin/attendance?vertical=SOFTWARE',
      '/api/v1/admin/leaves?vertical=SOFTWARE',
      '/api/v1/admin/salaries?vertical=SOFTWARE',
      '/api/v1/software/services',
      '/api/v1/software/projects',
      '/api/v1/plotting/colonies',
      '/api/v1/plotting/bookings',
      '/api/v1/rent/config',
      '/api/v1/rent/floors',
      '/api/v1/rent/leases',
      '/api/v1/rent/applications',
      '/api/v1/admin/branches',
      '/api/v1/admin/departments',
      '/api/v1/admin/designations',
      '/api/v1/admin/skills',
      '/api/v1/admin/roles',
      '/api/v1/admin/holidays',
      '/api/v1/events/bookings',
      '/api/v1/events/productions',
      '/api/v1/admin/electronics/summary',
      '/api/v1/admin/electronics/products?search=Luminous&sortBy=onlinePrice&sortOrder=asc',
      '/api/v1/admin/electronics/orders',
      '/api/v1/admin/electronics/repairs',
      '/api/v1/admin/electronics/solar',
      '/api/v1/admin/construction/projects',
      '/api/v1/admin/construction/material-rates',
      '/api/v1/admin/construction/site-visits',
      '/api/v1/admin/construction/contractors',
      '/api/v1/admin/videography/packages',
      '/api/v1/admin/videography/bookings',
      '/api/v1/admin/videography/equipment',
      '/api/v1/admin/car-booking/categories',
      '/api/v1/admin/car-booking/vehicles',
      '/api/v1/admin/car-booking/bookings',
      '/api/v1/admin/accounts/pnl',
      '/api/v1/admin/accounts/expenses',
      '/api/v1/admin/suppliers',
      '/api/v1/admin/purchases',
      '/api/v1/admin/rent/records',
      '/api/v1/admin/rent/complaints',
      '/api/v1/admin/software/internships',
      '/api/v1/admin/academy/tests',
    ]) {
      const r = await request(app.getHttpServer())
        .get(vep)
        .set('Authorization', `Bearer ${gmailLogin.body.data.accessToken}`)
        .expect(200);
      expect(r.body.success).toBe(true);
    }

    // Verify public storefronts for Electronics, Construction, Videography, Car Booking
    for (const pep of [
      '/api/v1/public/electronics/overview?search=Solar',
      '/api/v1/public/construction/overview',
      '/api/v1/public/construction/estimate?builtUpAreaSqFt=1500&floorsCount=2',
      '/api/v1/public/videography/overview',
      '/api/v1/public/videography/availability?eventDate=2026-12-18',
      '/api/v1/public/car-booking/overview',
      '/api/v1/public/car-booking/availability?eventDate=2026-12-18',
    ]) {
      const r = await request(app.getHttpServer())
        .get(pep)
        .set('x-tenant-slug', 'blossom-salon')
        .expect(200);
      expect(r.body.success).toBe(true);
    }

    // Verify PostgreSQL pagination, search & sort metadata across core & vertical list APIs
    const pagedCustomers = await request(app.getHttpServer())
      .get('/api/v1/admin/customers?page=1&limit=2&sortBy=name&sortOrder=asc')
      .set('Authorization', `Bearer ${gmailLogin.body.data.accessToken}`)
      .expect(200);
    expect(pagedCustomers.body.success).toBe(true);
    expect(Array.isArray(pagedCustomers.body.data)).toBe(true);
    expect(pagedCustomers.body.meta?.page).toBe(1);
    expect(pagedCustomers.body.meta?.limit).toBe(2);
    expect(typeof pagedCustomers.body.meta?.total).toBe('number');

    const pagedElec = await request(app.getHttpServer())
      .get('/api/v1/admin/electronics/products?page=1&limit=2&search=Solar')
      .set('Authorization', `Bearer ${gmailLogin.body.data.accessToken}`)
      .expect(200);
    expect(pagedElec.body.success).toBe(true);
    expect(pagedElec.body.meta?.page).toBe(1);
    expect(pagedElec.body.meta?.limit).toBe(2);

    // Verify dynamic DB CRUD (POST -> PATCH -> DELETE) on Electronics Product
    const adminToken = gmailLogin.body.data.accessToken;
    const createdSku = await request(app.getHttpServer())
      .post('/api/v1/admin/electronics/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'E2E Test Inverter 900VA', brand: 'Microtek', shopPrice: 8500, onlinePrice: 8900, stockQty: 5 })
      .expect(201);
    expect(createdSku.body.data?.id).toBeTruthy();

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/electronics/products/${createdSku.body.data.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ stockQty: 9 })
      .expect(200);

    await request(app.getHttpServer())
      .delete(`/api/v1/admin/electronics/products/${createdSku.body.data.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Verify Cross-Vertical P&L reports live revenue/expenses for all 9 verticals
    const pnl = await request(app.getHttpServer())
      .get('/api/v1/admin/accounts/pnl')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(Array.isArray(pnl.body.data?.verticals)).toBe(true);
    expect(pnl.body.data.verticals.length).toBe(9);

    // Verify Env & Credentials Vault (Admin Form -> PostgreSQL -> Masked Response)
    const savedCreds = await request(app.getHttpServer())
      .patch('/api/v1/admin/integrations/credentials')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        appUrl: 'http://localhost:5000',
        smtpHost: 'smtp.kashiservice.in',
        smtpPort: '587',
        razorpayKeyId: 'rzp_test_kashi_demo',
        razorpayKeySecret: 'secret_kashi_9876',
      })
      .expect(200);
    expect(savedCreds.body.success).toBe(true);
    expect(savedCreds.body.data?.razorpayKeySecret).toBe('••••9876');
    expect(savedCreds.body.data?.hasRazorpaySecret).toBe(true);

    const fetchedCreds = await request(app.getHttpServer())
      .get('/api/v1/admin/integrations/credentials')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(fetchedCreds.body.data?.smtpHost).toBe('smtp.kashiservice.in');

    await request(app.getHttpServer())
      .get('/api/v1/public/integrations/client-config')
      .set('x-tenant-slug', 'blossom-salon')
      .expect(200);
  });

  it('POST /api/v1/student/auth/login logs in Tech Intern & Beauty Academy student separately', async () => {
    const pwd = process.env.SEED_DEFAULT_PASSWORD || 'Admin@123';
    const swRes = await request(app.getHttpServer())
      .post('/api/v1/student/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'aarav.intern@rbsoftware.in', password: pwd, vertical: 'SOFTWARE' })
      .expect(201);
    expect(swRes.body.success).toBe(true);
    expect(swRes.body.data.user.userType).toBe('STUDENT');

    const bpRes = await request(app.getHttpServer())
      .post('/api/v1/student/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'neha.student@goldenbeauty.in', password: pwd, vertical: 'PARLOUR' })
      .expect(201);
    expect(bpRes.body.success).toBe(true);
    expect(bpRes.body.data.user.userType).toBe('STUDENT');
  });

  it('POST /api/v1/customer/auth/login returns user & accessToken for VIP client', async () => {
    const pwd = process.env.SEED_DEFAULT_PASSWORD || 'Admin@123';
    const res = await request(app.getHttpServer())
      .post('/api/v1/customer/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'meera.kapoor@example.com', password: pwd })
      .expect(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.user.role).toBe('CUSTOMER');
  });
});
