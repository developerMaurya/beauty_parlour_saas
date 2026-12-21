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

  it('Admin Auth + Master Dashboard + Complete Rebuilt Parlour Admin Flow (Services, Offers, Products, Inline Customer Sell, Bills & Inquiries)', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/admin/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'admin@gmail.com', password: 'admin@123' })
      .expect(201);
    expect(loginRes.body.success).toBe(true);
    const adminToken = loginRes.body.data.accessToken;
    expect(adminToken).toBeTruthy();

    // Refresh token verification
    const refRes = await request(app.getHttpServer())
      .post('/api/v1/admin/auth/refresh')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ refreshToken: loginRes.body.data.refreshToken })
      .expect(201);
    expect(refRes.body.data.accessToken).toBeTruthy();

    // Master Dashboard & Parlour Dashboard
    const ov = await request(app.getHttpServer())
      .get('/api/v1/admin/dashboard/overview')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(ov.body.data?.stats).toBeTruthy();

    const pDash = await request(app.getHttpServer())
      .get('/api/v1/admin/parlour/dashboard')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(typeof pDash.body.data?.stats?.servicesCount).toBe('number');
    expect(typeof pDash.body.data?.stats?.packagesCount).toBe('number');

    // 1. Dynamic Categories CRUD -> Services CRUD -> Package bundling multi-services, features & options
    const createdCat = await request(app.getHttpServer())
      .post('/api/v1/admin/parlour/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: `E2E Category ${Date.now()}`, description: 'Dynamic test category', sortOrder: 1 })
      .expect(201);
    const catId = createdCat.body.data.id;

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/parlour/categories/${catId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'inactive' })
      .expect(200);

    const createdSrv = await request(app.getHttpServer())
      .post('/api/v1/admin/parlour/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'E2E Luxury Bridal Makeup',
        categoryId: catId,
        price: 0, // optional price test
        features: ['HD Airbrush', 'Single-Use Kit'],
        imageUrl: 'https://example.com/bridal.jpg',
        options: [
          { name: 'HD Bridal', price: 12000, durationMinutes: 120 },
          { name: 'Airbrush Bridal', price: 18000, durationMinutes: 150 },
        ],
      })
      .expect(201);
    const srvId = createdSrv.body.data.id;
    expect(createdSrv.body.data?.options?.length).toBe(2);

    const createdPkg = await request(app.getHttpServer())
      .post('/api/v1/admin/parlour/packages')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'E2E Maharani Plan',
        description: 'Complete bridal transformation plan',
        price: 0, // optional price
        features: ['Free Bridal Trial', 'Draping Included'],
        serviceIds: [srvId],
        priceOptions: [{ name: 'Silver', price: 15000, durationMinutes: 180 }],
      })
      .expect(201);
    const pkgId = createdPkg.body.data.id;
    expect(createdPkg.body.data?.serviceIds).toContain(srvId);
    expect(createdPkg.body.data?.includedServices?.length).toBe(1);
    expect(createdPkg.body.data?.priceOptions?.length).toBe(1);

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/parlour/packages/${pkgId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'inactive', price: 21000 })
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/parlour/services/${srvId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'inactive', price: 9999, options: [{ name: 'HD Bridal Updated', price: 12500 }] })
      .expect(200);

    await request(app.getHttpServer())
      .delete(`/api/v1/admin/parlour/packages/${pkgId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/parlour/services/${srvId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/parlour/categories/${catId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // 2. Create, Verify Expiry & Delete Parlour Offer (No Coupons)
    const pastOffer = await request(app.getHttpServer())
      .post('/api/v1/admin/parlour/offers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'E2E Date-Expired Offer',
        serviceName: 'Bridal Studio',
        discountType: 'percentage',
        discountValue: 20,
        validFrom: '2025-01-01',
        validUntil: '2025-01-10',
      })
      .expect(201);
    expect(pastOffer.body.data?.isExpired).toBe(true);
    expect(pastOffer.body.data?.effectiveStatus).toBe('expired');

    await request(app.getHttpServer())
      .delete(`/api/v1/admin/parlour/offers/${pastOffer.body.data.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // 3. Create Product -> POS Sell with Inline New Customer + Partial Payment -> Collect Balance -> Delete Test Data
    const createdProd = await request(app.getHttpServer())
      .post('/api/v1/admin/parlour/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'E2E Silk Serum', sellingPrice: 1000, stockQuantity: 5 })
      .expect(201);
    const prodId = createdProd.body.data.id;

    const saleRes = await request(app.getHttpServer())
      .post('/api/v1/admin/parlour/sell')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        newCustomer: { name: 'E2E Buyer', phone: `99${Date.now().toString().slice(-8)}` },
        items: [{ itemType: 'product', itemId: prodId, name: 'E2E Silk Serum', quantity: 2, unitPrice: 1000 }],
        paidAmount: 800,
        paymentMethod: 'UPI',
      })
      .expect(201);
    const bill = saleRes.body.data;
    expect(bill.grandTotal).toBe(2000);
    expect(bill.paidAmount).toBe(800);
    expect(bill.balanceAmount).toBe(1200);
    expect(bill.paymentStatus).toBe('partial');

    const payRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/parlour/bills/${bill.id}/payment`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ addAmount: 1200, paymentMethod: 'Cash' })
      .expect(200);
    expect(payRes.body.data.paymentStatus).toBe('paid');
    expect(payRes.body.data.balanceAmount).toBe(0);

    await request(app.getHttpServer())
      .delete(`/api/v1/admin/parlour/bills/${bill.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    if (bill.customerId) {
      await request(app.getHttpServer())
        .delete(`/api/v1/admin/parlour/customers/${bill.customerId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    }
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/parlour/products/${prodId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // 4. Create, Update & Delete Parlour Inquiry
    const inqRes = await request(app.getHttpServer())
      .post('/api/v1/admin/parlour/inquiries')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ customerName: 'E2E Lead', customerPhone: '9876543211', serviceName: 'Bridal Inquiry' })
      .expect(201);
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/parlour/inquiries/${inqRes.body.data.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'CONTACTED' })
      .expect(200);
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/parlour/inquiries/${inqRes.body.data.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // 5. Parlour Gallery CRUD (Photo & Video)
    const galRes = await request(app.getHttpServer())
      .post('/api/v1/admin/parlour/gallery')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ mediaType: 'PHOTO', title: 'E2E Gallery', category: 'Bridal', url: 'https://example.com/gal.jpg' })
      .expect(201);
    expect(galRes.body.data?.id).toBeTruthy();
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/parlour/gallery/${galRes.body.data.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Public endpoints stay healthy
    for (const pep of [
      '/api/v1/public/electronics/overview?search=Solar',
      '/api/v1/public/construction/overview',
      '/api/v1/public/videography/overview',
      '/api/v1/public/car-booking/overview',
    ]) {
      const r = await request(app.getHttpServer())
        .get(pep)
        .set('x-tenant-slug', 'blossom-salon')
        .expect(200);
      expect(r.body.success).toBe(true);
    }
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
