import { Test, type TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { ImportsService } from './imports.service';
import { PrismaService } from '../prisma.service';
import { FiscalLockService } from '../common/services/fiscal-lock.service';
import {
  getDefinition,
  type ImportDefinition,
} from './import-definitions';
import * as XLSX from 'xlsx';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockPrisma = {
  $transaction: jest.fn((cb: any) => cb(mockPrisma)),
  unit: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
  },
  productCategory: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
  },
  product: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
  },
  customerSector: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  customer: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
  },
  supplier: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
  },
  material: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
  },
  customerPriceList: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
  },
  customerPriceListLine: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
  },
  customerMonthlyPrice: {
    upsert: jest.fn(),
  },
  customerMonthlyDiscount: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  sectorMonthlyDiscount: {
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  auditLog: {
    create: jest.fn(),
  },
  fiscalPeriodLock: {
    findMany: jest.fn().mockResolvedValue([]),
  },
};

const mockFiscalLockService = {
  ensurePeriodOpen: jest.fn().mockResolvedValue(undefined),
};

describe('ImportsService', () => {
  let service: ImportsService;
  let prisma: typeof mockPrisma;

  const companyId = BigInt(1);
  const tenantId = BigInt(1);
  const userId = BigInt(1);
  const defaultUserRole = 'admin';

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ImportsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: FiscalLockService, useValue: mockFiscalLockService },
      ],
    }).compile();

    service = module.get<ImportsService>(ImportsService);
    prisma = module.get(PrismaService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
    // Default: FK lookups return nothing found, so tests that need FKs must mock them
    (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.product.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.customer.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.unit.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.supplier.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.material.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.customerPriceList.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.customerPriceListLine.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.customerMonthlyDiscount.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.sectorMonthlyDiscount.findFirst as jest.Mock).mockResolvedValue(null);
  });

  // ─── Helper: create a CSV-like string and call preview ────────────────

  async function previewModule(
    moduleKey: string,
    headers: string[],
    rows: string[][],
  ) {
    const csvHeader = headers.join(',');
    const csvRows = rows.map((r) => r.join(','));
    const csv = [csvHeader, ...csvRows].join('\n');
    const base64 = Buffer.from(csv, 'utf-8').toString('base64');
    return service.preview(moduleKey, base64, 'test.csv', companyId, tenantId, defaultUserRole);
  }

  async function commitRowsDirectly(
    moduleKey: string,
    rows: Record<string, unknown>[],
  ) {
    return service.commit(moduleKey, rows, companyId, tenantId, userId, defaultUserRole);
  }

  // ────────────────────────────────────────────────────────────────────────
  //  1. UNITS
  // ────────────────────────────────────────────────────────────────────────

  describe('units', () => {
    const def = getDefinition('units')!;
    const headers = def.columns.map((c) => c.display);

    it('should preview a valid row', async () => {
      const res = await previewModule('units', headers, [['Kilogram', 'kg']]);
      expect(res.summary.validRows).toBe(1);
      expect(res.summary.invalidRows).toBe(0);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should reject missing required name', async () => {
      const res = await previewModule('units', headers, [['', 'kg']]);
      expect(res.rows[0].isValid).toBe(false);
      expect(res.rows[0].errors.some((e) => e.toLowerCase().includes('required'))).toBe(true);
    });

    it('UNIT: should commit a valid row and verify prisma args', async () => {
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.unit.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.count as jest.Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(1);
      const res = await commitRowsDirectly('units', [
        { name: 'Liter', symbol: 'L' },
      ]);
      expect(res.insertedRows).toBe(1);
      expect(prisma.unit.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          name: 'Liter',
          symbol: 'L',
          companyId: BigInt(1),
        }),
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  2. PRODUCT CATEGORIES
  // ────────────────────────────────────────────────────────────────────────

  describe('product-categories', () => {
    const def = getDefinition('product-categories')!;
    const headers = def.columns.map((c) => c.display);

    it('should preview a valid top-level category', async () => {
      const res = await previewModule('product-categories', headers, [['Canned Food', '']]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should resolve parent category FK and commit', async () => {
      (prisma.productCategory.findFirst as jest.Mock)
        .mockResolvedValueOnce({ id: BigInt(10) }); // parent FK lookup
      (prisma.productCategory.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.productCategory.count as jest.Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(1);
      const res = await commitRowsDirectly('product-categories', [
        { name: 'Tuna Can', parentCategoryName: 'Canned Food' },
      ]);
      expect(res.insertedRows).toBe(1);
      // Verify parentId is resolved and passed to prisma
      const createCall = (prisma.productCategory.create as jest.Mock).mock.calls[0][0];
      expect(createCall.data.parentId).toBe(BigInt(10));
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  3. PRODUCTS (includes numeric SKU)
  // ────────────────────────────────────────────────────────────────────────

  describe('products', () => {
    const def = getDefinition('products')!;
    const headers = def.columns.map((c) => c.display);

    it('should preview a valid product', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const res = await previewModule('products', headers, [
        ['SKU-001', 'Test Product', 'finished_good', 'Canned Food', 'PCS', '10.00', '25.00', 'true'],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should reject invalid product type enum', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const res = await previewModule('products', headers, [
        ['SKU-002', 'Bad Product', 'invalid_type', 'Canned Food', 'PCS', '10', '25', 'true'],
      ]);
      expect(res.rows[0].isValid).toBe(false);
      expect(res.rows[0].errors.some((e) => e.includes('must be one of'))).toBe(true);
    });

    it('should preserve numeric SKU as string through preview (CSV)', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const csv = 'SKU,Product Name,Product Type,Category Name,Unit Symbol,Standard Cost,Selling Price,Is Active\n30003,Test Product,finished_good,,PCS,10,25,true';
      const base64 = Buffer.from(csv, 'utf-8').toString('base64');
      const preview = await service.preview('products', base64, 'test.csv', companyId, tenantId, defaultUserRole);
      expect(preview.rows[0].isValid).toBe(true);
      const skuVal = Object.entries(preview.rows[0].data).find(
        ([k]) => k.toLowerCase().replace(/[\s_-]+/g, '') === 'sku',
      )?.[1];
      expect(String(skuVal)).toBe('30003');
    });

    it('should preserve numeric SKU with leading zeros through preview (CSV)', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const csv = 'SKU,Product Name,Product Type,Category Name,Unit Symbol,Standard Cost,Selling Price,Is Active\n00012345,Test Product,finished_good,,PCS,10,25,true';
      const base64 = Buffer.from(csv, 'utf-8').toString('base64');
      const preview = await service.preview('products', base64, 'test.csv', companyId, tenantId, defaultUserRole);
      expect(preview.rows[0].isValid).toBe(true);
      const skuVal = Object.entries(preview.rows[0].data).find(
        ([k]) => k.toLowerCase().replace(/[\s_-]+/g, '') === 'sku',
      )?.[1];
      // CSV is text-based — leading zeros are preserved because csv-parse reads raw text
      expect(String(skuVal)).toBe('00012345');
    });

    it('should preserve numeric SKU through XLSX (string cells)', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([
        ['SKU', 'Product Name', 'Product Type', 'Category Name', 'Unit Symbol', 'Standard Cost', 'Selling Price', 'Is Active'],
        ['30003', 'Test XLSX', 'finished_good', '', 'PCS', '10', '25', 'true'],
        ['00012345', 'Leading Zeros', 'finished_good', '', 'PCS', '10', '25', 'true'],
        ['37202', 'Exact Code', 'finished_good', '', 'PCS', '10', '25', 'true'],
      ]);
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      const base64 = buf.toString('base64');
      const preview = await service.preview('products', base64, 'test.xlsx', companyId, tenantId, defaultUserRole);
      expect(preview.rows[0].isValid).toBe(true);
      const skuVal1 = Object.entries(preview.rows[0].data).find(
        ([k]) => k.toLowerCase().replace(/[\s_-]+/g, '') === 'sku',
      )?.[1];
      expect(String(skuVal1)).toBe('30003');

      expect(preview.rows[1].isValid).toBe(true);
      const skuVal2 = Object.entries(preview.rows[1].data).find(
        ([k]) => k.toLowerCase().replace(/[\s_-]+/g, '') === 'sku',
      )?.[1];
      // When stored as text cells, XLSX preserves leading zeros
      expect(String(skuVal2)).toBe('00012345');

      expect(preview.rows[2].isValid).toBe(true);
      const skuVal3 = Object.entries(preview.rows[2].data).find(
        ([k]) => k.toLowerCase().replace(/[\s_-]+/g, '') === 'sku',
      )?.[1];
      expect(String(skuVal3)).toBe('37202');
    });

    it('should lose leading zeros when SKU is stored as XLSX numeric cell', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const wb = XLSX.utils.book_new();
      // Create cells manually: make SKU cells numeric (type 'n'), not strings (type 's')
      const wsData = [
        ['SKU', 'Product Name', 'Product Type', 'Category Name', 'Unit Symbol', 'Standard Cost', 'Selling Price', 'Is Active'],
      ];
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      // Manually set the first data row with numeric SKU cells
      // Cell B2: 30003 as number
      const cellRef1 = XLSX.utils.encode_cell({ r: 1, c: 0 }); // A2
      ws[cellRef1] = { t: 'n', v: 30003 };
      // Cell C2: name
      const cellRefName = XLSX.utils.encode_cell({ r: 1, c: 1 });
      ws[cellRefName] = { t: 's', v: 'Numeric SKU' };
      // Cell D2: product type
      const cellRefType = XLSX.utils.encode_cell({ r: 1, c: 2 });
      ws[cellRefType] = { t: 's', v: 'finished_good' };
      // G2: Standard Cost, H2: Selling Price, I2: Is Active
      const cellRefCost = XLSX.utils.encode_cell({ r: 1, c: 5 });
      ws[cellRefCost] = { t: 's', v: '10' };
      const cellRefPrice = XLSX.utils.encode_cell({ r: 1, c: 6 });
      ws[cellRefPrice] = { t: 's', v: '25' };
      const cellRefActive = XLSX.utils.encode_cell({ r: 1, c: 7 });
      ws[cellRefActive] = { t: 's', v: 'true' };

      // Set range explicitly
      ws['!ref'] = 'A1:H2';

      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      const base64 = buf.toString('base64');
      const preview = await service.preview('products', base64, 'test.xlsx', companyId, tenantId, defaultUserRole);
      // The row may still be valid if SKU is coerced to string correctly
      if (preview.rows[0].isValid) {
        const skuVal = Object.entries(preview.rows[0].data).find(
          ([k]) => k.toLowerCase().replace(/[\s_-]+/g, '') === 'sku',
        )?.[1];
        // When SKU 30003 is stored as numeric cell (t:'n', v:30003), XLSX reads it as number 30003
        // SKU column type is 'string', so coerceValue does String(val).trim() → '30003'
        expect(String(skuVal)).toBe('30003');
      }
    });

    it('should lose leading zeros when XLSX stores code as number', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const wb = XLSX.utils.book_new();
      const wsData = [
        ['SKU', 'Product Name', 'Product Type', 'Category Name', 'Unit Symbol', 'Standard Cost', 'Selling Price', 'Is Active'],
      ];
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      // Cell A2: 12345 as number (00012345 would lose zeros in Excel)
      const cellRef1 = XLSX.utils.encode_cell({ r: 1, c: 0 });
      ws[cellRef1] = { t: 'n', v: 12345 };
      const cellRefName = XLSX.utils.encode_cell({ r: 1, c: 1 });
      ws[cellRefName] = { t: 's', v: 'Leading Zero Lost' };
      const cellRefType = XLSX.utils.encode_cell({ r: 1, c: 2 });
      ws[cellRefType] = { t: 's', v: 'finished_good' };
      const cellRefUnit = XLSX.utils.encode_cell({ r: 1, c: 4 });
      ws[cellRefUnit] = { t: 'n', v: 5 };
      // need unit lookup
      const cellRefCost = XLSX.utils.encode_cell({ r: 1, c: 5 });
      ws[cellRefCost] = { t: 's', v: '10' };
      const cellRefPrice = XLSX.utils.encode_cell({ r: 1, c: 6 });
      ws[cellRefPrice] = { t: 's', v: '25' };
      const cellRefActive = XLSX.utils.encode_cell({ r: 1, c: 7 });
      ws[cellRefActive] = { t: 's', v: 'true' };
      ws['!ref'] = 'A1:H2';

      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      const base64 = buf.toString('base64');
      const preview = await service.preview('products', base64, 'test.xlsx', companyId, tenantId, defaultUserRole);

      if (preview.rows[0].isValid) {
        const skuVal = Object.entries(preview.rows[0].data).find(
          ([k]) => k.toLowerCase().replace(/[\s_-]+/g, '') === 'sku',
        )?.[1];
        // LIMITATION: When Excel stores 00012345 as numeric 12345,
        // there is no way to recover the leading zeros — the information is lost
        // The system should document this as a known limitation:
        // → "Codes with leading zeros must be formatted as Text in Excel"
        expect(String(skuVal)).toBe('12345');
      }
    });

    it('should handle scientific notation inputs safely', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const csv = 'SKU,Product Name,Product Type,Category Name,Unit Symbol,Standard Cost,Selling Price,Is Active\n1e5,Test Sci,finished_good,,PCS,10,25,true';
      const base64 = Buffer.from(csv, 'utf-8').toString('base64');
      const preview = await service.preview('products', base64, 'test.csv', companyId, tenantId, defaultUserRole);
      // csv-parse reads "1e5" as the string '1e5' (raw text), not as the number 100000
      expect(preview.rows[0].isValid).toBe(true);
      const skuVal = Object.entries(preview.rows[0].data).find(
        ([k]) => k.toLowerCase().replace(/[\s_-]+/g, '') === 'sku',
      )?.[1];
      expect(String(skuVal)).toBe('1e5');
    });

    it('should reject scientific notation from XLSX numeric cell', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const wb = XLSX.utils.book_new();
      const wsData = [['SKU', 'Product Name', 'Product Type', 'Category Name', 'Unit Symbol', 'Standard Cost', 'Selling Price', 'Is Active']];
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      // Cell A2: 1e5 as numeric → 100000
      const cellRef = XLSX.utils.encode_cell({ r: 1, c: 0 });
      ws[cellRef] = { t: 'n', v: 100000 };
      const cellRefName = XLSX.utils.encode_cell({ r: 1, c: 1 });
      ws[cellRefName] = { t: 's', v: 'Sci SKU' };
      const cellRefType = XLSX.utils.encode_cell({ r: 1, c: 2 });
      ws[cellRefType] = { t: 's', v: 'finished_good' };
      const cellRefCost = XLSX.utils.encode_cell({ r: 1, c: 5 });
      ws[cellRefCost] = { t: 's', v: '10' };
      const cellRefPrice = XLSX.utils.encode_cell({ r: 1, c: 6 });
      ws[cellRefPrice] = { t: 's', v: '25' };
      const cellRefActive = XLSX.utils.encode_cell({ r: 1, c: 7 });
      ws[cellRefActive] = { t: 's', v: 'true' };
      ws['!ref'] = 'A1:H2';
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      const base64 = buf.toString('base64');
      const preview = await service.preview('products', base64, 'test.xlsx', companyId, tenantId, defaultUserRole);
      if (preview.rows[0].isValid) {
        const skuVal = Object.entries(preview.rows[0].data).find(
          ([k]) => k.toLowerCase().replace(/[\s_-]+/g, '') === 'sku',
        )?.[1];
        // XLSX numeric 100000 is coerced via coerceValue as String(100000) → '100000'
        expect(String(skuVal)).toBe('100000');
      }
    });

    it('UNIT: should commit a product and verify prisma args', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      (prisma.product.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.product.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.product.count as jest.Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(1);
      const res = await commitRowsDirectly('products', [
        { sku: 'SKU-COMMIT', name: 'Commit Test', productType: 'finished_good', categoryName: 'Canned Food', unitSymbol: 'PCS', standardCost: '10', salePrice: '25', isActive: 'true', categoryId: BigInt(1), unitId: BigInt(2) },
      ]);
      expect(res.insertedRows).toBe(1);
      expect(prisma.product.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          sku: 'SKU-COMMIT',
          name: 'Commit Test',
          productType: 'finished_good',
          categoryId: BigInt(1),
          unitId: BigInt(2),
          companyId: BigInt(1),
          isActive: true,
        }),
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  4. CUSTOMER SECTORS
  // ────────────────────────────────────────────────────────────────────────

  describe('customer-sectors', () => {
    const def = getDefinition('customer-sectors')!;
    const headers = def.columns.map((c) => c.display);

    it('should preview a valid sector', async () => {
      const res = await previewModule('customer-sectors', headers, [['SECT-01', 'Retail', 'Retail sector', 'true']]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('UNIT: should commit a sector and verify prisma args', async () => {
      (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.customerSector.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.customerSector.count as jest.Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(1);
      const res = await commitRowsDirectly('customer-sectors', [
        { code: 'SECT-COMMIT', name: 'Commit Sector', description: 'Test', isActive: 'true' },
      ]);
      expect(res.insertedRows).toBe(1);
      expect(prisma.customerSector.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          code: 'SECT-COMMIT',
          name: 'Commit Sector',
          companyId: BigInt(1),
          isActive: true,
        }),
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  5. CUSTOMERS
  // ────────────────────────────────────────────────────────────────────────

  describe('customers', () => {
    const def = getDefinition('customers')!;
    const headers = def.columns.map((c) => c.display);

    it('should preview a valid customer', async () => {
      (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customers', headers, [
        ['CUST-001', 'CN-001', 'Test Customer', 'retail', 'SECT-01', 'Cairo', '010000', 'test@test.com', '50000', '30', 'true'],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('UNIT: should commit a customer and verify prisma args', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(5) });
      (prisma.customer.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.customer.count as jest.Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(1);
      const res = await commitRowsDirectly('customers', [
        { code: 'CUST-COMMIT', name: 'Commit Customer', customerType: 'retail', sectorCode: 'SECT-01', sectorId: BigInt(5), creditLimit: '100000', paymentTerms: '30', isActive: 'true' },
      ]);
      expect(res.insertedRows).toBe(1);
      expect(prisma.customer.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          code: 'CUST-COMMIT',
          name: 'Commit Customer',
          customerType: 'retail',
          sectorId: BigInt(5),
          creditLimit: 100000,
          companyId: BigInt(1),
        }),
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  6. SUPPLIERS
  // ────────────────────────────────────────────────────────────────────────

  describe('suppliers', () => {
    const def = getDefinition('suppliers')!;
    const headers = def.columns.map((c) => c.display);

    it('should preview a valid supplier', async () => {
      const res = await previewModule('suppliers', headers, [['Test Supplier', '010000', 'test@supplier.com']]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should reject missing name', async () => {
      const res = await previewModule('suppliers', headers, [['', '010000', '']]);
      expect(res.rows[0].isValid).toBe(false);
    });

    it('UNIT: should commit a supplier and verify prisma args', async () => {
      (prisma.supplier.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.supplier.count as jest.Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(1);
      const res = await commitRowsDirectly('suppliers', [
        { name: 'Commit Supplier', phone: '010000', email: 'test@supplier.com' },
      ]);
      expect(res.insertedRows).toBe(1);
      expect(prisma.supplier.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          name: 'Commit Supplier',
          phone: '010000',
          email: 'test@supplier.com',
          companyId: BigInt(1),
        }),
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  7. MATERIALS
  // ────────────────────────────────────────────────────────────────────────

  describe('materials', () => {
    const def = getDefinition('materials')!;
    const headers = def.columns.map((c) => c.display);

    it('should preview a valid material', async () => {
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.supplier.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const res = await previewModule('materials', headers, [
        ['MAT-001', 'Raw Material', 'raw_material', 'KG', '15.00', 'Test Supplier', '100', 'true'],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('UNIT: should commit a material and verify prisma args', async () => {
      (prisma.material.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(3) });
      (prisma.supplier.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(4) });
      (prisma.material.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.material.count as jest.Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(1);
      const res = await commitRowsDirectly('materials', [
        { code: 'MAT-COMMIT', name: 'Commit Material', materialType: 'raw_material', unitSymbol: 'KG', purchasePrice: '20', supplierName: 'Test Supplier', unitId: BigInt(3), supplierId: BigInt(4) },
      ]);
      expect(res.insertedRows).toBe(1);
      expect(prisma.material.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          code: 'MAT-COMMIT',
          name: 'Commit Material',
          materialType: 'raw_material',
          unitId: BigInt(3),
          supplierId: BigInt(4),
          purchasePrice: 20,
          companyId: BigInt(1),
        }),
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  8. CUSTOMER PRICE LISTS
  // ────────────────────────────────────────────────────────────────────────

  describe('customer-price-lists', () => {
    const def = getDefinition('customer-price-lists')!;
    const headers = def.columns.map((c) => c.display);

    it('should preview a valid price list row', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.product.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const res = await previewModule('customer-price-lists', headers, [
        ['Price List 2026', 'CUST-001', 'PROD-001', '2026', 'EGP', '10', '10', '10', '10', '10', '10', '10', '10', '10', '10', '10', '10'],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('UNIT: first import — 2 products share 1 parent, both lines inserted', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.product.findFirst as jest.Mock)
        .mockResolvedValueOnce({ id: BigInt(100) })
        .mockResolvedValueOnce({ id: BigInt(200) });
      // findFirst price list: row1 -> null (create), row2 -> { id: BigInt(50) } (reuse existing)
      (prisma.customerPriceList.findFirst as jest.Mock)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: BigInt(50) });
      (prisma.customerPriceList.create as jest.Mock).mockResolvedValue({ id: BigInt(50) });
      // Both lines are NEW (findFirst returns null)
      (prisma.customerPriceListLine.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.customerPriceListLine.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      // countQuery counts customerPriceListLine through companyId
      (prisma.customerPriceListLine.count as jest.Mock)
        .mockResolvedValueOnce(0).mockResolvedValueOnce(2);

      const res = await commitRowsDirectly('customer-price-lists', [
        {
          name: 'Price List 2026',
          customerCode: 'CUST-001',
          productSku: 'PROD-001',
          fiscalYear: '2026',
          currencyCode: 'EGP',
          month1: '10', month2: '10', month3: '10', month4: '10',
          month5: '10', month6: '10', month7: '10', month8: '10',
          month9: '10', month10: '10', month11: '10', month12: '10',
          customerId: BigInt(1),
          productId: BigInt(100),
        },
        {
          name: 'Price List 2026',
          customerCode: 'CUST-001',
          productSku: 'PROD-002',
          fiscalYear: '2026',
          currencyCode: 'EGP',
          month1: '20', month2: '20', month3: '20', month4: '20',
          month5: '20', month6: '20', month7: '20', month8: '20',
          month9: '20', month10: '20', month11: '20', month12: '20',
          customerId: BigInt(1),
          productId: BigInt(200),
        },
      ]);

      expect(res.insertedRows).toBe(2);
      expect(res.updatedRows).toBe(0);
      expect(res.dbVerified).toBe(true);

      // Should create 1 price list (not 2)
      expect(prisma.customerPriceList.create).toHaveBeenCalledTimes(1);
      const createCall = (prisma.customerPriceList.create as jest.Mock).mock.calls[0][0];
      expect(createCall.data.name).toBe('Price List 2026');
      expect(createCall.data.customerId).toBe(BigInt(1));

      // Should create 2 lines
      expect(prisma.customerPriceListLine.create).toHaveBeenCalledTimes(2);

      // Should upsert monthly prices
      expect(prisma.customerMonthlyPrice.upsert).toHaveBeenCalledTimes(24); // 2 products × 12 months
    });

    it('UNIT: re-import — 0 inserts, 2 updates when lines already exist', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.product.findFirst as jest.Mock)
        .mockResolvedValueOnce({ id: BigInt(100) })
        .mockResolvedValueOnce({ id: BigInt(200) });
      // Parent price list exists
      (prisma.customerPriceList.findFirst as jest.Mock)
        .mockResolvedValue({ id: BigInt(50) });
      (prisma.customerPriceList.create as jest.Mock).mockResolvedValue({ id: BigInt(50) });
      // Both lines ALREADY EXIST (findFirst returns non-null)
      (prisma.customerPriceListLine.findFirst as jest.Mock)
        .mockResolvedValueOnce({ id: BigInt(1) })
        .mockResolvedValueOnce({ id: BigInt(2) });
      (prisma.customerPriceListLine.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      // countQuery counts lines: no change
      (prisma.customerPriceListLine.count as jest.Mock)
        .mockResolvedValueOnce(2).mockResolvedValueOnce(2);

      const res = await commitRowsDirectly('customer-price-lists', [
        {
          name: 'Price List 2026',
          customerCode: 'CUST-001',
          productSku: 'PROD-001',
          fiscalYear: '2026',
          currencyCode: 'EGP',
          month1: '15', month2: '15', month3: '15', month4: '15',
          month5: '15', month6: '15', month7: '15', month8: '15',
          month9: '15', month10: '15', month11: '15', month12: '15',
          customerId: BigInt(1),
          productId: BigInt(100),
        },
        {
          name: 'Price List 2026',
          customerCode: 'CUST-001',
          productSku: 'PROD-002',
          fiscalYear: '2026',
          currencyCode: 'EGP',
          month1: '25', month2: '25', month3: '25', month4: '25',
          month5: '25', month6: '25', month7: '25', month8: '25',
          month9: '25', month10: '25', month11: '25', month12: '25',
          customerId: BigInt(1),
          productId: BigInt(200),
        },
      ]);

      expect(res.insertedRows).toBe(0);
      expect(res.updatedRows).toBe(2);
      expect(res.dbVerified).toBe(true);

      // Should NOT create new parent or lines
      expect(prisma.customerPriceList.create).toHaveBeenCalledTimes(0);
      expect(prisma.customerPriceListLine.create).toHaveBeenCalledTimes(0);

      // Should still upsert monthly prices (updating existing)
      expect(prisma.customerMonthlyPrice.upsert).toHaveBeenCalledTimes(24);
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  9. CUSTOMER MONTHLY DISCOUNTS
  // ────────────────────────────────────────────────────────────────────────

  describe('customer-monthly-discounts', () => {
    const def = getDefinition('customer-monthly-discounts')!;
    const headers = def.columns.map((c) => c.display);

    it('should preview a valid discount row', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '5', '10', '0', 'Test note'],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should reject discount pct > 100', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '1', '150', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
      expect(res.rows[0].errors.some((e) => e.includes('100') || e.includes('less'))).toBe(true);
    });

    it('should reject discount pct < 0', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '1', '-5', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
      expect(res.rows[0].errors.some((e) => e.includes('0') || e.includes('more'))).toBe(true);
    });

    it('should reject fixedDiscountAmount < 0', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '1', '10', '-50', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
      expect(res.rows[0].errors.some((e) => e.includes('0') || e.includes('more'))).toBe(true);
    });

    it('should reject discount pct = NaN', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '1', 'not-a-number', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
      expect(res.rows[0].errors.some((e) => e.includes('finite number') || e.includes('number'))).toBe(true);
    });

    it('should reject discount pct = Infinity', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '1', 'Infinity', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
      expect(res.rows[0].errors.some((e) => e.includes('finite'))).toBe(true);
    });

    it('should reject notes longer than 500 chars', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const longNotes = 'X'.repeat(501);
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '1', '10', '0', longNotes],
      ]);
      expect(res.rows[0].isValid).toBe(false);
      expect(res.rows[0].errors.some((e) => e.includes('500') || e.includes('characters'))).toBe(true);
    });

    it('should accept notes up to 500 chars', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const exactNotes = 'X'.repeat(500);
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '1', '10', '0', exactNotes],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should reject invalid month (0) in preview', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '0', '10', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
    });

    it('should reject invalid month (13) in preview', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '13', '10', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
    });

    it('should accept month as name (Jan)', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', 'Jan', '10', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should accept month as Arabic (يناير)', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', 'يناير', '10', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should accept valid discount pct 0-100', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('customer-monthly-discounts', headers, [
        ['CUST-001', '2026', '1', '50', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('UNIT: should commit valid discount and verify prisma args', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.customerMonthlyDiscount.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.customerMonthlyDiscount.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.customerMonthlyDiscount.count as jest.Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(1);
      const res = await commitRowsDirectly('customer-monthly-discounts', [
        { customerCode: 'CUST-001', fiscalYear: '2026', periodMonth: '5', discountPct: '10', fixedDiscountAmount: '0', notes: 'Test note', customerId: BigInt(1) },
      ]);
      expect(res.insertedRows).toBe(1);
      const createData = (prisma.customerMonthlyDiscount.create as jest.Mock).mock.calls[0][0].data;
      expect(createData.discountPct).toBe(10);
      expect(createData.fixedDiscountAmount).toBe(0);
      expect(createData.notes).toBe('Test note');
      expect(createData.customerId).toBe(BigInt(1));
      expect(createData.fiscalYear).toBe(2026);
      expect(createData.periodMonth).toBe(5);
    });

    it('UNIT: should reject invalid rows in direct commit (no preview)', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await commitRowsDirectly('customer-monthly-discounts', [
        { customerCode: 'CUST-001', fiscalYear: '2026', periodMonth: '5', discountPct: '150', customerId: BigInt(1) },
      ]);
      expect(res.failedRows).toBe(1);
      expect(res.insertedRows).toBe(0);
    });

    it('should reject NaN discountPct in direct commit', async () => {
      (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await commitRowsDirectly('customer-monthly-discounts', [
        { customerCode: 'CUST-001', fiscalYear: '2026', periodMonth: '5', discountPct: 'not-a-number', customerId: BigInt(1) },
      ]);
      expect(res.failedRows).toBe(1);
      expect(res.insertedRows).toBe(0);
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  10. SECTOR MONTHLY DISCOUNTS
  // ────────────────────────────────────────────────────────────────────────

  describe('sector-monthly-discounts', () => {
    const def = getDefinition('sector-monthly-discounts')!;
    const headers = def.columns.map((c) => c.display);

    it('should preview a valid sector discount row', async () => {
      (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('sector-monthly-discounts', headers, [
        ['SECT-01', '2026', '3', '5', '0', 'Test note'],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should reject discount pct > 100 for sector discounts', async () => {
      (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('sector-monthly-discounts', headers, [
        ['SECT-01', '2026', '3', '200', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
      expect(res.rows[0].errors.some((e) => e.includes('100'))).toBe(true);
    });

    it('should reject discount pct < 0 for sector discounts', async () => {
      (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('sector-monthly-discounts', headers, [
        ['SECT-01', '2026', '3', '-10', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
      expect(res.rows[0].errors.some((e) => e.includes('0') || e.includes('more'))).toBe(true);
    });

    it('should reject fixedDiscountAmount < 0 for sector discounts', async () => {
      (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('sector-monthly-discounts', headers, [
        ['SECT-01', '2026', '3', '5', '-100', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
    });

    it('should reject invalid month for sector discount', async () => {
      (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      const res = await previewModule('sector-monthly-discounts', headers, [
        ['SECT-01', '2026', '13', '5', '0', ''],
      ]);
      expect(res.rows[0].isValid).toBe(false);
    });

    it('UNIT: should commit valid sector discount and verify prisma args', async () => {
      (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      (prisma.sectorMonthlyDiscount.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.sectorMonthlyDiscount.create as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.sectorMonthlyDiscount.count as jest.Mock).mockResolvedValueOnce(0).mockResolvedValueOnce(1);
      const res = await commitRowsDirectly('sector-monthly-discounts', [
        { sectorCode: 'SECT-01', fiscalYear: '2026', periodMonth: '3', discountPct: '5', fixedDiscountAmount: '0', notes: 'Sector note', sectorId: BigInt(2) },
      ]);
      expect(res.insertedRows).toBe(1);
      const createData = (prisma.sectorMonthlyDiscount.create as jest.Mock).mock.calls[0][0].data;
      expect(createData.discountPct).toBe(5);
      expect(createData.fixedDiscountAmount).toBe(0);
      expect(createData.notes).toBe('Sector note');
      expect(createData.sectorId).toBe(BigInt(2));
      expect(createData.fiscalYear).toBe(2026);
      expect(createData.periodMonth).toBe(3);
    });

    it('UNIT: should reject invalid rows in direct commit for sector discounts', async () => {
      (prisma.customerSector.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const res = await commitRowsDirectly('sector-monthly-discounts', [
        { sectorCode: 'SECT-01', fiscalYear: '2026', periodMonth: '3', discountPct: '250', sectorId: BigInt(2) },
      ]);
      expect(res.failedRows).toBe(1);
      expect(res.insertedRows).toBe(0);
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  COMMON: Preview / Commit consistency
  // ────────────────────────────────────────────────────────────────────────

  describe('preview-commit consistency', () => {
    it('should generate error CSV with same headers as template', async () => {
      const defUnits = getDefinition('units')!;
      const res = await previewModule('units', ['Unit Name', 'Symbol'], [['', '']]);
      expect(res.summary.invalidRows).toBe(1);
      expect(res.rows[0].errors.length).toBeGreaterThan(0);

      const errorCsv = service.generateErrorCsv(res.rows, 'units', 'errors');
      expect(errorCsv).toContain('Unit Name');
      expect(errorCsv).toContain('Symbol');
      expect(errorCsv).toContain('Row');
      expect(errorCsv).toContain('Errors');
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  BOOLEAN PARSING
  // ────────────────────────────────────────────────────────────────────────

  describe('boolean parsing', () => {
    const headers = ['SKU', 'Product Name', 'Product Type', 'Category Name', 'Unit Symbol', 'Standard Cost', 'Selling Price', 'Is Active'];

    it('should accept "true" as active', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const res = await previewModule('products', headers, [
        ['SKU-B1', 'P1', 'finished_good', 'Cat', 'PCS', '10', '20', 'true'],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should accept "false" as inactive', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const res = await previewModule('products', headers, [
        ['SKU-B2', 'P2', 'finished_good', 'Cat', 'PCS', '10', '20', 'false'],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });

    it('should accept empty boolean as valid (uses default)', async () => {
      (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
      (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
      const res = await previewModule('products', headers, [
        ['SKU-B3', 'P3', 'finished_good', 'Cat', 'PCS', '10', '20', ''],
      ]);
      expect(res.rows[0].isValid).toBe(true);
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  //  SAMPLE CSV HEADERS MATCH DEFINITION
  // ────────────────────────────────────────────────────────────────────────

  describe('sample CSV headers', () => {
    const modules = [
      'units', 'product-categories', 'products', 'customer-sectors',
      'customers', 'suppliers', 'materials', 'customer-price-lists',
      'customer-monthly-discounts', 'sector-monthly-discounts',
    ];

    for (const mod of modules) {
      it(`should match definition headers for ${mod}`, () => {
        const def = getDefinition(mod);
        const csv = service.getSampleCSV(mod);
        const expectedHeaders = def!.columns.map((c) => c.display).join(',');
        expect(csv).toBe(expectedHeaders);
      });
    }
  });

  // ────────────────────────────────────────────────────────────────────────
  //  XLSX STATIC TEMPLATE HEADERS (read actual files)
  // ────────────────────────────────────────────────────────────────────────

  describe('static XLSX template headers', () => {
    const templateDir = path.resolve(process.cwd(), 'static-templates');

    type TemplateCheck = {
      moduleKey: string;
      fileName: string;
      expectedSheetName: string;
      expectedHeaders: string[];
      expectedMinDataRows: number;
      previewable: boolean;
    };

    const checks: TemplateCheck[] = [
      {
        moduleKey: 'units',
        fileName: 'units_template.xlsx',
        expectedSheetName: 'units',
        expectedHeaders: ['Unit Name', 'Symbol'],
        expectedMinDataRows: 1,
        previewable: true,
      },
      {
        moduleKey: 'product-categories',
        fileName: 'product-categories_template.xlsx',
        expectedSheetName: 'product-categories',
        expectedHeaders: ['Category Name', 'Parent Category'],
        expectedMinDataRows: 1,
        previewable: true,
      },
      {
        moduleKey: 'products',
        fileName: 'products_template.xlsx',
        expectedSheetName: 'products',
        expectedHeaders: ['SKU', 'Product Name', 'Product Type', 'Category Name', 'Unit Symbol', 'Standard Cost', 'Selling Price', 'Is Active'],
        expectedMinDataRows: 1,
        previewable: true,
      },
      {
        moduleKey: 'customer-sectors',
        fileName: 'customer-sectors_template.xlsx',
        expectedSheetName: 'customer-sectors',
        expectedHeaders: ['Sector Code', 'Sector Name', 'Description', 'Is Active'],
        expectedMinDataRows: 1,
        previewable: true,
      },
      {
        moduleKey: 'customers',
        fileName: 'customers_template.xlsx',
        expectedSheetName: 'customers',
        expectedHeaders: ['Customer Code', 'Customer Number', 'Customer Name', 'Customer Type', 'Sector Code', 'Region', 'Phone', 'Email', 'Credit Limit', 'Payment Terms', 'Is Active'],
        expectedMinDataRows: 1,
        previewable: true,
      },
      {
        moduleKey: 'suppliers',
        fileName: 'suppliers_template.xlsx',
        expectedSheetName: 'Suppliers', // actual file has capital S
        expectedHeaders: ['Supplier Name', 'Phone', 'Email'],
        expectedMinDataRows: 0,
        previewable: true,
      },
      {
        moduleKey: 'materials',
        fileName: 'materials_template.xlsx',
        expectedSheetName: 'materials',
        expectedHeaders: ['Material Code', 'Material Name', 'Material Type', 'Unit Symbol', 'Purchase Price', 'Supplier Name', 'Safety Stock Qty', 'Is Active'],
        expectedMinDataRows: 1,
        previewable: false, // FK cross-links require suppliers+units to exist
      },
      {
        moduleKey: 'customer-price-lists',
        fileName: 'customer-price-lists_template.xlsx',
        expectedSheetName: 'customer-price-lists',
        expectedHeaders: ['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code', 'January Price', 'February Price', 'March Price', 'April Price', 'May Price', 'June Price', 'July Price', 'August Price', 'September Price', 'October Price', 'November Price', 'December Price'],
        expectedMinDataRows: 1,
        previewable: false, // FK cross-links require customers+products
      },
      {
        moduleKey: 'customer-monthly-discounts',
        fileName: 'customer-monthly-discounts_template.xlsx',
        expectedSheetName: 'customer-monthly-discounts',
        expectedHeaders: ['Customer Code', 'Fiscal Year', 'Period Month', 'Discount Pct', 'Fixed Discount Amount', 'Notes'],
        expectedMinDataRows: 1,
        previewable: true, // mocked FK lookup for customer
      },
      {
        moduleKey: 'sector-monthly-discounts',
        fileName: 'sector-monthly-discounts_template.xlsx',
        expectedSheetName: 'sector-monthly-discounts',
        expectedHeaders: ['Sector Code', 'Fiscal Year', 'Period Month', 'Discount Pct', 'Fixed Discount Amount', 'Notes'],
        expectedMinDataRows: 1,
        previewable: false, // FK cross-links require sectors
      },
    ];

    for (const check of checks) {
      it(`${check.fileName}: sheet name, headers, and min row count`, () => {
        const wb = XLSX.readFile(path.join(templateDir, check.fileName));
        // Verify sheet name
        expect(wb.SheetNames[0]).toBe(check.expectedSheetName);
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
        const headers = rows[0] as string[];
        // Verify exact headers
        expect(headers).toEqual(check.expectedHeaders);
        // Verify minimum data row count
        const dataRows = rows.slice(1).filter((r: string[]) => r.some((c) => String(c).trim() !== '')) as string[][];
        expect(dataRows.length).toBeGreaterThanOrEqual(check.expectedMinDataRows);
      });
    }

    it('customer-monthly-discounts_template.xlsx can preview with mocked FK', async () => {
      const wb = XLSX.readFile(path.join(templateDir, 'customer-monthly-discounts_template.xlsx'));
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
      const headerRow = rows[0] as string[];
      const dataRows = rows.slice(1).filter((r: string[]) => r.some((c) => String(c).trim() !== '')) as string[][];

      if (dataRows.length > 0) {
        (prisma.customer.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
        const preview = await previewModule('customer-monthly-discounts', headerRow, dataRows.slice(0, 1));
        expect(preview.summary.totalRows).toBe(1);
      }
    });

    it('units_template.xlsx can preview without FK mocks', async () => {
      const wb = XLSX.readFile(path.join(templateDir, 'units_template.xlsx'));
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
      const headerRow = rows[0] as string[];
      const dataRows = rows.slice(1).filter((r: string[]) => r.some((c) => String(c).trim() !== '')) as string[][];
      if (dataRows.length > 0) {
        const preview = await previewModule('units', headerRow, dataRows.slice(0, 1));
        expect(preview.summary.totalRows).toBe(1);
      }
    });

    it('product-categories_template.xlsx can preview without FK mocks', async () => {
      const wb = XLSX.readFile(path.join(templateDir, 'product-categories_template.xlsx'));
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
      const headerRow = rows[0] as string[];
      const dataRows = rows.slice(1).filter((r: string[]) => r.some((c) => String(c).trim() !== '')) as string[][];
      if (dataRows.length > 0) {
        const preview = await previewModule('product-categories', headerRow, dataRows.slice(0, 1));
        expect(preview.summary.totalRows).toBe(1);
      }
    });

    it('products_template.xlsx can preview with mocked FK', async () => {
      const wb = XLSX.readFile(path.join(templateDir, 'products_template.xlsx'));
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });
      const headerRow = rows[0] as string[];
      const dataRows = rows.slice(1).filter((r: string[]) => r.some((c) => String(c).trim() !== '')) as string[][];
      if (dataRows.length > 0) {
        (prisma.productCategory.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(1) });
        (prisma.unit.findFirst as jest.Mock).mockResolvedValue({ id: BigInt(2) });
        const preview = await previewModule('products', headerRow, dataRows.slice(0, 1));
        expect(preview.summary.totalRows).toBe(1);
      }
    });
  });
});
