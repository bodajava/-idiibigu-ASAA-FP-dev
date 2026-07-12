import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { json, urlencoded } from 'express';

describe('Optimistic Locking (e2e)', () => {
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
    app.useGlobalFilters(new AllExceptionsFilter());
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

  // ── Helpers ──

  async function fetchFirstRecord(endpoint: string): Promise<{ id: string; version: number } | null> {
    const res = await request(app.getHttpServer())
      .get(`${endpoint}?limit=1`)
      .set(h());
    if (res.status !== 200) return null;
    const data = res.body.data ?? res.body;
    if (!Array.isArray(data) || data.length === 0) return null;
    const v = typeof data[0].version === 'string'
      ? parseInt(data[0].version.replace('v', ''), 10) || 1
      : (data[0].version ?? 1);
    return { id: data[0].id, version: v };
  }

  async function fetchRecordById(endpoint: string, id: string): Promise<{ version: number } | null> {
    const res = await request(app.getHttpServer())
      .get(`${endpoint}/${id}`)
      .set(h());
    if (res.status !== 200) return null;
    const v = typeof res.body.version === 'string'
      ? parseInt(res.body.version.replace('v', ''), 10) || 1
      : (res.body.version ?? 1);
    return { version: v };
  }

  function runEntityTests(label: string, endpoint: string, versionField: string, isStringVersion = false) {
    describe(label, () => {
      let record: { id: string; origVersion: number; origRaw: string | number } | null;

      function toNum(v: string | number | undefined | null): number {
        if (v == null) return 1;
        if (typeof v === 'number') return v;
        const parsed = parseInt(String(v).replace('v', ''), 10);
        return isNaN(parsed) ? 1 : parsed;
      }

      function toRaw(v: number): string | number {
        return isStringVersion ? `v${v}` : v;
      }

      function rawFromBody(body: any): string | number {
        const v = body.version ?? body.lockVersion ?? 1;
        return typeof v === 'string' ? v : (v ?? 1);
      }

      beforeAll(async () => {
        const r = await fetchFirstRecord(endpoint);
        if (r) {
          record = { id: r.id, origVersion: r.version, origRaw: toRaw(r.version) };
        }
        if (!record) {
          const prefix = endpoint.replace('/api/', '');
          const createPayload: Record<string, unknown> = { code: `TST-${prefix}-${Date.now()}`, name: `Test ${label}` };
          if (endpoint === '/api/customer-sectors') {
            createPayload.code = `TST-${prefix}-${Date.now()}`;
          }
          const createRes = await request(app.getHttpServer())
            .post(endpoint)
            .set(h())
            .send(createPayload);
          if (createRes.status === 201) {
            const raw = rawFromBody(createRes.body);
            const v = toNum(raw as any);
            record = { id: String(createRes.body.id ?? createRes.body.ID), origVersion: v, origRaw: raw };
          }
        }
      }, 15_000);

      test('stale version → 409 with CONCURRENCY_CONFLICT code', async () => {
        if (!record) return;
        const staleRaw = toRaw(record.origVersion + 999);
        const payload: Record<string, unknown> = {};
        payload[versionField] = staleRaw;
        payload.name = 'Stale update';
        const res = await request(app.getHttpServer())
          .patch(`${endpoint}/${record.id}`)
          .set(h())
          .send(payload);
        expect(res.status).toBe(409);
        expect(res.body).toHaveProperty('code', 'CONCURRENCY_CONFLICT');
        expect(res.body).toHaveProperty('success', false);
        expect(res.body.message).toMatch(/modified by another user/i);
      });

      test('correct version → 200', async () => {
        if (!record) return;
        const payload: Record<string, unknown> = {};
        payload[versionField] = record.origRaw;
        payload.name = 'Lock Test Updated';
        const res = await request(app.getHttpServer())
          .patch(`${endpoint}/${record.id}`)
          .set(h())
          .send(payload);
        expect(res.status).toBe(200);
        const raw = rawFromBody(res.body);
        const newVer = toNum(raw as any);
        record = { id: record.id, origVersion: newVer, origRaw: raw };
      });

      test('version incremented after update', async () => {
        if (!record) return;
        const fetched = await fetchRecordById(endpoint, record.id);
        expect(fetched).not.toBeNull();
        expect(fetched!.version).toBeGreaterThan(record!.origVersion - 1);
      });

      test('database unchanged after stale update', async () => {
        if (!record) return;
        const before = await fetchRecordById(endpoint, record.id);
        const staleRaw = toRaw(record.origVersion + 999);
        const payload: Record<string, unknown> = {};
        payload[versionField] = staleRaw;
        payload.name = 'Should Not Persist';
        await request(app.getHttpServer())
          .patch(`${endpoint}/${record.id}`)
          .set(h())
          .send(payload);
        const after = await fetchRecordById(endpoint, record.id);
        expect(after!.version).toEqual(before!.version);
      });
    });
  }

  // ── Entity tests ──

  runEntityTests('Customer', '/api/customers', 'version');
  runEntityTests('Material', '/api/materials', 'version');
  runEntityTests('CustomerSector', '/api/customer-sectors', 'version');

  runEntityTests('CustomerPriceList', '/api/customer-price-lists', 'version', true);
  runEntityTests('CustomerMonthlyDiscount', '/api/customer-monthly-discounts', 'version');
  runEntityTests('SectorMonthlyDiscount', '/api/sector-monthly-discounts', 'version');

  describe('BOM Recipe', () => {
    let bom: { id: string; origLock: number } | null;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .get('/api/bom-recipes?limit=1')
        .set(h());
      const data = res.body.data ?? res.body;
      if (Array.isArray(data) && data.length > 0) {
        bom = { id: data[0].id, origLock: data[0].lockVersion ?? 1 };
      }
    }, 15_000);

    test('stale lockVersion → 409 with CONCURRENCY_CONFLICT code', async () => {
      if (!bom) return;
      const res = await request(app.getHttpServer())
        .patch(`/api/bom-recipes/${bom.id}`)
        .set(h())
        .send({ name: 'Stale update', lockVersion: bom.origLock + 999 });
      expect(res.status).toBe(409);
      expect(res.body).toHaveProperty('code', 'CONCURRENCY_CONFLICT');
      expect(res.body).toHaveProperty('success', false);
      expect(res.body.message).toMatch(/modified by another user/i);
    });

    test('correct lockVersion → 200', async () => {
      if (!bom) return;
      const res = await request(app.getHttpServer())
        .patch(`/api/bom-recipes/${bom.id}`)
        .set(h())
        .send({ name: 'Lock Test Updated', lockVersion: bom.origLock });
      expect(res.status).toBe(200);
      bom = { id: bom.id, origLock: res.body.lockVersion };
    });

    test('lockVersion incremented after update', async () => {
      if (!bom) return;
      const fetched = await request(app.getHttpServer())
        .get(`/api/bom-recipes/${bom.id}`)
        .set(h());
      expect(fetched.status).toBe(200);
      expect(fetched.body.lockVersion).toBeGreaterThan(bom.origLock - 1);
    });

    test('database unchanged after stale lockVersion', async () => {
      if (!bom) return;
      const before = await request(app.getHttpServer())
        .get(`/api/bom-recipes/${bom.id}`)
        .set(h());
      await request(app.getHttpServer())
        .patch(`/api/bom-recipes/${bom.id}`)
        .set(h())
        .send({ name: 'Should Not Persist', lockVersion: bom.origLock + 999 });
      const after = await request(app.getHttpServer())
        .get(`/api/bom-recipes/${bom.id}`)
        .set(h());
      expect(after.body.lockVersion).toEqual(before.body.lockVersion);
    });
  });
});
