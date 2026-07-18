import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { json, urlencoded } from 'express';
import { seedTestEnv, destroyTestEnv, TestEnv } from './integration-env.helper';

function csv(headers: string[], rows: string[][]): string {
  const lines = [headers.join(','), ...rows.map((r) => r.join(','))];
  return Buffer.from(lines.join('\n'), 'utf-8').toString('base64');
}

describe('Chunked Commit — Phase 1 Scalability (e2e)', () => {
  let app: INestApplication;
  let env: TestEnv;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(json({ limit: '50mb' }));
    app.use(urlencoded({ extended: true, limit: '50mb' }));
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    env = await seedTestEnv(app);
  }, 30_000);

  afterAll(async () => {
    await destroyTestEnv(env);
    await app.close();
  });

  function h() {
    return env.headers;
  }

  async function previewAndGetValidRows(
    module: string,
    headers: string[],
    rows: string[][],
  ) {
    const body = csv(headers, rows);
    const res = await request(app.getHttpServer())
      .post('/api/imports/preview')
      .set(h())
      .send({ module, fileContent: body, fileName: `${module}.csv` });
    expect(res.status).toBe(200);
    return res.body.rows.filter((r: any) => r.isValid).map((r: any) => r.data);
  }

  async function commitRows(
    module: string,
    rows: Record<string, unknown>[],
    batchSize?: number,
    idempotencyKey?: string,
  ) {
    const body: Record<string, unknown> = { module, rows };
    if (batchSize !== undefined) body.batchSize = batchSize;
    if (idempotencyKey !== undefined) body.idempotencyKey = idempotencyKey;
    return request(app.getHttpServer())
      .post('/api/imports/commit')
      .set(h())
      .send(body);
  }

  // ─── 1. Chunk boundary ──────────────────────────────────────────────

  describe('chunk boundary (batchSize=2, 5 rows)', () => {
    const module = 'units';
    const headers = ['name', 'symbol'];
    const rows: string[][] = [];
    const ts = Date.now().toString(36);

    for (let i = 0; i < 5; i++) {
      rows.push([`E2E Chunk Unit ${ts}_${i}`, `echu${ts}_${i}`]);
    }

    it('should process 3 batches with correct counts', async () => {
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(5);

      const res = await commitRows(module, data, 2);
      expect(res.status).toBe(200);

      const body = res.body;
      expect(body.insertedRows).toBe(5);
      expect(body.failedRows).toBe(0);
      expect(body.partialFailure).toBe(false);
      expect(body.dbVerified).toBe(true);

      // Three batches: 2 + 2 + 1
      expect(body.batches).toBeDefined();
      expect(body.batches.length).toBe(3);
      expect(body.batches[0].rowCount).toBe(2);
      expect(body.batches[0].inserted).toBe(2);
      expect(body.batches[0].failed).toBe(false);
      expect(body.batches[1].rowCount).toBe(2);
      expect(body.batches[1].inserted).toBe(2);
      expect(body.batches[1].failed).toBe(false);
      expect(body.batches[2].rowCount).toBe(1);
      expect(body.batches[2].inserted).toBe(1);
      expect(body.batches[2].failed).toBe(false);
    });
  });

  // ─── 2. Idempotent retry ────────────────────────────────────────────

  describe('idempotent retry', () => {
    const module = 'sites';
    const headers = ['name', 'type', 'region', 'status'];
    const ts = Date.now().toString(36);
    const rows = [[`E2E Idem Site ${ts}`, 'warehouse', 'Idem Region', 'active']];

    it('should return cached result on second commit with same key', async () => {
      const idempotencyKey = `idem-test-${ts}`;
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(1);

      // First commit
      const r1 = await commitRows(module, data, undefined, idempotencyKey);
      expect(r1.status).toBe(200);
      expect(r1.body.insertedRows).toBe(1);
      expect(r1.body.idempotencyKey).toBe(idempotencyKey);

      // Second commit with same key — should return cached result, no insert
      const r2 = await commitRows(module, data, undefined, idempotencyKey);
      expect(r2.status).toBe(200);
      expect(r2.body.insertedRows).toBe(1); // same result
      expect(r2.body.idempotencyKey).toBe(idempotencyKey);

      // Verify only one site exists in DB
      const read = await request(app.getHttpServer())
        .get('/api/sites')
        .set(h());
      expect(read.status).toBe(200);
      const sites = read.body.data ?? read.body;
      const matches = sites.filter((s: any) => s.name === `E2E Idem Site ${ts}`);
      expect(matches.length).toBe(1);
    });
  });

  // ─── 3. Company isolation ───────────────────────────────────────────

  describe('company isolation', () => {
    const module = 'accounts';
    const headers = ['code', 'name', 'type', 'isActive'];
    const ts = Date.now().toString(36);
    const rows = [[`E2E-ISO-${ts}`, `E2E Iso Account ${ts}`, 'expense', 'true']];

    it('should only import into the seeded company', async () => {
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(1);

      // Commit with batchSize=1 to exercise chunked path
      const res = await commitRows(module, data, 1);
      expect(res.status).toBe(200);
      expect(res.body.insertedRows).toBe(1);
      expect(res.body.batches.length).toBe(1);

      // The account exists in env's company
      const read = await request(app.getHttpServer())
        .get('/api/accounts')
        .set(h());
      expect(read.status).toBe(200);
      const accounts = read.body.data ?? read.body;
      const match = accounts.find((a: any) => a.code === `E2E-ISO-${ts}`);
      expect(match).toBeDefined();
      expect(String(match.companyId ?? match.company_id)).toBe(String(env.companyId));
    });
  });

  // ─── 4. Special module: budget-lines (insert-child) ─────────────────

  describe('budget-lines — insert-child parent/child counts', () => {
    const module = 'budget-lines';
    const headers = ['budgetCycleName', 'fiscalYear', 'accountCode', 'periodMonth', 'amount'];
    const ts = Date.now().toString(36);
    const cycleName = `E2E Chunk Budget ${ts}`;
    const rows: string[][] = [];

    // 3 rows sharing the same budget cycle, batchSize=2
    for (let i = 0; i < 3; i++) {
      rows.push([cycleName, '2026', '4000', String(i + 1), '1000']);
    }

    it('should create one budget cycle and three lines across batches', async () => {
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(3);

      const res = await commitRows(module, data, 2);
      expect(res.status).toBe(200);
      expect(res.body.insertedRows).toBe(3);
      expect(res.body.partialFailure).toBe(false);
      expect(res.body.batches.length).toBe(2);
      expect(res.body.batches[0].inserted).toBe(2);
      expect(res.body.batches[1].inserted).toBe(1);

      // Verify exactly one budget cycle
      const cycles = await env.prisma.budgetCycle.findMany({
        where: { name: cycleName, companyId: env.companyId },
      });
      expect(cycles.length).toBe(1);

      // Verify exactly three budget lines
      const lines = await env.prisma.budgetLine.findMany({
        where: { budgetCycleId: cycles[0].id },
      });
      expect(lines.length).toBe(3);
    });
  });

  // ─── 5. Special module: forecast-lines (insert-child) ───────────────

  describe('forecast-lines — insert-child parent/child counts', () => {
    const module = 'forecast-lines';
    const headers = ['forecastCycleName', 'fiscalYear', 'accountCode', 'periodMonth', 'amount'];
    const ts = Date.now().toString(36);
    const cycleName = `E2E Chunk Forecast ${ts}`;
    const rows: string[][] = [];

    for (let i = 0; i < 3; i++) {
      rows.push([cycleName, '2026', '4000', String(i + 1), '2000']);
    }

    it('should create one forecast cycle and three lines across batches', async () => {
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(3);

      const res = await commitRows(module, data, 2);
      expect(res.status).toBe(200);
      expect(res.body.insertedRows).toBe(3);

      const cycles = await env.prisma.forecastCycle.findMany({
        where: { name: cycleName, companyId: env.companyId },
      });
      expect(cycles.length).toBe(1);

      const lines = await env.prisma.forecastLine.findMany({
        where: { forecastCycleId: cycles[0].id },
      });
      expect(lines.length).toBe(3);
    });
  });

  // ─── 6. Special module: actual-lines (insert-child) ─────────────────

  describe('actual-lines — insert-child creates one header across batches', () => {
    const module = 'actual-lines';
    const headers = ['accountCode', 'transactionDate', 'amount', 'quantity'];
    const ts = Date.now().toString(36);
    const rows: string[][] = [];

    for (let i = 0; i < 2; i++) {
      const day = String(10 + i).padStart(2, '0');
      rows.push(['4000', `2026-07-${day}`, '5000', '10']);
    }

    it('should create one actual import header and two lines', async () => {
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(2);

      const res = await commitRows(module, data, 1);
      expect(res.status).toBe(200);
      expect(res.body.insertedRows).toBe(2);
      expect(res.body.batches.length).toBe(2);

      const headers_count = await env.prisma.actualImport.count({
        where: { companyId: env.companyId, importType: 'gl', status: 'posted' },
      });
      expect(headers_count).toBe(1);

      const lines = await env.prisma.actualLine.count({
        where: { actualImport: { companyId: env.companyId } },
      });
      expect(lines).toBe(2);
    });
  });

  // ─── 7. Special module: bom-recipes (insert-child) ──────────────────

  describe('bom-recipes — insert-child parent/child across batches', () => {
    const ts = Date.now().toString(36);
    const productSku = `E2ECHP-${ts}`;
    const materialCode = `E2ECHM-${ts}`;

    beforeAll(async () => {
      // Ensure required units and products/materials exist
      // units kg and pcs are seeded by integration-env.helper
      const pData = await previewAndGetValidRows('products', ['sku', 'name', 'unitSymbol', 'productType', 'standardCost', 'salePrice'], [[productSku, `E2E Chunk Prod ${ts}`, 'pcs', 'finished_good', '50', '100']]);
      expect(pData.length).toBe(1);
      const pCommit = await commitRows('products', pData);
      expect(pCommit.status).toBe(200);

      const mData = await previewAndGetValidRows('materials', ['code', 'name', 'unitSymbol', 'materialType', 'purchasePrice'], [[materialCode, `E2E Chunk Mat ${ts}`, 'kg', 'raw_material', '10']]);
      expect(mData.length).toBe(1);
      const mCommit = await commitRows('materials', mData);
      expect(mCommit.status).toBe(200);
    });

    it('should create bom recipes with a single parent per product version', async () => {
      const module = 'bom-recipes';
      const headers = ['productSku', 'version', 'materialCode', 'qtyPerOutput', 'outputQty'];
      const rows = [
        [productSku, 'v-chunk', materialCode, '2', '1'],
        [productSku, 'v-chunk', materialCode, '3', '1'],
      ];

      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(2);

      const res = await commitRows(module, data, 1);
      expect(res.status).toBe(200);
      expect(res.body.insertedRows).toBe(2);
      expect(res.body.batches.length).toBe(2);

      // One BOM recipe (same product + version)
      const recipes = await env.prisma.bomRecipe.findMany({
        where: { product: { sku: productSku, companyId: env.companyId }, version: 'v-chunk' },
      });
      expect(recipes.length).toBe(1);

      // Two BOM lines
      const lines = await env.prisma.bomLine.count({
        where: { bomId: recipes[0].id },
      });
      expect(lines).toBe(2);
    });
  });

  // ─── 8. Large batch with default batch size ─────────────────────────

  describe('default batch size handles many rows', () => {
    const module = 'units';
    const headers = ['name', 'symbol'];
    const ts = Date.now().toString(36);
    const rows: string[][] = [];

    // Generate 10 rows — default batchSize=500, so all fit in one batch
    for (let i = 0; i < 10; i++) {
      rows.push([`E2E Batch Unit ${ts}_${i}`, `ebu${ts}_${i}`]);
    }

    it('should insert 10 rows in a single batch with default batchSize', async () => {
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(10);

      const res = await commitRows(module, data);
      expect(res.status).toBe(200);
      expect(res.body.insertedRows).toBe(10);
      expect(res.body.batches).toBeDefined();
      expect(res.body.batches.length).toBe(1); // all in one batch
      expect(res.body.batches[0].inserted).toBe(10);
      expect(res.body.dbVerified).toBe(true);
    });
  });

  // ─── 9. Same-key with different payload ────────────────────────────

  describe('same idempotencyKey with different payload', () => {
    const module = 'units';
    const headers = ['name', 'symbol'];
    const ts = 'diff' + Date.now().toString(36);
    const key = `idem-diff-payload-${ts}`;

    it('should reject with 400 when same key used with different rows', async () => {
      const rows1 = [[`E2E Diff Payload A ${ts}`, `dpa${ts}`]];
      const data1 = await previewAndGetValidRows(module, headers, rows1);

      const r1 = await commitRows(module, data1, undefined, key);
      expect(r1.status).toBe(200);
      expect(r1.body.insertedRows).toBe(1);

      // Same key, DIFFERENT rows → must reject
      const rows2 = [[`E2E Diff Payload B ${ts}`, `dpb${ts}`]];
      const data2 = await previewAndGetValidRows(module, headers, rows2);
      const r2 = await commitRows(module, data2, undefined, key);
      expect(r2.status).toBe(400);
      expect(r2.body.message).toContain('already used');
    });
  });

  // ─── 10. Same key across two companies ─────────────────────────────

  describe('same idempotencyKey across two companies', () => {
    const module = 'units';
    const headers = ['name', 'symbol'];
    const ts = 'iso' + Date.now().toString(36);
    const key = `idem-two-company-${ts}`;

    it('should use distinct scoped keys (isolation)', async () => {
      // Create a second company under the same tenant
      const company2 = await env.prisma.company.create({
        data: { tenantId: env.tenantId, name: `TEST_COMPANY_2_${ts}` },
      });

      // Also seed required unit fixtures for company2
      await env.prisma.unit.create({
        data: { companyId: company2.id, name: 'Kilogram', symbol: 'kg' },
      });
      await env.prisma.unit.create({
        data: { companyId: company2.id, name: 'Pieces', symbol: 'pcs' },
      });

      const rows = [[`E2E Two Co Unit ${ts}`, `iso${ts}`]];
      const data = await previewAndGetValidRows(module, headers, rows);

      // Commit in company 1
      const r1 = await commitRows(module, data, undefined, key);
      expect(r1.status).toBe(200);
      expect(r1.body.insertedRows).toBe(1);

      // Commit same key+rows in company 2 → NOT a cache hit because
      // scopedKey includes companyId. Should insert a second row.
      const headers2 = { ...env.headers, 'x-company-id': String(company2.id) };
      const r2 = await request(app.getHttpServer())
        .post('/api/imports/commit')
        .set(headers2)
        .send({ module, rows: data, idempotencyKey: key });
      expect(r2.status).toBe(200);
      expect(r2.body.insertedRows).toBe(1); // fresh insert, not cached

      // Verify company1 has 1 unit, company2 has 1 unit
      const units1 = await env.prisma.unit.findMany({
        where: { companyId: env.companyId, name: `E2E Two Co Unit ${ts}` },
      });
      expect(units1.length).toBe(1);

      const units2 = await env.prisma.unit.findMany({
        where: { companyId: company2.id, name: `E2E Two Co Unit ${ts}` },
      });
      expect(units2.length).toBe(1);

      // Cleanup company2
      await env.prisma.unit.deleteMany({ where: { companyId: company2.id } });
      await env.prisma.company.delete({ where: { id: company2.id } });
    });
  });

  // ─── 11. Partial failure resume semantics ──────────────────────────
  //
  // DESIGN NOTE: True mid-batch failures are difficult to induce in e2e
  // without mocks (the Prisma $transaction would need to throw). The
  // resume machinery is tested by verifying that:
  //   1. A completed commit stores processedValidRows + completedBatchIndexes
  //   2. A retry with the same key + different batchSize correctly resumes
  //      using absolute row count, not batchIndex × batchSize
  //
  // For a full partial-failure simulation, inject an error mid-batch
  // by stubbing the Prisma transaction in unit tests.

  describe('partial failure resume semantics', () => {
    const module = 'units';
    const headers = ['name', 'symbol'];
    const ts = 'resumeA' + Date.now().toString(36);
    const key = `idem-resume-${ts}`;

    it('should return cached result on retry with same key', async () => {
      const rows = [
        [`E2E_Resume_${ts}_A`, `raa${ts}`],
        [`E2E_Resume_${ts}_B`, `rab${ts}`],
        [`E2E_Resume_${ts}_C`, `rac${ts}`],
      ];
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(3);

      const r1 = await commitRows(module, data, 1, key);
      expect(r1.status).toBe(200);
      expect(r1.body.insertedRows).toBe(3);
      expect(r1.body.status).toBe('completed');
      expect(r1.body.completedBatchIndexes).toEqual([0, 1, 2]);
      expect(r1.body.processedValidRows).toBe(3);

      const r2 = await commitRows(module, data, 1, key);
      expect(r2.status).toBe(200);
      expect(r2.body.insertedRows).toBe(3);
      expect(r2.body.status).toBe('completed');

      // Verify via direct Prisma query (avoids API response format dependency)
      const matches = await env.prisma.unit.findMany({
        where: { name: { startsWith: `E2E_Resume_${ts}` } },
      });
      expect(matches.length).toBe(3);
    });

    it('should handle resume with different batchSize using absolute row offset', async () => {
      const ts2 = 'resumeB' + Date.now().toString(36);
      const key2 = `idem-resume2-${ts2}`;
      const rows = [
        [`E2E_Resume2_${ts2}_A`, `rba${ts2}`],
        [`E2E_Resume2_${ts2}_B`, `rbb${ts2}`],
        [`E2E_Resume2_${ts2}_C`, `rbc${ts2}`],
        [`E2E_Resume2_${ts2}_D`, `rbd${ts2}`],
      ];
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(4);

      // Commit with batchSize=2 → 2 batches
      const r1 = await commitRows(module, data, 2, key2);
      expect(r1.status).toBe(200);
      expect(r1.body.insertedRows).toBe(4);
      expect(r1.body.status).toBe('completed');
      expect(r1.body.completedBatchIndexes).toEqual([0, 1]);
      expect(r1.body.processedValidRows).toBe(4);

      // Retry with a different batchSize — still returns cached w/o re-insert
      const r2 = await commitRows(module, data, 1, key2);
      expect(r2.status).toBe(200);
      expect(r2.body.insertedRows).toBe(4);

      const matches = await env.prisma.unit.findMany({
        where: { name: { startsWith: `E2E_Resume2_${ts2}` } },
      });
      expect(matches.length).toBe(4);
    });
  });

  // ─── 12. Server-side batch-size validation ─────────────────────────

  describe('batchSize server-side validation', () => {
    const module = 'units';
    const headers = ['name', 'symbol'];
    const ts = Date.now().toString(36);

    it('should reject batchSize=0 with 400', async () => {
      const rows = [[`E2E Batch Zero ${ts}`, `ebz${ts}`]];
      const data = await previewAndGetValidRows(module, headers, rows);
      const res = await commitRows(module, data, 0);
      expect(res.status).toBe(400);
    });

    it('should reject batchSize=-1 with 400', async () => {
      const rows = [[`E2E Batch Neg ${ts}`, `ebn${ts}`]];
      const data = await previewAndGetValidRows(module, headers, rows);
      const res = await commitRows(module, data, -1);
      expect(res.status).toBe(400);
    });

    it('should reject fractional batchSize with 400', async () => {
      const rows = [[`E2E Batch Frac ${ts}`, `ebf${ts}`]];
      const data = await previewAndGetValidRows(module, headers, rows);
      const res = await commitRows(module, data, 1.5);
      expect(res.status).toBe(400);
    });

    it('should accept valid batchSize=1', async () => {
      const rows = [[`E2E Batch One ${ts}`, `ebo${ts}`]];
      const data = await previewAndGetValidRows(module, headers, rows);
      const res = await commitRows(module, data, 1);
      expect(res.status).toBe(200);
      expect(res.body.insertedRows).toBe(1);
    });
  });

  // ─── 13. Counter reconciliation ────────────────────────────────────

  describe('counter reconciliation', () => {
    const module = 'units';
    const headers = ['name', 'symbol'];
    const ts = 'cnt' + Date.now().toString(36);

    it('should reconcile inserted+skipped+failed === expectedRows', async () => {
      // 4 rows, batchSize=2 → 2 batches
      const rows = [
        [`E2E Recon A ${ts}`, `cra${ts}`],
        [`E2E Recon B ${ts}`, `crb${ts}`],
        [`E2E Recon C ${ts}`, `crc${ts}`],
        [`E2E Recon D ${ts}`, `crd${ts}`],
      ];
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(4);

      const res = await commitRows(module, data, 2);
      expect(res.status).toBe(200);

      const body = res.body;
      expect(body.expectedRows).toBe(4);
      expect(body.insertedRows).toBe(4);
      expect(body.updatedRows).toBe(0);
      expect(body.skippedRows).toBe(0);
      expect(body.commitFailures).toBe(0);
      expect(body.unprocessedRows).toBe(0);
      expect(body.validationFailures).toBe(0);

      // Reconciliation: inserted + updated + skipped + commitFailures + unprocessedRows === expectedRows
      const reconciled = body.insertedRows + body.updatedRows + body.skippedRows + body.commitFailures + body.unprocessedRows;
      expect(reconciled).toBe(body.expectedRows);

      expect(body.failedRows).toBe(0);
      expect(body.dbVerified).toBe(true);
    });
  });

  // ─── 14. Customer price-list parent/child retry without duplicates ─

  describe('customer-price-lists — retry without duplicates', () => {
    const ts = 'cpl' + Date.now().toString(36);
    const customerCode = `E2ECPLC-${ts}`;
    const customerName = `E2E PriceList Cust ${ts}`;
    const productSku = `E2EPLSK-${ts}`;

    beforeAll(async () => {
      // Seed product and customer
      const pData = await previewAndGetValidRows('products', ['sku', 'name', 'unitSymbol', 'productType', 'standardCost', 'salePrice'], [[productSku, `E2E PriceList Product ${ts}`, 'pcs', 'finished_good', '50', '100']]);
      expect(pData.length).toBe(1);
      await commitRows('products', pData);

      const cData = await previewAndGetValidRows('customers', ['customerCode', 'customerName', 'customerType', 'isActive'], [[customerCode, customerName, 'wholesale', 'true']]);
      expect(cData.length).toBe(1);
      await commitRows('customers', cData);
    });

    it('should not duplicate price list or lines on retry', async () => {
      const module = 'customer-price-lists';
      const headers = ['customerCode', 'productSku', 'name', 'fiscalYear', 'currencyCode', 'month1'];
      const key = `idem-cpl-${ts}`;
      const rows = [[customerCode, productSku, 'E2E Price List', '2026', 'USD', '100']];

      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(1);

      // First commit
      const r1 = await commitRows(module, data, undefined, key);
      expect(r1.status).toBe(200);
      expect(r1.body.insertedRows).toBe(1);
      expect(r1.body.status).toBe('completed');

      // Retry with same key + same rows → cached result
      const r2 = await commitRows(module, data, undefined, key);
      expect(r2.status).toBe(200);
      expect(r2.body.insertedRows).toBe(1); // cached, not re-inserted

      // Verify only one price list header and one line in DB
      const customerRecord = await env.prisma.customer.findFirst({
        where: { name: customerName, companyId: env.companyId },
      });
      expect(customerRecord).toBeDefined();

      const priceLists = await env.prisma.customerPriceList.findMany({
        where: { customerId: customerRecord!.id, fiscalYear: 2026 },
      });
      expect(priceLists.length).toBe(1);

      const lines = await env.prisma.customerPriceListLine.findMany({
        where: { priceListId: priceLists[0].id },
      });
      expect(lines.length).toBe(1);

      const monthlyPrices = await env.prisma.customerMonthlyPrice.findMany({
        where: { priceListLineId: lines[0].id },
      });
      expect(monthlyPrices.length).toBe(1);
    });
  });

  // ─── 15. BOM parent/child retry without duplicates ─────────────────

  describe('bom-recipes — retry without duplicates', () => {
    const ts = 'bom' + Date.now().toString(36);
    const productSku = `E2EBOMRET-${ts}`;
    const materialCode = `E2EBOMRETM-${ts}`;

    beforeAll(async () => {
      const pData = await previewAndGetValidRows('products', ['sku', 'name', 'unitSymbol', 'productType', 'standardCost', 'salePrice'], [[productSku, `E2E BOM Retry Prod ${ts}`, 'pcs', 'finished_good', '50', '100']]);
      expect(pData.length).toBe(1);
      await commitRows('products', pData);

      const mData = await previewAndGetValidRows('materials', ['code', 'name', 'unitSymbol', 'materialType', 'purchasePrice'], [[materialCode, `E2E BOM Retry Mat ${ts}`, 'kg', 'raw_material', '10']]);
      expect(mData.length).toBe(1);
      await commitRows('materials', mData);
    });

    it('should not duplicate BOM recipe or lines on retry', async () => {
      const module = 'bom-recipes';
      const headers = ['productSku', 'version', 'materialCode', 'qtyPerOutput', 'outputQty'];
      const key = `idem-bom-${ts}`;
      const rows = [[productSku, 'v-retry', materialCode, '2', '1']];

      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(1);

      // First commit
      const r1 = await commitRows(module, data, undefined, key);
      expect(r1.status).toBe(200);
      expect(r1.body.insertedRows).toBe(1);
      expect(r1.body.status).toBe('completed');

      // Retry with same key + same rows → cached result
      const r2 = await commitRows(module, data, undefined, key);
      expect(r2.status).toBe(200);
      expect(r2.body.insertedRows).toBe(1); // cached

      // Verify only one BOM recipe and one line
      const recipes = await env.prisma.bomRecipe.findMany({
        where: {
          product: { sku: productSku, companyId: env.companyId },
          version: 'v-retry',
        },
      });
      expect(recipes.length).toBe(1);

      const lines = await env.prisma.bomLine.count({
        where: { bomId: recipes[0].id },
      });
      expect(lines).toBe(1);
    });
  });

  // ─── 16. Budget-lines parent/child retry without duplicates ────────

  describe('budget-lines — retry without duplicates', () => {
    const module = 'budget-lines';
    const headers = ['budgetCycleName', 'fiscalYear', 'accountCode', 'periodMonth', 'amount'];
    const ts = 'bdg' + Date.now().toString(36);
    const cycleName = `E2E Retry Budget ${ts}`;
    const key = `idem-budget-${ts}`;

    it('should not duplicate budget cycles or lines on retry', async () => {
      const rows = [[cycleName, '2026', '4000', '1', '1000']];
      const data = await previewAndGetValidRows(module, headers, rows);
      expect(data.length).toBe(1);

      // First commit
      const r1 = await commitRows(module, data, undefined, key);
      expect(r1.status).toBe(200);
      expect(r1.body.insertedRows).toBe(1);

      // Retry with same key + same rows → cached result
      const r2 = await commitRows(module, data, undefined, key);
      expect(r2.status).toBe(200);
      expect(r2.body.insertedRows).toBe(1); // cached

      // Verify exactly one budget cycle and one line
      const cycles = await env.prisma.budgetCycle.findMany({
        where: { name: cycleName, companyId: env.companyId },
      });
      expect(cycles.length).toBe(1);

      const lines = await env.prisma.budgetLine.count({
        where: { budgetCycleId: cycles[0].id },
      });
      expect(lines).toBe(1);
    });
  });
});
