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

describe('Phase 1 — Import Commit Integration (real DB)', () => {
  let app: INestApplication;
  let importsService: ImportsService;
  let prisma: PrismaService;

  let companyId: bigint;
  let tenantId: bigint;
  let userId: bigint;
  let unitId: bigint;
  let sectorId: bigint;
  let customerId: bigint;
  let productCategoryId: bigint;
  let productId: bigint;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    importsService = app.get(ImportsService);
    prisma = app.get(PrismaService);

    // ── Seed core records ─────────────────────────────────────────────

    const plan = await prisma.plan.create({
      data: {
        name: `TEST_PLAN_${TS}`,
        monthlyPrice: 0,
        yearlyPrice: 0,
        maxCompanies: 1,
        maxUsers: 1,
      },
    });

    const tenant = await prisma.tenant.create({
      data: {
        planId: plan.id,
        name: `TEST_TENANT_${TS}`,
      },
    });
    tenantId = tenant.id;

    const role = await prisma.role.create({
      data: {
        tenantId: tenant.id,
        name: `TEST_ROLE_${TS}`,
      },
    });

    const user = await prisma.user.create({
      data: {
        tenantId: tenant.id,
        roleId: role.id,
        name: `Test User ${TS}`,
        email: `test-${TS}@test.com`,
        passwordHash: '$2b$10$dummyhashnotused',
      },
    });
    userId = user.id;

    const company = await prisma.company.create({
      data: {
        tenantId: tenant.id,
        name: `TEST_COMPANY_${TS}`,
      },
    });
    companyId = company.id;

    // ── Seed lookup data needed for Phase 1 FK checks ──────────────

    const unit = await prisma.unit.create({
      data: { companyId: company.id, name: `u${TS}`, symbol: `us${TS}` },
    });
    unitId = unit.id;

    const sector = await prisma.customerSector.create({
      data: { companyId: company.id, code: `SC${TS}`, name: `Sector ${TS}` },
    });
    sectorId = sector.id;

    const category = await prisma.productCategory.create({
      data: { companyId: company.id, name: `Cat ${TS}` },
    });
    productCategoryId = category.id;

    const prod = await prisma.product.create({
      data: {
        companyId: company.id,
        sku: `SKU${TS}`,
        name: `Product ${TS}`,
      unitId: unit.id,
      categoryId: category.id,
        productType: 'finished_good',
        isActive: true,
      },
    });
    productId = prod.id;

    const cust = await prisma.customer.create({
      data: {
        companyId: company.id,
        code: `CUST${TS}`,
        name: `Customer ${TS}`,
        sectorId: sector.id,
        customerType: 'retail',
        isActive: true,
      },
    });
    customerId = cust.id;
  }, 30_000);

  afterAll(async () => {
    const prismaModels = [
      'sectorMonthlyDiscount',
      'customerMonthlyDiscount',
      'customerMonthlyPrice',
      'customerPriceListLine',
      'customerPriceList',
      'customer',
      'product',
      'productCategory',
      'customerSector',
      'supplier',
      'material',
      'unit',
      'auditLog',
      'user',
      'role',
      'company',
      'tenant',
      'plan',
    ] as const;

    for (const model of prismaModels) {
      try {
        await (prisma as any)[model].deleteMany({ where: { id: { gt: 0 } } });
      } catch { /* ignore */ }
    }

    await app.close();
  }, 15_000);

  // ═════════════════════════════════════════════════════════════════
  // 1. units
  // ═════════════════════════════════════════════════════════════════

  it('units: preview + commit creates unit records in DB', async () => {
    const unitName = `E2E Unit ${TS}`;
    const symbol = `sym${TS}`;

    const preview = await importsService.preview(
      'units', csv(['name', 'symbol'], [[unitName, symbol]]), 'units.csv',
      companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);

    const commit = await importsService.commit(
      'units', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);

    const dbRecord = await prisma.unit.findFirst({
      where: { companyId, name: unitName },
    });
    expect(dbRecord).not.toBeNull();
    expect(dbRecord!.symbol).toBe(symbol);
  });

  // ═════════════════════════════════════════════════════════════════
  // 2. product-categories
  // ═════════════════════════════════════════════════════════════════

  it('product-categories: preview + commit creates category in DB', async () => {
    const catName = `E2E Cat ${TS}`;

    const preview = await importsService.preview(
      'product-categories', csv(['name'], [[catName]]), 'cats.csv',
      companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);

    const commit = await importsService.commit(
      'product-categories', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);

    const dbRecord = await prisma.productCategory.findFirst({
      where: { companyId, name: catName },
    });
    expect(dbRecord).not.toBeNull();
  });

  // ═════════════════════════════════════════════════════════════════
  // 3. customer-sectors
  // ═════════════════════════════════════════════════════════════════

  it('customer-sectors: preview + commit creates sector in DB', async () => {
    const sectorCode = `E2ESC${TS}`;
    const sectorName = `E2E Sector ${TS}`;

    const preview = await importsService.preview(
      'customer-sectors', csv(['code', 'name', 'description'], [[sectorCode, sectorName, 'Test']]),
      'sectors.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);

    const commit = await importsService.commit(
      'customer-sectors', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);

    const dbRecord = await prisma.customerSector.findFirst({
      where: { companyId, code: sectorCode },
    });
    expect(dbRecord).not.toBeNull();
    expect(dbRecord!.name).toBe(sectorName);
  });

  // ═════════════════════════════════════════════════════════════════
  // 4. suppliers
  // ═════════════════════════════════════════════════════════════════

  it('suppliers: preview + commit creates supplier in DB', async () => {
    const supplierName = `E2E Supplier ${TS}`;

    const preview = await importsService.preview(
      'suppliers', csv(['name'], [[supplierName]]),
      'suppliers.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);

    const commit = await importsService.commit(
      'suppliers', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);

    const dbRecord = await prisma.supplier.findFirst({
      where: { companyId, name: supplierName },
    });
    expect(dbRecord).not.toBeNull();
  });

  // ═════════════════════════════════════════════════════════════════
  // 5. materials (requires unit FK)
  // ═════════════════════════════════════════════════════════════════

  it('materials: preview + commit creates material in DB', async () => {
    const unitRecord = await prisma.unit.findFirst({ where: { companyId } });
    expect(unitRecord).not.toBeNull();

    const matCode = `E2ERM${TS}`;
    const matName = `E2E Material ${TS}`;

    const preview = await importsService.preview(
      'materials',
      csv(['code', 'name', 'unitSymbol', 'materialType', 'purchasePrice'],
        [[matCode, matName, unitRecord!.symbol, 'raw_material', '10']]),
      'materials.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);

    const commit = await importsService.commit(
      'materials', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);

    const dbRecord = await prisma.material.findFirst({
      where: { companyId, code: matCode },
    });
    expect(dbRecord).not.toBeNull();
    expect(dbRecord!.name).toBe(matName);
  });

  // ═════════════════════════════════════════════════════════════════
  // 6. products (requires unit FK)
  // ═════════════════════════════════════════════════════════════════

  it('products: preview + commit creates product in DB', async () => {
    const unitRecord = await prisma.unit.findFirst({ where: { companyId } });
    expect(unitRecord).not.toBeNull();

    const prodSku = `E2EPROD${TS}`;
    const prodName = `E2E Product ${TS}`;

    const preview = await importsService.preview(
      'products',
      csv(['sku', 'name', 'unitSymbol', 'productType', 'standardCost', 'salePrice'],
        [[prodSku, prodName, unitRecord!.symbol, 'finished_good', '50', '100']]),
      'products.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);

    const commit = await importsService.commit(
      'products', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);

    const dbRecord = await prisma.product.findFirst({
      where: { companyId, sku: prodSku },
    });
    expect(dbRecord).not.toBeNull();
    expect(dbRecord!.name).toBe(prodName);
  });

  // ═════════════════════════════════════════════════════════════════
  // 7. customers (requires sector FK)
  // ═════════════════════════════════════════════════════════════════

  it('customers: preview + commit creates customer in DB', async () => {
    const sectorRecord = await prisma.customerSector.findFirst({ where: { companyId } });
    expect(sectorRecord).not.toBeNull();

    const custCode = `E2ECUST${TS}`;
    const custName = `E2E Cust ${TS}`;

    const preview = await importsService.preview(
      'customers',
      csv(['code', 'name', 'sectorCode', 'customerType', 'isActive'],
        [[custCode, custName, sectorRecord!.code, 'retail', 'true']]),
      'customers.csv', companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);

    const commit = await importsService.commit(
      'customers', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);

    const dbRecord = await prisma.customer.findFirst({
      where: { companyId, code: custCode },
    });
    expect(dbRecord).not.toBeNull();
    expect(dbRecord!.name).toBe(custName);
  });

  // ═════════════════════════════════════════════════════════════════
  // 8. customer-price-lists (insert-child strategy)
  // ═════════════════════════════════════════════════════════════════

  describe('customer-price-lists: multi-product insert and re-import', () => {
    const cplName = `CPL_MP_${TS}`;
    const cust2Code = `CUST2_${TS}`;
    const prod2Sku = `SKU2_${TS}`;
    let cust2Id: bigint;
    let prod2Id: bigint;

    beforeAll(async () => {
      cust2Id = (await prisma.customer.create({
        data: { companyId, code: cust2Code, name: `Cust2 ${TS}`, sectorId, customerType: 'retail', isActive: true },
      })).id;
      prod2Id = (await prisma.product.create({
        data: { companyId, sku: prod2Sku, name: `Prod2 ${TS}`, unitId, categoryId: productCategoryId, productType: 'finished_good', isActive: true },
      })).id;
    });

    afterAll(async () => {
      await prisma.customerMonthlyPrice.deleteMany({ where: { priceListLine: { priceList: { companyId } } } });
      await prisma.customerPriceListLine.deleteMany({ where: { priceList: { companyId } } });
      await prisma.customerPriceList.deleteMany({ where: { companyId } });
      await prisma.product.deleteMany({ where: { companyId, sku: prod2Sku } });
      await prisma.customer.deleteMany({ where: { companyId, code: cust2Code } });
    });

    const headers = ['name', 'fiscalYear', 'customerCode', 'productSku', 'currencyCode',
      'month1', 'month2', 'month3', 'month4', 'month5', 'month6',
      'month7', 'month8', 'month9', 'month10', 'month11', 'month12'];

    const rowC1P1 = [cplName, '2026', `CUST${TS}`, `SKU${TS}`, 'USD',
      '100', '110', '120', '130', '140', '150',
      '160', '170', '180', '190', '200', '210'];

    const rowC1P2 = [cplName, '2026', `CUST${TS}`, prod2Sku, 'USD',
      '101', '111', '121', '131', '141', '151',
      '161', '171', '181', '191', '201', '211'];

    const rowC2P1 = [cplName, '2026', cust2Code, `SKU${TS}`, 'USD',
      '102', '112', '122', '132', '142', '152',
      '162', '172', '182', '192', '202', '212'];

    const rowC2P2 = [cplName, '2026', cust2Code, prod2Sku, 'USD',
      '103', '113', '123', '133', '143', '153',
      '163', '173', '183', '193', '203', '213'];

    it('first import: 2 customers × 2 products = 4 inserts, 2 parent lists', async () => {
      const preview = await importsService.preview(
        'customer-price-lists', csv(headers, [rowC1P1, rowC1P2, rowC2P1, rowC2P2]), 'cpl.csv',
        companyId, tenantId,
      );
      expect(preview.summary.validRows).toBe(4);

      const beforeLists = await prisma.customerPriceList.count({ where: { companyId } });
      const beforeLines = await prisma.customerPriceListLine.count({ where: { priceList: { companyId } } });

      const commit = await importsService.commit(
        'customer-price-lists', preview.rows.filter((r) => r.isValid).map((r) => r.data),
        companyId, tenantId, userId,
      );
      expect(commit.expectedRows).toBe(4);
      expect(commit.insertedRows).toBe(4);
      expect(commit.updatedRows).toBe(0);
      expect(commit.dbVerified).toBe(true);

      const afterLists = await prisma.customerPriceList.count({ where: { companyId } });
      const afterLines = await prisma.customerPriceListLine.count({ where: { priceList: { companyId } } });
      const afterMonthly = await prisma.customerMonthlyPrice.count({
        where: { priceListLine: { priceList: { companyId } } },
      });

      expect(afterLists - beforeLists).toBe(2);
      expect(afterLines - beforeLines).toBe(4);
      expect(afterMonthly).toBe(48);
    });

    it('re-import with changed prices: 0 inserts, 4 updates', async () => {
      const updatedC1P1 = [cplName, '2026', `CUST${TS}`, `SKU${TS}`, 'USD',
        '200', '210', '220', '230', '240', '250',
        '260', '270', '280', '290', '300', '310'];

      const preview = await importsService.preview(
        'customer-price-lists', csv(headers, [rowC1P2, rowC2P1, rowC2P2, updatedC1P1]), 'cpl2.csv',
        companyId, tenantId,
      );
      expect(preview.summary.validRows).toBe(4);

      const beforeLists = await prisma.customerPriceList.count({ where: { companyId } });
      const beforeLines = await prisma.customerPriceListLine.count({ where: { priceList: { companyId } } });
      const beforeMonthly = await prisma.customerMonthlyPrice.count({
        where: { priceListLine: { priceList: { companyId } } },
      });

      const commit = await importsService.commit(
        'customer-price-lists', preview.rows.filter((r) => r.isValid).map((r) => r.data),
        companyId, tenantId, userId,
      );
      expect(commit.expectedRows).toBe(4);
      expect(commit.insertedRows).toBe(0);
      expect(commit.updatedRows).toBe(4);
      expect(commit.dbVerified).toBe(true);

      const afterLists = await prisma.customerPriceList.count({ where: { companyId } });
      const afterLines = await prisma.customerPriceListLine.count({ where: { priceList: { companyId } } });
      const afterMonthly = await prisma.customerMonthlyPrice.count({
        where: { priceListLine: { priceList: { companyId } } },
      });

      expect(afterLists).toBe(beforeLists);
      expect(afterLines).toBe(beforeLines);
      expect(afterMonthly).toBe(beforeMonthly);

      // Verify monthly prices were updated
      const line = await prisma.customerPriceListLine.findFirst({
        where: { priceList: { companyId, name: cplName }, product: { sku: `SKU${TS}` } },
        include: { monthlyPrices: { where: { periodMonth: 1 } } },
      });
      expect(line).not.toBeNull();
      expect(Number(line!.monthlyPrices[0]?.unitPrice)).toBe(200);
    });
  });

  // ═════════════════════════════════════════════════════════════════
  // 9. customer-monthly-discounts (upsert strategy)
  // ═════════════════════════════════════════════════════════════════

  it('customer-monthly-discounts: preview + commit creates discount in DB', async () => {
    const headers = ['customerCode', 'fiscalYear', 'periodMonth', 'discountPct'];
    const row = [`CUST${TS}`, '2026', '3', '5'];

    const preview = await importsService.preview(
      'customer-monthly-discounts', csv(headers, [row]), 'cmd.csv',
      companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);

    const commit = await importsService.commit(
      'customer-monthly-discounts', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);

    const dbRecord = await prisma.customerMonthlyDiscount.findFirst({
      where: { companyId, customerId, fiscalYear: 2026, periodMonth: 3 },
    });
    expect(dbRecord).not.toBeNull();
    expect(Number(dbRecord!.discountPct)).toBe(5);
  });

  // ═════════════════════════════════════════════════════════════════
  // 10. sector-monthly-discounts (upsert strategy)
  // ═════════════════════════════════════════════════════════════════

  it('sector-monthly-discounts: preview + commit creates discount in DB', async () => {
    const sectorRecord = await prisma.customerSector.findFirst({ where: { companyId } });
    expect(sectorRecord).not.toBeNull();

    const headers = ['sectorCode', 'fiscalYear', 'periodMonth', 'discountPct'];
    const row = [sectorRecord!.code, '2026', '4', '3'];

    const preview = await importsService.preview(
      'sector-monthly-discounts', csv(headers, [row]), 'smd.csv',
      companyId, tenantId,
    );
    expect(preview.summary.validRows).toBe(1);

    const commit = await importsService.commit(
      'sector-monthly-discounts', preview.rows.filter((r) => r.isValid).map((r) => r.data),
      companyId, tenantId, userId,
    );
    expect(commit.insertedRows).toBe(1);
    expect(commit.dbVerified).toBe(true);

    const dbRecord = await prisma.sectorMonthlyDiscount.findFirst({
      where: { companyId, sectorId: sectorRecord!.id, fiscalYear: 2026, periodMonth: 4 },
    });
    expect(dbRecord).not.toBeNull();
    expect(Number(dbRecord!.discountPct)).toBe(3);
  });

  // ═════════════════════════════════════════════════════════════════
  // Validation — new rules against real DB
  // ═════════════════════════════════════════════════════════════════

  it('rejects NaN/Infinity discount values via preview', async () => {
    const preview = await importsService.preview(
      'customer-monthly-discounts',
      csv(['customerCode', 'fiscalYear', 'periodMonth', 'discountPct'],
        [[`CUST${TS}`, '2026', '5', 'NaN']]),
      'bad-discount.csv', companyId, tenantId,
    );
    expect(preview.summary.invalidRows).toBeGreaterThan(0);
    if (preview.rows.length > 0 && !preview.rows[0].isValid) {
      expect(preview.rows[0].errors.some((e) => e.toLowerCase().includes('finite'))).toBe(true);
    }
  });

  it('rejects notes > 500 chars via preview', async () => {
    const longNotes = 'x'.repeat(501);
    const preview = await importsService.preview(
      'customer-monthly-discounts',
      csv(['customerCode', 'fiscalYear', 'periodMonth', 'discountPct', 'notes'],
        [[`CUST${TS}`, '2026', '6', '5', longNotes]]),
      'long-notes.csv', companyId, tenantId,
    );
    expect(preview.summary.invalidRows).toBeGreaterThan(0);
    if (preview.rows.length > 0 && !preview.rows[0].isValid) {
      expect(preview.rows[0].errors.some((e) => e.includes('500'))).toBe(true);
    }
  });

  it('rejects discountPct > 100 via preview', async () => {
    const preview = await importsService.preview(
      'customer-monthly-discounts',
      csv(['customerCode', 'fiscalYear', 'periodMonth', 'discountPct'],
        [[`CUST${TS}`, '2026', '7', '150']]),
      'over100.csv', companyId, tenantId,
    );
    expect(preview.summary.invalidRows).toBeGreaterThan(0);
    if (preview.rows.length > 0 && !preview.rows[0].isValid) {
      expect(preview.rows[0].errors.some((e) => e.includes('100'))).toBe(true);
    }
  });

  it('rejects periodMonth 0 via preview', async () => {
    const preview = await importsService.preview(
      'customer-monthly-discounts',
      csv(['customerCode', 'fiscalYear', 'periodMonth', 'discountPct'],
        [[`CUST${TS}`, '2026', '0', '5']]),
      'month0.csv', companyId, tenantId,
    );
    expect(preview.summary.invalidRows).toBeGreaterThan(0);
  });
});
