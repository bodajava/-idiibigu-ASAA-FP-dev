import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { json, urlencoded } from 'express';
import { PrismaService } from '../src/prisma.service';

describe('Fiscal Period Lock (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let authToken: string;
  let testBudgetCycleId: bigint;
  let testForecastCycleId: bigint;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(json({ limit: '50mb' }));
    app.use(urlencoded({ extended: true, limit: '50mb' }));
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
    prisma = app.get(PrismaService);

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@idiibi.com', password: 'Admin@123456' });
    authToken = loginRes.body.accessToken;

    // Create self-contained test cycles
    const bc = await prisma.budgetCycle.create({
      data: {
        companyId: BigInt(1),
        name: 'FY26 Lock Test Budget',
        fiscalYear: 2026,
        status: 'draft',
      },
    });
    testBudgetCycleId = bc.id;

    const fc = await prisma.forecastCycle.create({
      data: {
        companyId: BigInt(1),
        name: 'FY26 Lock Test Forecast',
        fiscalYear: 2026,
        status: 'draft',
        basePeriod: new Date('2026-01-31'),
      },
    });
    testForecastCycleId = fc.id;
  }, 30_000);

  afterAll(async () => {
    // Cleanup
    if (testBudgetCycleId) {
      await prisma.budgetLine.deleteMany({ where: { budgetCycleId: testBudgetCycleId } });
      await prisma.budgetCycle.deleteMany({ where: { id: testBudgetCycleId } });
    }
    if (testForecastCycleId) {
      await prisma.forecastLine.deleteMany({ where: { forecastCycleId: testForecastCycleId } });
      await prisma.forecastCycle.deleteMany({ where: { id: testForecastCycleId } });
    }
    await app.close();
  });

  const h = (companyId = '1') => ({
    Authorization: `Bearer ${authToken}`,
    'x-company-id': companyId,
    'x-tenant-id': '1',
  });

  // ── Test: Unlocked period allows operations ──
  describe('Budget Cycle (unlocked period)', () => {
    it('GET /api/budgets returns 200', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/budgets?limit=1')
        .set(h());
      expect(res.status).toBe(200);
    });
  });

  // ── Test: Budget Cycle in locked period ──
  describe('Budget Cycle (locked period)', () => {
    beforeAll(async () => {
      // Lock the test budget cycle for fiscalYear 2026
      await prisma.budgetCycle.update({
        where: { id: testBudgetCycleId },
        data: { status: 'locked' },
      });
    });

    it('UPDATE budget cycle in locked period → 423', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/budgets/${testBudgetCycleId}`)
        .send({ name: 'Updated Name' })
        .set(h());
      expect(res.status).toBe(423);
      expect(res.body.code).toBe('FISCAL_PERIOD_LOCKED');
    });

    it('DELETE budget cycle in locked period → 423', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/budgets/${testBudgetCycleId}`)
        .set(h());
      expect(res.status).toBe(423);
      expect(res.body.code).toBe('FISCAL_PERIOD_LOCKED');
    });

    it('GET budget cycle in locked period → 200 (read allowed)', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/budgets/${testBudgetCycleId}`)
        .set(h());
      expect(res.status).toBe(200);
    });
  });

  // ── Test: Standard error envelope ──
  describe('Error envelope', () => {
    beforeAll(async () => {
      await prisma.budgetCycle.update({
        where: { id: testBudgetCycleId },
        data: { status: 'locked' },
      });
    });

    it('returns success=false, code, and message', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/budgets/${testBudgetCycleId}`)
        .send({ name: 'Test' })
        .set(h());
      expect(res.status).toBe(423);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe('FISCAL_PERIOD_LOCKED');
      expect(res.body.message).toBeTruthy();
    });
  });

  // ── Test: Database unchanged after blocked write ──
  describe('Database unchanged after blocked write', () => {
    it('budget cycle name did not change after blocked update', async () => {
      const before = await prisma.budgetCycle.findUnique({
        where: { id: testBudgetCycleId },
      });
      expect(before?.name).toBe('FY26 Lock Test Budget');
    });
  });

  // ── Test: Company isolation ──
  describe('Company isolation', () => {
    it('different company is not blocked', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/budgets?limit=1')
        .set(h('2'));
      expect(res.status).toBe(200);
    });
  });

  // ── Test: Forecast Cycle in locked period ──
  describe('Forecast Cycle (locked period)', () => {
    it('UPDATE forecast cycle in locked period → 423', async () => {
      await prisma.budgetCycle.update({
        where: { id: testBudgetCycleId },
        data: { status: 'locked' },
      });

      const res = await request(app.getHttpServer())
        .patch(`/api/forecasts/${testForecastCycleId}`)
        .send({ name: 'Hacked Name' })
        .set(h());
      expect(res.status).toBe(423);
      expect(res.body.code).toBe('FISCAL_PERIOD_LOCKED');
    });
  });
});
