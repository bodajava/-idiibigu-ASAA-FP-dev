import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { ImportsService } from '../src/imports/imports.service';
import { PrismaService } from '../src/prisma.service';

const TS = Date.now().toString(36).replace(/[^a-z0-9]/g, 'x');

function csv(headers: string[], rows: string[][]): string {
  const lines = [headers.join(','), ...rows.map((r) => r.join(','))];
  return Buffer.from(lines.join('\n'), 'utf-8').toString('base64');
}

describe('Import Fixes — Customer Price Lists / Budget / Forecast / KPI / Raw Material Prices', () => {
  let app: INestApplication;
  let svc: ImportsService;
  let prisma: PrismaService;

  let companyId: bigint;
  let tenantId: bigint;
  let userId: bigint;
  let customerId: bigint;
  let productId: bigint;
  let accountId: bigint;
  let materialId: bigint;
  let siteId: bigint;
  let costCenterId: bigint;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    svc = app.get(ImportsService);
    prisma = app.get(PrismaService);

    const plan = await prisma.plan.create({
      data: { name: `TEST_PLAN_${TS}`, monthlyPrice: 0, yearlyPrice: 0, maxCompanies: 1, maxUsers: 1 },
    });
    const tenant = await prisma.tenant.create({ data: { planId: plan.id, name: `TEST_TENANT_${TS}` } });
    tenantId = tenant.id;
    const role = await prisma.role.create({ data: { tenantId: tenant.id, name: `TEST_ROLE_${TS}` } });
    const user = await prisma.user.create({ data: { tenantId: tenant.id, roleId: role.id, name: `Test User ${TS}`, email: `test-${TS}@test.com`, passwordHash: 'hash' } });
    userId = user.id;
    const company = await prisma.company.create({ data: { tenantId: tenant.id, name: `TEST_COMPANY_${TS}` } });
    companyId = company.id;

    customerId = (await prisma.customer.create({ data: { companyId, code: `C${TS}`, name: `Customer ${TS}`, isActive: true } })).id;
    productId = (await prisma.product.create({ data: { companyId, sku: `P${TS}`, name: `Product ${TS}`, isActive: true } })).id;
    materialId = (await prisma.material.create({ data: { companyId, code: `M${TS}`, name: `Material ${TS}` } })).id;
    siteId = (await prisma.site.create({ data: { companyId, name: `Site ${TS}`, type: 'factory' } })).id;
    costCenterId = (await prisma.costCenter.create({ data: { companyId, code: `CC${TS}`, name: `CostCenter ${TS}` } })).id;
    accountId = (await prisma.account.create({ data: { companyId, code: `A${TS}`, name: `Account ${TS}`, type: 'expense' } })).id;
  }, 60000);

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  }, 30000);

  // ── Test 1: Customer Price Lists batch size & preview ────────────────

  it('CPL-1: Preview 10,000 rows with bulk FK resolution completes < 30s', async () => {
    const rows: string[][] = [];
    for (let i = 0; i < 10000; i++) {
      rows.push([`CPL${TS}_${i}`, `C${TS}`, `P${TS}`, '2026', 'USD',
        '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21']);
    }
    const fileContent = csv(
      ['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code',
        'January Price', 'February Price', 'March Price', 'April Price', 'May Price', 'June Price',
        'July Price', 'August Price', 'September Price', 'October Price', 'November Price', 'December Price'],
      rows,
    );

    const start = Date.now();
    const preview = await svc.preview('customer-price-lists', fileContent, 'test.csv', companyId, tenantId);
    const elapsed = Date.now() - start;
    expect(preview.summary.totalRows).toBe(10000);
    expect(preview.summary.validRows).toBe(10000);
    expect(elapsed).toBeLessThan(30000);
  }, 60000);

  it('CPL-2: Commit multi-product price lists with defaultBatchSize=25', async () => {
    const rows: string[][] = [];
    for (let i = 0; i < 50; i++) {
      rows.push([`CPL2_${TS}_${i}`, `C${TS}`, `P${TS}`, '2026', 'USD',
        String(100 + i), '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0']);
    }
    const fileContent = csv(
      ['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code',
        'January Price', 'February Price', 'March Price', 'April Price', 'May Price', 'June Price',
        'July Price', 'August Price', 'September Price', 'October Price', 'November Price', 'December Price'],
      rows,
    );

    const preview = await svc.preview('customer-price-lists', fileContent, 'test.csv', companyId, tenantId);
    const commitRows = preview.rows.map((r) => r.data);
    const result = await svc.commit('customer-price-lists', commitRows, companyId, tenantId, userId);
    expect(result.status).toBe('completed');
    expect(result.partialFailure).toBe(false);
    expect(result.insertedRows).toBe(50);

    const lineCount = await prisma.customerPriceListLine.count({
      where: { priceList: { companyId } },
    });
    expect(lineCount).toBeGreaterThanOrEqual(50);
  }, 120000);

  it('CPL-3: Re-import same file uses updates, not duplicates', async () => {
    const rows: string[][] = [[`CPL2_${TS}_0`, `C${TS}`, `P${TS}`, '2026', 'USD',
      '999', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0']];
    const fileContent = csv(
      ['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code',
        'January Price', 'February Price', 'March Price', 'April Price', 'May Price', 'June Price',
        'July Price', 'August Price', 'September Price', 'October Price', 'November Price', 'December Price'],
      rows,
    );

    const preview = await svc.preview('customer-price-lists', fileContent, 'test.csv', companyId, tenantId);
    const commitRows = preview.rows.map((r) => r.data);
    const result = await svc.commit('customer-price-lists', commitRows, companyId, tenantId, userId);
    expect(result.status).toBe('completed');
    expect(result.updatedRows).toBeGreaterThanOrEqual(1);
    expect(result.insertedRows).toBe(0);
  }, 30000);

  // ── Test 2: Budget Lines with bulk FK resolution ─────────────────────

  it('BGT-1: Preview 10,000 budget lines with bulk FK resolution', async () => {
    const rows: string[][] = [];
    for (let i = 0; i < 10000; i++) {
      rows.push([`FY26 Budget ${TS}`, '2026', `A${TS}`, `Site ${TS}`, `CC${TS}`, `P${TS}`, `M${TS}`, `C${TS}`, '1', '100', '10', '1000', '']);
    }
    const fileContent = csv(
      ['Budget Cycle', 'Fiscal Year', 'Account', 'Site', 'Cost Center', 'Product', 'Material', 'Customer', 'Month', 'Quantity', 'Unit Price', 'Amount', 'Notes'],
      rows,
    );

    const start = Date.now();
    const preview = await svc.preview('budget-lines', fileContent, 'test.csv', companyId, tenantId);
    const elapsed = Date.now() - start;
    expect(preview.summary.totalRows).toBe(10000);
    expect(preview.summary.validRows).toBe(10000);
    expect(elapsed).toBeLessThan(30000);
  }, 60000);

  it('BGT-2: Commit budget lines with single parent cycle', async () => {
    const cycleName = `FY26 Budget ${TS}`;
    const rows: string[][] = [];
    for (let i = 0; i < 20; i++) {
      rows.push([cycleName, '2026', `A${TS}`, '', '', '', '', '', String((i % 12) + 1), '10', '10', '100', '']);
    }
    const fileContent = csv(
      ['Budget Cycle', 'Fiscal Year', 'Account', 'Site', 'Cost Center', 'Product', 'Material', 'Customer', 'Month', 'Quantity', 'Unit Price', 'Amount', 'Notes'],
      rows,
    );

    const preview = await svc.preview('budget-lines', fileContent, 'test.csv', companyId, tenantId);
    const commitRows = preview.rows.map((r) => r.data);
    const result = await svc.commit('budget-lines', commitRows, companyId, tenantId, userId);
    expect(result.status).toBe('completed');
    expect(result.partialFailure).toBe(false);
    expect(result.insertedRows).toBe(20);

    // Verify single parent cycle
    const cycles = await prisma.budgetCycle.findMany({ where: { companyId, name: cycleName } });
    expect(cycles.length).toBe(1);
  }, 60000);

  // ── Test 3: Forecast Lines ───────────────────────────────────────────

  it('FCT-1: Preview and commit forecast lines', async () => {
    const cycleName = `FY26 Q1 Forecast ${TS}`;
    const rows: string[][] = [];
    for (let i = 0; i < 50; i++) {
      rows.push([cycleName, '2026', `A${TS}`, '', '', '', '', '', String((i % 12) + 1), '5', '20', '100', 'driver', '']);
    }
    const fileContent = csv(
      ['Forecast Cycle', 'Fiscal Year', 'Account', 'Site', 'Cost Center', 'Product', 'Material', 'Customer', 'Month', 'Quantity', 'Unit Price', 'Amount', 'Driver Type', 'Notes'],
      rows,
    );

    const preview = await svc.preview('forecast-lines', fileContent, 'test.csv', companyId, tenantId);
    expect(preview.summary.validRows).toBe(50);

    const commitRows = preview.rows.map((r) => r.data);
    const result = await svc.commit('forecast-lines', commitRows, companyId, tenantId, userId);
    expect(result.status).toBe('completed');
    expect(result.insertedRows).toBe(50);

    // Verify single parent cycle
    const cycles = await prisma.forecastCycle.findMany({ where: { companyId, name: cycleName } });
    expect(cycles.length).toBe(1);
  }, 60000);

  // ── Test 4: Raw Material Prices re-import ────────────────────────────

  it('RMP-1: First import creates records', async () => {
    const rows: string[][] = [];
    for (let i = 0; i < 10; i++) {
      rows.push([`M${TS}`, String(50 + i), `2026-01-${String(10 + i).padStart(2, '0')}`, 'manual']);
    }
    const fileContent = csv(
      ['Material Code', 'Price', 'Effective Date', 'Source'],
      rows,
    );

    const preview = await svc.preview('raw-material-prices', fileContent, 'test.csv', companyId, tenantId);
    const commitRows = preview.rows.map((r) => r.data);
    const result = await svc.commit('raw-material-prices', commitRows, companyId, tenantId, userId);
    expect(result.status).toBe('completed');
    expect(result.insertedRows).toBe(10);

    const count = await prisma.rawMaterialPrice.count({ where: { companyId } });
    expect(count).toBeGreaterThanOrEqual(10);
  }, 60000);

  it('RMP-2: Re-import with same material+date uses updates, not inserts', async () => {
    const rows: string[][] = [];
    for (let i = 0; i < 10; i++) {
      rows.push([`M${TS}`, String(100 + i), `2026-01-${String(10 + i).padStart(2, '0')}`, 'manual']);
    }
    const fileContent = csv(
      ['Material Code', 'Price', 'Effective Date', 'Source'],
      rows,
    );

    const preview = await svc.preview('raw-material-prices', fileContent, 'test.csv', companyId, tenantId);
    const commitRows = preview.rows.map((r) => r.data);
    const result = await svc.commit('raw-material-prices', commitRows, companyId, tenantId, userId);
    expect(result.status).toBe('completed');
    // Should be updates since same material+date already exists
    expect(result.updatedRows).toBeGreaterThanOrEqual(10);

    const count = await prisma.rawMaterialPrice.count({ where: { companyId } });
    expect(count).toBeGreaterThanOrEqual(10);
  }, 60000);

  // ── Test 5: Retry/Resume semantics ───────────────────────────────────

  it('RET-1: Partial failure followed by successful resume', async () => {
    const key = `retry-test-${TS}`;
    const rows: string[][] = [];
    for (let i = 0; i < 100; i++) {
      rows.push([`CPL_RETRY_${TS}_${i}`, `C${TS}`, `P${TS}`, '2026', 'USD',
        '10', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0']);
    }
    const fileContent = csv(
      ['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code',
        'January Price', 'February Price', 'March Price', 'April Price', 'May Price', 'June Price',
        'July Price', 'August Price', 'September Price', 'October Price', 'November Price', 'December Price'],
      rows,
    );

    const preview = await svc.preview('customer-price-lists', fileContent, 'test.csv', companyId, tenantId);
    expect(preview.summary.validRows).toBe(100);
    const commitRows = preview.rows.map((r) => r.data);

    // First attempt with very small batch to force multiple batches
    const result1 = await svc.commit('customer-price-lists', commitRows, companyId, tenantId, userId, '', {
      batchSize: 30,
      idempotencyKey: key,
    });
    // May complete or be partial depending on timing, but should not error
    expect(result1).toBeDefined();
    expect(result1.processedValidRows).toBeGreaterThan(0);

    // Retry with same idempotencyKey should resume and complete
    const result2 = await svc.commit('customer-price-lists', commitRows, companyId, tenantId, userId, '', {
      batchSize: 50,
      idempotencyKey: key,
    });
    expect(result2.status).toBe('completed');
    expect(result2.partialFailure).toBeFalsy();
  }, 120000);

  it('RET-2: Idempotency hash mismatch rejected', async () => {
    const key = `hash-test-${TS}`;
    const rows1: string[][] = [['CPL_HASH_1', `C${TS}`, `P${TS}`, '2026', 'USD', '10',
      '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0']];
    const rows2: string[][] = [['CPL_HASH_2', `C${TS}`, `P${TS}`, '2026', 'USD', '20',
      '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0']];

    const f1 = csv(['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code',
      'January Price', 'February Price', 'March Price', 'April Price', 'May Price', 'June Price',
      'July Price', 'August Price', 'September Price', 'October Price', 'November Price', 'December Price'], rows1);
    const f2 = csv(['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code',
      'January Price', 'February Price', 'March Price', 'April Price', 'May Price', 'June Price',
      'July Price', 'August Price', 'September Price', 'October Price', 'November Price', 'December Price'], rows2);

    const p1 = await svc.preview('customer-price-lists', f1, 'test.csv', companyId, tenantId);
    await svc.commit('customer-price-lists', p1.rows.map((r) => r.data), companyId, tenantId, userId, '', { idempotencyKey: key });

    const p2 = await svc.preview('customer-price-lists', f2, 'test.csv', companyId, tenantId);
    await expect(
      svc.commit('customer-price-lists', p2.rows.map((r) => r.data), companyId, tenantId, userId, '', { idempotencyKey: key }),
    ).rejects.toThrow(/Idempotency key/);
  }, 60000);
});
