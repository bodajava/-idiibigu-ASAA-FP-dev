import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { json, urlencoded } from 'express';

describe('Pagination Safety (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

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
    await app.init();

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@idiibi.com', password: 'Admin@123456' });

    authToken = loginRes.body.accessToken;
  }, 30_000);

  afterAll(async () => {
    await app.close();
  });

  const h = (companyId = '1') => ({
    Authorization: `Bearer ${authToken}`,
    'x-company-id': companyId,
    'x-tenant-id': '1',
  });

  // ── Page/Limit validation (common PaginationDto used by many endpoints) ──

  describe('PaginationDto page/limit', () => {
    const ep = '/api/products';

    it('page omitted → default 1', async () => {
      const res = await request(app.getHttpServer()).get(ep).set(h());
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('page', 1);
    });

    it('page=abc → 400', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?page=abc`).set(h());
      expect(res.status).toBe(400);
    });

    it('page=0 → 400 (below @Min(1))', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?page=0`).set(h());
      expect(res.status).toBe(400);
    });

    it('limit omitted → default 10', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?page=1`).set(h());
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('limit', 10);
    });

    it('limit=abc → 400', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?limit=abc`).set(h());
      expect(res.status).toBe(400);
    });

    it('limit=0 → 400 (below @Min(1))', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?limit=0`).set(h());
      expect(res.status).toBe(400);
    });

    it('limit above max → 400 (above @Max(1000))', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?limit=1001`).set(h());
      expect(res.status).toBe(400);
    });
  });

  // ── periodMonth validation (production-plans) ──

  describe('periodMonth filter (production-plans)', () => {
    const ep = '/api/production-plans';

    it('periodMonth omitted → accepted', async () => {
      const res = await request(app.getHttpServer()).get(ep).set(h());
      expect(res.status).toBe(200);
    });

    it('periodMonth=1 → accepted', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?periodMonth=1`).set(h());
      expect(res.status).toBe(200);
    });

    it('periodMonth=abc → 400', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?periodMonth=abc`).set(h());
      expect(res.status).toBe(400);
    });

    it('periodMonth=0 → 400', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?periodMonth=0`).set(h());
      expect(res.status).toBe(400);
    });

    it('periodMonth=13 → 400', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?periodMonth=13`).set(h());
      expect(res.status).toBe(400);
    });
  });

  // ── fiscalYear validation (kpi-targets) ──

  describe('fiscalYear filter (kpi-targets)', () => {
    const ep = '/api/kpi-targets';

    it('fiscalYear omitted → accepted', async () => {
      const res = await request(app.getHttpServer()).get(ep).set(h());
      expect(res.status).toBe(200);
    });

    it('fiscalYear=2026 → accepted', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?fiscalYear=2026`).set(h());
      expect(res.status).toBe(200);
    });

    it('fiscalYear=abc → 400', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?fiscalYear=abc`).set(h());
      expect(res.status).toBe(400);
    });
  });

  // ── limit validation (exchange-rates DTO) ──

  describe('exchange-rates limit (typed DTO)', () => {
    const ep = '/api/exchange-rates';

    it('limit omitted → default 50', async () => {
      const res = await request(app.getHttpServer()).get(ep).set(h());
      expect(res.status).toBe(200);
    });

    it('limit=50 → accepted', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?limit=50`).set(h());
      expect(res.status).toBe(200);
    });

    it('limit=abc → 400', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?limit=abc`).set(h());
      expect(res.status).toBe(400);
    });

    it('limit=0 → 400', async () => {
      const res = await request(app.getHttpServer()).get(`${ep}?limit=0`).set(h());
      expect(res.status).toBe(400);
    });
  });

  // ── Import history PaginationDto ──

  describe('import history PaginationDto', () => {
    it('valid page/limit → 200', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/imports/history?page=1&limit=10')
        .set(h());
      expect(res.status).toBe(200);
    });

    it('page=abc → 400', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/imports/history?page=abc')
        .set(h());
      expect(res.status).toBe(400);
    });

    it('limit=0 → 400', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/imports/history?limit=0')
        .set(h());
      expect(res.status).toBe(400);
    });
  });

  // ── Import logs PaginationDto ──

  describe('import logs PaginationDto', () => {
    it('page=abc → 400', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/imports/jobs/1/logs?page=abc')
        .set(h());
      expect(res.status).toBe(400);
    });
  });

  // ── Scenarios comparison year validation ──

  describe('scenarios year validation', () => {
    const ep = '/api/scenarios/comparison';

    it('previousYear=abc → 400', async () => {
      const res = await request(app.getHttpServer())
        .get(`${ep}?previousYear=abc&currentYear=2026&scenarioId=1&productId=1`)
        .set(h());
      expect(res.status).toBe(400);
    });

    it('currentYear=xyz → 400', async () => {
      const res = await request(app.getHttpServer())
        .get(`${ep}?previousYear=2025&currentYear=xyz&scenarioId=1&productId=1`)
        .set(h());
      expect(res.status).toBe(400);
    });

    it('year out of range (1899) → 400', async () => {
      const res = await request(app.getHttpServer())
        .get(`${ep}?previousYear=1899&currentYear=2026&scenarioId=1&productId=1`)
        .set(h());
      expect(res.status).toBe(400);
    });

    it('year out of range (2101) → 400', async () => {
      const res = await request(app.getHttpServer())
        .get(`${ep}?previousYear=2025&currentYear=2101&scenarioId=1&productId=1`)
        .set(h());
      expect(res.status).toBe(400);
    });
  });

  // ── Reports year-comparison validation ──

  describe('reports year-comparison DTO', () => {
    it('currentYear omitted → 400 (required)', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/reports/year-comparison?previousYear=2025')
        .set(h());
      expect(res.status).toBe(400);
    });

    it('previousYear=abc → 400', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/reports/year-comparison?currentYear=2026&previousYear=abc')
        .set(h());
      expect(res.status).toBe(400);
    });
  });

  // ── getPaginationArgs defensive normalization (unit-level) ──

  describe('getPaginationArgs defensive normalization', () => {
    const { getPaginationArgs, ensureFiniteInt } = require('../src/common/utils/pagination.util');

    it('null/undefined page defaults to 1', () => {
      const r = getPaginationArgs({});
      expect(r.page).toBe(1);
      expect(r.limit).toBe(20);
      expect(r.skip).toBe(0);
    });

    it('NaN page normalizes to 1', () => {
      const r = getPaginationArgs({ page: NaN, limit: 10 });
      expect(r.page).toBe(1);
      expect(r.skip).toBe(0);
    });

    it('Infinity limit normalizes to 20', () => {
      const r = getPaginationArgs({ page: 1, limit: Infinity });
      expect(r.limit).toBe(20);
    });

    it('negative page normalizes to 1', () => {
      const r = getPaginationArgs({ page: -5, limit: 10 });
      expect(r.page).toBe(1);
    });

    it('ensureFiniteInt null returns default', () => {
      expect(ensureFiniteInt(null, 1, 12, 6)).toBe(6);
    });

    it('ensureFiniteInt NaN returns default', () => {
      expect(ensureFiniteInt(NaN, 1, 12, 6)).toBe(6);
    });

    it('ensureFiniteInt Infinity returns default', () => {
      expect(ensureFiniteInt(Infinity, 1, 12, 6)).toBe(6);
    });

    it('ensureFiniteInt valid value clamped to range', () => {
      expect(ensureFiniteInt(99, 1, 12, 6)).toBe(12);
      expect(ensureFiniteInt(5, 1, 12, 6)).toBe(5);
    });
  });
});
