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

  it('POST /api/v1/staff/auth/login logs in RB Software staff (aman@rbsoftware.in)', async () => {
    const pwd = process.env.SEED_DEFAULT_PASSWORD || 'Admin@123';
    const res = await request(app.getHttpServer())
      .post('/api/v1/staff/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'aman@rbsoftware.in', password: pwd })
      .expect(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.user.businessVertical).toBe('SOFTWARE');

    const token = res.body.data.accessToken;
    const swDash = await request(app.getHttpServer())
      .get('/api/v1/staff/dashboard/software')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(swDash.body.success).toBe(true);
    expect(Array.isArray(swDash.body.data.sprintTasks)).toBe(true);
  });

  it('POST /api/v1/staff/auth/login logs in Beauty Parlour staff (priya@blossomsalon.com) with BEAUTY vertical & rejects vertical mismatch', async () => {
    const pwd = process.env.SEED_DEFAULT_PASSWORD || 'Admin@123';
    const res = await request(app.getHttpServer())
      .post('/api/v1/staff/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'priya@blossomsalon.com', password: pwd, vertical: 'BEAUTY' })
      .expect(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.businessVertical).toBe('BEAUTY');

    await request(app.getHttpServer())
      .post('/api/v1/staff/auth/login')
      .set('x-tenant-slug', 'blossom-salon')
      .send({ email: 'aman@rbsoftware.in', password: pwd, vertical: 'BEAUTY' })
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

    const ov = await request(app.getHttpServer())
      .get('/api/v1/admin/dashboard/overview')
      .set('Authorization', `Bearer ${res.body.data.accessToken}`)
      .expect(200);
    expect(ov.body.success).toBe(true);

    const token = res.body.data.accessToken;
    const masterEndpoints = [
      '/api/v1/admin/master-settings',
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
