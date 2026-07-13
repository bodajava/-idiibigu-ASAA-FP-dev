import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { json, urlencoded } from 'express';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../src/prisma.service';
import * as XLSX from 'xlsx';

describe('Customer Domain Enterprise (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let companyId: string;
  let companyId2: string; // for isolation testing
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(json({ limit: '50mb' }));
    app.use(urlencoded({ extended: true, limit: '50mb' }));
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();

    prisma = app.get(PrismaService);

    // Login as Admin
    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@idiibi.com', password: 'Admin@123456' });

    authToken = loginRes.body.accessToken;

    companyId = '1';
    companyId2 = '2';
  }, 120_000);

  afterAll(async () => {
    const prismaService = app.get(PrismaService);
    await prismaService.$disconnect();
    await app.close();
  });

  const h = (compId = companyId) => ({
    Authorization: `Bearer ${authToken}`,
    'x-company-id': compId,
    'x-tenant-id': '1',
  });

  describe('Customer CRUD & Constraints', () => {
    let createdCustomerId: string;
    let customerCode = `CUST-E2E-${Date.now().toString(36)}`;
    let sectorId: string;

    it('should create a customer sector first', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/customer-sectors')
        .set(h())
        .send({
          code: `SEC-${Date.now().toString(36)}`,
          name: 'E2E Test Sector',
          description: 'E2E testing description',
        });
      
      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      sectorId = res.body.id;
    });

    it('should fail creating customer with invalid email format', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/customers')
        .set(h())
        .send({
          code: customerCode,
          name: 'E2E Test Customer',
          email: 'invalid-email',
          phone: '01011112222',
        });
      
      expect(res.status).toBe(400);
    });

    it('should create customer with email, phone, customerNumber and sectorId', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/customers')
        .set(h())
        .send({
          code: customerCode,
          name: 'E2E Test Customer',
          email: 'e2e@customer.com',
          phone: '01011112222',
          customerNumber: `NUM-${Date.now().toString(36)}`,
          sectorId,
          creditLimit: 15000,
          paymentTerms: 45,
          customerType: 'wholesale',
        });
      
      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.code).toBe(customerCode);
      expect(res.body.email).toBe('e2e@customer.com');
      expect(res.body.phone).toBe('01011112222');
      expect(res.body.sectorId).toBe(sectorId);
      createdCustomerId = res.body.id;
    });

    it('should enforce unique customer code within the same company', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/customers')
        .set(h())
        .send({
          code: customerCode,
          name: 'Duplicate Customer',
        });
      
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('already exists');
    });

    it('should enforce company isolation (can create same code in different company)', async () => {
      if (companyId2 !== '999999') {
        const res = await request(app.getHttpServer())
          .post('/api/customers')
          .set(h(companyId2))
          .send({
            code: customerCode,
            name: 'Same Code Customer Comp 2',
          });
        
        expect(res.status).toBe(201);
      }
    });

    it('should update customer and increment version', async () => {
      const fetchRes = await request(app.getHttpServer())
        .get(`/api/customers/${createdCustomerId}`)
        .set(h());
      
      expect(fetchRes.status).toBe(200);
      const currentVersion = fetchRes.body.version;

      const updateRes = await request(app.getHttpServer())
        .patch(`/api/customers/${createdCustomerId}`)
        .set(h())
        .send({
          name: 'Updated E2E Customer',
          version: currentVersion,
        });
      
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.name).toBe('Updated E2E Customer');
      expect(updateRes.body.version).toBe(currentVersion + 1);
    });

    it('should reject update with conflict error on stale version (Optimistic Locking)', async () => {
      const fetchRes = await request(app.getHttpServer())
        .get(`/api/customers/${createdCustomerId}`)
        .set(h());
      
      const currentVersion = fetchRes.body.version;

      const updateRes = await request(app.getHttpServer())
        .patch(`/api/customers/${createdCustomerId}`)
        .set(h())
        .send({
          name: 'Stale Update',
          version: currentVersion - 1,
        });
      
      expect(updateRes.status).toBe(409);
    });

    it('should create customer monthly discount and customer price list', async () => {
      // Create discount
      const discRes = await request(app.getHttpServer())
        .post('/api/customer-monthly-discounts')
        .set(h())
        .send({
          customerId: createdCustomerId,
          fiscalYear: 2026,
          periodMonth: 1,
          discountPct: 10,
          notes: 'Promo discount',
        });
      expect(discRes.status).toBe(201);

      // Create price list
      const plRes = await request(app.getHttpServer())
        .post('/api/customer-price-lists')
        .set(h())
        .send({
          name: 'Standard E2E Prices',
          customerId: createdCustomerId,
          fiscalYear: 2026,
        });
      expect(plRes.status).toBe(201);
    });

    describe('Customer pricing precedence in Forecast calculations', () => {
      let productId: string;
      let sectorId: string;
      let customerId: string;
      let revenueAccountId: string;

      it('should setup sector, customer, product, and revenue account', async () => {
        // Get revenue account
        const revAcc = await prisma.account.findFirst({
          where: { code: '4000', companyId: BigInt(companyId) },
        });
        expect(revAcc).toBeDefined();
        await prisma.account.update({
          where: { id: revAcc!.id },
          data: { isActive: true },
        });
        revenueAccountId = revAcc!.id.toString();

        // Create Sector
        const sectorRes = await request(app.getHttpServer())
          .post('/api/customer-sectors')
          .set(h())
          .send({
            code: `SEC-CALC-${Date.now().toString(36)}`,
            name: 'Calc Test Sector',
          });
        expect(sectorRes.status).toBe(201);
        sectorId = sectorRes.body.id;

        // Create Customer
        const custRes = await request(app.getHttpServer())
          .post('/api/customers')
          .set(h())
          .send({
            code: `CUST-CALC-${Date.now().toString(36)}`,
            name: 'Calc Test Customer',
            customerNumber: `NUM-CALC-${Date.now().toString(36)}`,
            sectorId,
          });
        expect(custRes.status).toBe(201);
        customerId = custRes.body.id;

        // Create Product
        const prodRes = await request(app.getHttpServer())
          .post('/api/products')
          .set(h())
          .send({
            sku: `PROD-CALC-${Date.now().toString(36)}`,
            name: 'Calc Test Product',
            salePrice: 100.0,
            standardCost: 50.0,
          });
        expect(prodRes.status).toBe(201);
        productId = prodRes.body.id;
      });

      it('should create customer price list (month 5 = 150, month 6/7 = 175), May Customer discount (5%), and May/June Sector discounts (20%)', async () => {
        // Create price list with lines & monthly prices
        const plRes = await request(app.getHttpServer())
          .post('/api/customer-price-lists')
          .set(h())
          .send({
            name: 'Calc Price List',
            customerId,
            fiscalYear: 2026,
            lines: [
              {
                productId,
                monthlyPrices: [
                  { periodMonth: 5, unitPrice: 150.0, notes: 'May Price' },
                  { periodMonth: 6, unitPrice: 175.0, notes: 'June Price' },
                  { periodMonth: 7, unitPrice: 175.0, notes: 'July Price' },
                ],
              },
            ],
          });
        expect(plRes.status).toBe(201);

        // Create May Customer Discount (5%)
        const custDiscRes = await request(app.getHttpServer())
          .post('/api/customer-monthly-discounts')
          .set(h())
          .send({
            customerId,
            fiscalYear: 2026,
            periodMonth: 5,
            discountPct: 5.0,
          });
        expect(custDiscRes.status).toBe(201);

        // Create May Sector Discount (20%)
        const secDiscMay = await request(app.getHttpServer())
          .post('/api/sector-monthly-discounts')
          .set(h())
          .send({
            sectorId,
            fiscalYear: 2026,
            periodMonth: 5,
            discountPct: 20.0,
          });
        expect(secDiscMay.status).toBe(201);

        // Create June Sector Discount (20%)
        const secDiscJune = await request(app.getHttpServer())
          .post('/api/sector-monthly-discounts')
          .set(h())
          .send({
            sectorId,
            fiscalYear: 2026,
            periodMonth: 6,
            discountPct: 20.0,
          });
        expect(secDiscJune.status).toBe(201);
      });

      it('should calculate forecast correctly matching Cases A, B, and C', async () => {
        // Clear any conflicts
        await prisma.forecastLine.deleteMany({
          where: { forecastCycle: { companyId: BigInt(companyId), fiscalYear: 2026 } }
        });
        await prisma.forecastCycle.deleteMany({
          where: { companyId: BigInt(companyId), fiscalYear: 2026 }
        });
        await prisma.budgetLine.deleteMany({
          where: { budgetCycle: { companyId: BigInt(companyId), fiscalYear: 2026 } }
        });
        await prisma.budgetCycle.deleteMany({
          where: { companyId: BigInt(companyId), fiscalYear: 2026 }
        });

        // Create an approved budget cycle for FY26
        const budgetCycle = await prisma.budgetCycle.create({
          data: {
            companyId: BigInt(companyId),
            name: 'Calc Test Budget FY26',
            fiscalYear: 2026,
            status: 'approved',
            createdBy: BigInt(1),
          },
        });

        // Add budget lines for Month 5, 6, and 7 (Quantity 10)
        await prisma.budgetLine.createMany({
          data: [
            {
              budgetCycleId: budgetCycle.id,
              accountId: BigInt(revenueAccountId),
              customerId: BigInt(customerId),
              productId: BigInt(productId),
              periodMonth: 5,
              quantity: new Prisma.Decimal(10.0),
              unitPrice: new Prisma.Decimal(100.0),
              amount: new Prisma.Decimal(1000.0),
            },
            {
              budgetCycleId: budgetCycle.id,
              accountId: BigInt(revenueAccountId),
              customerId: BigInt(customerId),
              productId: BigInt(productId),
              periodMonth: 6,
              quantity: new Prisma.Decimal(10.0),
              unitPrice: new Prisma.Decimal(100.0),
              amount: new Prisma.Decimal(1000.0),
            },
            {
              budgetCycleId: budgetCycle.id,
              accountId: BigInt(revenueAccountId),
              customerId: BigInt(customerId),
              productId: BigInt(productId),
              periodMonth: 7,
              quantity: new Prisma.Decimal(10.0),
              unitPrice: new Prisma.Decimal(100.0),
              amount: new Prisma.Decimal(1000.0),
            },
          ],
        });

        // Create a Forecast Cycle (rolling forecast, basePeriod = 2026-04-01)
        const forecastRes = await request(app.getHttpServer())
          .post('/api/forecasts')
          .set(h())
          .send({
            name: 'Calc Test Forecast FY26',
            fiscalYear: 2026,
            basePeriod: '2026-04-01',
            method: 'rolling',
          });
        expect(forecastRes.status).toBe(201);
        const forecastCycleId = forecastRes.body.id;

        // Trigger line generation
        const genRes = await request(app.getHttpServer())
          .post(`/api/forecasts/${forecastCycleId}/generate`)
          .set(h());
        expect(genRes.status).toBe(201);

        // Retrieve generated forecast lines
        const lines = await prisma.forecastLine.findMany({
          where: {
            forecastCycleId: BigInt(forecastCycleId),
            productId: BigInt(productId),
            customerId: BigInt(customerId),
          },
          orderBy: { periodMonth: 'asc' },
        });
        expect(lines.length).toBe(3);

        const lineMay = lines.find(l => l.periodMonth === 5)!;
        const lineJune = lines.find(l => l.periodMonth === 6)!;
        const lineJuly = lines.find(l => l.periodMonth === 7)!;

        // Case A (May): Customer Price = 150, Customer Discount = 5% overrides Sector Discount = 20%
        // Net Unit Price = 150 * 0.95 = 142.5
        // Net Sales Amount = 10 * 142.5 = 1425
        expect(Number(lineMay.unitPrice)).toBe(142.5);
        expect(Number(lineMay.amount)).toBe(1425);

        // Case B (June): Customer Price = 175, No Customer Discount, Sector Discount = 20% fallback applies
        // Net Unit Price = 175 * 0.8 = 140
        // Net Sales Amount = 10 * 140 = 1400
        expect(Number(lineJune.unitPrice)).toBe(140);
        expect(Number(lineJune.amount)).toBe(1400);

        // Case C (July): Customer Price = 175, No Customer Discount, No Sector Discount -> 0% discount
        // Net Unit Price = 175
        // Net Sales Amount = 10 * 175 = 1750
        expect(Number(lineJuly.unitPrice)).toBe(175);
        expect(Number(lineJuly.amount)).toBe(1750);
      });
    });

    describe('Customer Excel Round-Trip and Price/Discount overrides', () => {
      let testProductSku: string;
      let testProductDbId: string;

      it('should ensure test product exists', async () => {
        const prod = await prisma.product.findFirst({
          where: { companyId: BigInt(companyId), sku: 'PROD-EXCEL-TEST', deletedAt: null },
        });
        if (prod) {
          testProductSku = prod.sku;
          testProductDbId = prod.id.toString();
        } else {
          const newProd = await prisma.product.create({
            data: {
              companyId: BigInt(companyId),
              sku: 'PROD-EXCEL-TEST',
              name: 'Excel Test Product',
              salePrice: new Prisma.Decimal(100.0),
              standardCost: new Prisma.Decimal(50.0),
            },
          });
          testProductSku = newProd.sku;
          testProductDbId = newProd.id.toString();
        }
      });

      it('should execute a complete Excel Round-Trip', async () => {
        // Clear any old data for this test customer to ensure clean slate
        const oldCust = await prisma.customer.findFirst({
          where: { code: 'CUST-EXCEL-001', companyId: BigInt(companyId) }
        });
        if (oldCust) {
          await prisma.customerMonthlyPrice.deleteMany({
            where: { priceListLine: { priceList: { customerId: oldCust.id } } }
          });
          await prisma.customerPriceListLine.deleteMany({
            where: { priceList: { customerId: oldCust.id } }
          });
          await prisma.customerPriceList.deleteMany({
            where: { customerId: oldCust.id }
          });
          await prisma.customerMonthlyDiscount.deleteMany({
            where: { customerId: oldCust.id }
          });
          await prisma.customer.deleteMany({
            where: { id: oldCust.id }
          });
        }

        const oldSector = await prisma.customerSector.findFirst({
          where: { code: 'SEC-EXCEL-001', companyId: BigInt(companyId) }
        });
        if (oldSector) {
          await prisma.sectorMonthlyDiscount.deleteMany({
            where: { sectorId: oldSector.id }
          });
          await prisma.customerSector.deleteMany({
            where: { id: oldSector.id }
          });
        }

        // 1. Download template
        const downloadRes = await request(app.getHttpServer())
          .get('/api/excel-integration/templates/client-workbook')
          .set(h())
          .parse((res, cb) => {
            const chunks: any[] = [];
            res.on('data', (chunk) => chunks.push(chunk));
            res.on('end', () => cb(null, Buffer.concat(chunks)));
          });
        expect(downloadRes.status).toBe(200);
        expect(downloadRes.headers['content-type']).toContain('spreadsheetml');

        // 2. Open workbook programmatically
        const wb = XLSX.read(downloadRes.body, { type: 'buffer' });
        expect(wb.SheetNames).toContain('Customer Sectors');
        expect(wb.SheetNames).toContain('Customers');
        expect(wb.SheetNames).toContain('Customer Price Lists');
        expect(wb.SheetNames).toContain('Customer Monthly Discounts');

        // 3. Helper to import a module's worksheet via preview/commit API endpoints
        const importModule = async (moduleName: string, sheetName: string, rows: any[][]) => {
          const newWb = XLSX.utils.book_new();
          const ws = { ...wb.Sheets[sheetName] };
          XLSX.utils.sheet_add_aoa(ws, rows, { origin: 1 });
          XLSX.utils.book_append_sheet(newWb, ws, sheetName);
          
          const base64Content = XLSX.write(newWb, { type: 'base64', bookType: 'xlsx' });
          
          const previewRes = await request(app.getHttpServer())
            .post('/api/imports/preview')
            .set(h())
            .send({
              module: moduleName,
              fileContent: base64Content,
              fileName: `${moduleName}.xlsx`
            });
          expect(previewRes.status).toBe(200);
          if (previewRes.body.summary.validRows < 1) {
            console.log('PREVIEW ERROR:', JSON.stringify(previewRes.body, null, 2));
          }
          expect(previewRes.body.summary.validRows).toBeGreaterThanOrEqual(1);

          const commitRes = await request(app.getHttpServer())
            .post('/api/imports/commit')
            .set(h())
            .send({
              module: moduleName,
              rows: previewRes.body.rows.filter((r: any) => r.isValid).map((r: any) => r.data)
            });
          expect(commitRes.status).toBe(200);
          expect(commitRes.body.dbVerified).toBe(true);
        };

        // 4. Import Customer Sector
        await importModule('customer-sectors', 'Customer Sectors', [
          ['SEC-EXCEL-001', 'Excel Sector 001', 'Description', 'true']
        ]);

        // 5. Import Customer
        await importModule('customers', 'Customers', [
          ['CUST-EXCEL-001', 'NUM-EXCEL-001', 'Excel Cust Name', 'wholesale', 'SEC-EXCEL-001', 'Cairo', '01011112222', 'excel@customer.com', '50000', '45', 'true']
        ]);

        // 6. Import Customer Price List (May Price = 150, June Price = 175)
        await importModule('customer-price-lists', 'Customer Price Lists', [
          ['Excel Price List 2026', 'CUST-EXCEL-001', testProductSku, '2026', 'USD', '0', '0', '0', '0', '150', '175', '0', '0', '0', '0', '0', '0']
        ]);

        // 7. Import Customer Monthly Discounts (May = 5%, June = 10%)
        await importModule('customer-monthly-discounts', 'Customer Monthly Discounts', [
          ['CUST-EXCEL-001', '2026', '5', '5'],
          ['CUST-EXCEL-001', '2026', '6', '10']
        ]);

        // 9. Verify database values
        const dbCustomer = await prisma.customer.findFirst({
          where: { code: 'CUST-EXCEL-001', companyId: BigInt(companyId), deletedAt: null },
          include: {
            priceLists: {
              include: {
                lines: {
                  include: {
                    monthlyPrices: true,
                  },
                },
              },
            },
            customerMonthlyDiscounts: true,
          },
        });
        expect(dbCustomer).toBeDefined();
        expect(dbCustomer!.name).toBe('Excel Cust Name');

        // Verify prices
        const priceList = dbCustomer!.priceLists[0];
        expect(priceList).toBeDefined();
        const line = priceList.lines.find(l => l.productId.toString() === testProductDbId);
        expect(line).toBeDefined();

        const mayPrice = line!.monthlyPrices.find(p => p.periodMonth === 5);
        const junePrice = line!.monthlyPrices.find(p => p.periodMonth === 6);
        expect(mayPrice).toBeDefined();
        expect(junePrice).toBeDefined();
        expect(Number(mayPrice!.unitPrice)).toBe(150);
        expect(Number(junePrice!.unitPrice)).toBe(175);

        // Verify discounts
        const mayDiscount = dbCustomer!.customerMonthlyDiscounts.find(d => d.periodMonth === 5);
        const juneDiscount = dbCustomer!.customerMonthlyDiscounts.find(d => d.periodMonth === 6);
        expect(mayDiscount).toBeDefined();
        expect(juneDiscount).toBeDefined();
        expect(Number(mayDiscount!.discountPct)).toBe(5);
        expect(Number(juneDiscount!.discountPct)).toBe(10);

        // Verify Master Product salePrice did not change
        const masterProd = await prisma.product.findUnique({
          where: { id: BigInt(testProductDbId) },
        });
        expect(Number(masterProd!.salePrice)).toBe(100.0);
      });

      it('should calculate forecast using custom price list override and discount precedence', async () => {
        // Clear any conflicts
        await prisma.forecastLine.deleteMany({
          where: { forecastCycle: { companyId: BigInt(companyId), fiscalYear: 2026 } }
        });
        await prisma.forecastCycle.deleteMany({
          where: { companyId: BigInt(companyId), fiscalYear: 2026 }
        });
        await prisma.budgetLine.deleteMany({
          where: { budgetCycle: { companyId: BigInt(companyId), fiscalYear: 2026 } }
        });
        await prisma.budgetCycle.deleteMany({
          where: { companyId: BigInt(companyId), fiscalYear: 2026 }
        });

        // Customer Monthly Price = 150, Customer Monthly Discount = 5%, Sector Monthly Discount = 20%, Qty = 10
        const sector = await prisma.customerSector.findFirst({
          where: { code: 'SEC-EXCEL-001', companyId: BigInt(companyId) }
        });
        expect(sector).toBeDefined();

        await request(app.getHttpServer())
          .post('/api/sector-monthly-discounts')
          .set(h())
          .send({
            sectorId: sector!.id.toString(),
            fiscalYear: 2026,
            periodMonth: 5,
            discountPct: 20.0,
          });

        // Setup Approved Budget Cycle & Line
        const budgetCycle = await prisma.budgetCycle.create({
          data: {
            companyId: BigInt(companyId),
            name: 'Excel Budget Precedence',
            fiscalYear: 2026,
            status: 'approved',
            createdBy: BigInt(1),
          },
        });

        const revAcc = await prisma.account.findFirst({
          where: { code: '4000', companyId: BigInt(companyId) },
        });
        const dbCustomer = await prisma.customer.findFirst({
          where: { code: 'CUST-EXCEL-001', companyId: BigInt(companyId) }
        });

        await prisma.budgetLine.create({
          data: {
            budgetCycleId: budgetCycle.id,
            accountId: revAcc!.id,
            customerId: dbCustomer!.id,
            productId: BigInt(testProductDbId),
            periodMonth: 5,
            quantity: new Prisma.Decimal(10.0),
            unitPrice: new Prisma.Decimal(100.0),
            amount: new Prisma.Decimal(1000.0),
          },
        });

        // Trigger Forecast Generation
        const forecastRes = await request(app.getHttpServer())
          .post('/api/forecasts')
          .set(h())
          .send({
            name: 'Excel Forecast Precedence',
            fiscalYear: 2026,
            basePeriod: '2026-04-01',
            method: 'rolling',
          });
        expect(forecastRes.status).toBe(201);
        const forecastCycleId = forecastRes.body.id;

        const genRes = await request(app.getHttpServer())
          .post(`/api/forecasts/${forecastCycleId}/generate`)
          .set(h());
        expect(genRes.status).toBe(201);

        const lines = await prisma.forecastLine.findMany({
          where: {
            forecastCycleId: BigInt(forecastCycleId),
            periodMonth: 5,
            productId: BigInt(testProductDbId),
            customerId: dbCustomer!.id,
          },
        });
        expect(lines.length).toBe(1);
        const line = lines[0];

        // Customer Monthly Price = 150, Customer Discount (5%) overrides Sector Discount (20%)
        // Gross = Qty (10) * 150 = 1500
        // Discount Amount = 1500 * 0.05 = 75
        // Net Sales = 1425
        // Net Unit Price = 142.5
        expect(Number(line.unitPrice)).toBe(142.5); // Net Unit Price
        expect(Number(line.amount)).toBe(1425.0); // Net Sales
      });
    });

    it('should soft-delete customer and cascade to discounts & price lists', async () => {
      // Delete customer
      const deleteRes = await request(app.getHttpServer())
        .delete(`/api/customers/${createdCustomerId}`)
        .set(h());
      
      expect(deleteRes.status).toBe(200);

      // Verify customer is soft-deleted (deletedAt !== null)
      const getRes = await request(app.getHttpServer())
        .get(`/api/customers/${createdCustomerId}`)
        .set(h());
      expect(getRes.status).toBe(404); // findOne excludes soft-deleted

      // Verify discounts are soft-deleted
      const discGet = await request(app.getHttpServer())
        .get(`/api/customer-monthly-discounts`)
        .set(h());
      const hasActiveDiscount = discGet.body.data.some((d: any) => d.customerId === createdCustomerId);
      expect(hasActiveDiscount).toBe(false);

      // Verify price lists are soft-deleted
      const plGet = await request(app.getHttpServer())
        .get(`/api/customer-price-lists`)
        .set(h());
      const hasActivePriceList = plGet.body.data.some((pl: any) => pl.customerId === createdCustomerId);
      expect(hasActivePriceList).toBe(false);
    });
  });

  /* ─── Customer Price List Import — FK Validation Regression Tests ──── */

  describe('Customer Price List Import — FK validation', () => {
    /** Build a minimal single-row price-list XLSX as base64. */
    function buildPriceListXlsx(rows: any[][]): string {
      const wb = XLSX.utils.book_new();
      const headers = [
        ['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code',
          'January Price', 'February Price', 'March Price', 'April Price',
          'May Price', 'June Price', 'July Price', 'August Price',
          'September Price', 'October Price', 'November Price', 'December Price'],
      ];
      const ws = XLSX.utils.aoa_to_sheet([...headers, ...rows]);
      XLSX.utils.book_append_sheet(wb, ws, 'Customer Price Lists');
      return XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    }

    async function preview(rows: any[][]) {
      const res = await request(app.getHttpServer())
        .post('/api/imports/preview')
        .set(h())
        .send({
          module: 'customer-price-lists',
          fileContent: buildPriceListXlsx(rows),
          fileName: 'cpl-test.xlsx',
        });
      return res;
    }

    it('should produce exactly ONE error per missing FK (no duplicates)', async () => {
      const res = await preview([
        ['Test PL', 'NONEXISTENT-CUST', 'NONEXISTENT-SKU', '2026', 'USD',
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      ]);
      expect(res.status).toBe(200);
      expect(res.body.summary.validRows).toBe(0);

      const rowErrors: string[] = res.body.rows[0].errors;
      const customerErrors = rowErrors.filter((e: string) => e.includes('Customer'));
      const productErrors  = rowErrors.filter((e: string) => e.includes('Product'));

      // Must be exactly ONE customer-not-found error
      expect(customerErrors.length).toBe(1);
      // Must be exactly ONE product-not-found error
      expect(productErrors.length).toBe(1);

      // Summary errors also deduplicated (one per row × per FK)
      const summaryCustomerErrors = (res.body.summary.errors as string[]).filter((e) => e.includes('Customer'));
      const summaryProductErrors  = (res.body.summary.errors as string[]).filter((e) => e.includes('Product'));
      expect(summaryCustomerErrors.length).toBe(1);
      expect(summaryProductErrors.length).toBe(1);
    });

    it('should reject a customer that belongs to a different company (cross-tenant isolation)', async () => {
      // Use a code that is guaranteed not to exist in company 1 by creating it only in company 2
      const uniqueCode = `XCOMP-${Date.now()}`;
      await prisma.customer.create({
        data: {
          companyId: BigInt(companyId2),
          code: uniqueCode,
          name: 'Cross Company Customer Isolation',
        },
      });

      // Verify it does NOT exist in company 1
      const inCompany1 = await prisma.customer.findFirst({
        where: { code: uniqueCode, companyId: BigInt(companyId) },
      });
      expect(inCompany1).toBeNull();

      const res = await preview([
        ['Test PL', uniqueCode, 'ANY-SKU', '2026', 'USD',
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      ]);

      expect(res.status).toBe(200);
      // Customer exists only in company 2 → FK lookup against company 1 should fail → row invalid
      const rowErrors: string[] = res.body.rows[0].errors;
      const customerErrors = rowErrors.filter((e: string) => e.includes('Customer'));
      expect(customerErrors.length).toBeGreaterThanOrEqual(1);
    });

    it('should treat Product SKU as text (not a numeric ID lookup)', async () => {
      // A numeric string that is NOT a valid SKU should yield NOT FOUND (not a random product by id)
      const res = await preview([
        ['Test PL', 'ANY-CUST', '99999999', '2026', 'USD',
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      ]);
      expect(res.status).toBe(200);
      const rowErrors: string[] = res.body.rows[0].errors;
      const productErrors = rowErrors.filter((e: string) =>
        e.toLowerCase().includes('product'),
      );
      // Must be an error — a numeric string should be looked up as SKU, not as ID
      expect(productErrors.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Customer & Product Excel Import Detailed Verification', () => {
    const activeCustCode = 'CUST-E2E-ACT';
    const crossCustCode = 'CUST-E2E-CROSS';
    const inactiveCustCode = 'CUST-E2E-INACT';
    const deletedCustCode = 'CUST-E2E-DEL';

    const activeProductSku = 'PROD-E2E-ACT';
    const zeroProductSku = '00012345';
    const crossProductSku = 'PROD-E2E-CROSS';
    const inactiveProductSku = 'PROD-E2E-INACT';
    const deletedProductSku = 'PROD-E2E-DEL';

    beforeAll(async () => {
      // Clean old data first
      await prisma.customerMonthlyPrice.deleteMany({
        where: {
          priceListLine: {
            priceList: {
              customer: {
                code: { in: [activeCustCode, crossCustCode, inactiveCustCode, deletedCustCode] }
              }
            }
          }
        }
      });
      await prisma.customerPriceListLine.deleteMany({
        where: {
          priceList: {
            customer: {
              code: { in: [activeCustCode, crossCustCode, inactiveCustCode, deletedCustCode] }
            }
          }
        }
      });
      await prisma.customerPriceList.deleteMany({
        where: {
          customer: {
            code: { in: [activeCustCode, crossCustCode, inactiveCustCode, deletedCustCode] }
          }
        }
      });
      await prisma.customerMonthlyDiscount.deleteMany({
        where: {
          customer: {
            code: { in: [activeCustCode, crossCustCode, inactiveCustCode, deletedCustCode] }
          }
        }
      });
      await prisma.customer.deleteMany({
        where: {
          code: { in: [activeCustCode, crossCustCode, inactiveCustCode, deletedCustCode] }
        }
      });
      await prisma.product.deleteMany({
        where: {
          sku: { in: [activeProductSku, zeroProductSku, crossProductSku, inactiveProductSku, deletedProductSku] }
        }
      });

      // Create Active Customer in Company 1
      await prisma.customer.create({
        data: {
          companyId: BigInt(companyId),
          code: activeCustCode,
          name: 'Active Customer',
          isActive: true,
        }
      });

      // Create Cross Company Customer in Company 2
      await prisma.customer.create({
        data: {
          companyId: BigInt(companyId2),
          code: crossCustCode,
          name: 'Cross Customer',
          isActive: true,
        }
      });

      // Create Inactive Customer in Company 1
      await prisma.customer.create({
        data: {
          companyId: BigInt(companyId),
          code: inactiveCustCode,
          name: 'Inactive Customer',
          isActive: false,
        }
      });

      // Create Soft-Deleted Customer in Company 1
      await prisma.customer.create({
        data: {
          companyId: BigInt(companyId),
          code: deletedCustCode,
          name: 'Deleted Customer',
          isActive: true,
          deletedAt: new Date(),
        }
      });

      // Create Active Product in Company 1
      await prisma.product.create({
        data: {
          companyId: BigInt(companyId),
          sku: activeProductSku,
          name: 'Active Product',
          salePrice: new Prisma.Decimal(100.0),
          standardCost: new Prisma.Decimal(50.0),
          isActive: true,
        }
      });

      // Create Active Product with Leading Zeros in Company 1
      await prisma.product.create({
        data: {
          companyId: BigInt(companyId),
          sku: zeroProductSku,
          name: 'Zero Product',
          salePrice: new Prisma.Decimal(120.0),
          standardCost: new Prisma.Decimal(60.0),
          isActive: true,
        }
      });

      // Create Cross Company Product in Company 2
      await prisma.product.create({
        data: {
          companyId: BigInt(companyId2),
          sku: crossProductSku,
          name: 'Cross Product',
          salePrice: new Prisma.Decimal(100.0),
          standardCost: new Prisma.Decimal(50.0),
          isActive: true,
        }
      });

      // Create Inactive Product in Company 1
      await prisma.product.create({
        data: {
          companyId: BigInt(companyId),
          sku: inactiveProductSku,
          name: 'Inactive Product',
          salePrice: new Prisma.Decimal(100.0),
          standardCost: new Prisma.Decimal(50.0),
          isActive: false,
        }
      });

      // Create Soft-Deleted Product in Company 1
      await prisma.product.create({
        data: {
          companyId: BigInt(companyId),
          sku: deletedProductSku,
          name: 'Deleted Product',
          salePrice: new Prisma.Decimal(100.0),
          standardCost: new Prisma.Decimal(50.0),
          isActive: true,
          deletedAt: new Date(),
        }
      });
    });

    function buildDiscountXlsx(rows: any[][]): string {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([
        ['Customer Code', 'Fiscal Year', 'Period Month', 'Discount Pct'],
        ...rows
      ]);
      XLSX.utils.book_append_sheet(wb, ws, 'Customer Monthly Discounts');
      return XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    }

    function buildPriceListXlsx(rows: any[][]): string {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([
        ['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code',
          'January Price', 'February Price', 'March Price', 'April Price',
          'May Price', 'June Price', 'July Price', 'August Price',
          'September Price', 'October Price', 'November Price', 'December Price'],
        ...rows
      ]);
      XLSX.utils.book_append_sheet(wb, ws, 'Customer Price Lists');
      return XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    }

    describe('Customer Monthly Discount Import Detailed', () => {
      it('should validate and commit valid monthly discounts (including trimming)', async () => {
        const fileContent = buildDiscountXlsx([
          [`  ${activeCustCode}  `, 2026, 5, 5]
        ]);
        const previewRes = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-monthly-discounts', fileContent, fileName: 'discounts.xlsx' });

        expect(previewRes.status).toBe(200);
        expect(previewRes.body.summary.validRows).toBe(1);
        expect(previewRes.body.summary.invalidRows).toBe(0);

        const commitRes = await request(app.getHttpServer())
          .post('/api/imports/commit')
          .set(h())
          .send({
            module: 'customer-monthly-discounts',
            rows: previewRes.body.rows.map((r: any) => r.data)
          });
        expect(commitRes.status).toBe(200);
        expect(commitRes.body.dbVerified).toBe(true);

        const discount = await prisma.customerMonthlyDiscount.findFirst({
          where: {
            customer: { code: activeCustCode },
            companyId: BigInt(companyId),
            fiscalYear: 2026,
            periodMonth: 5,
            deletedAt: null
          }
        });
        expect(discount).toBeDefined();
        expect(Number(discount!.discountPct)).toBe(5);
      });

      it('should reject missing customer code with CUSTOMER_NOT_FOUND', async () => {
        const fileContent = buildDiscountXlsx([
          ['NONEXISTENT-CUST', 2026, 5, 5]
        ]);
        const res = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-monthly-discounts', fileContent, fileName: 'discounts.xlsx' });

        expect(res.status).toBe(200);
        expect(res.body.summary.validRows).toBe(0);
        expect(res.body.summary.invalidRows).toBe(1);
        expect(res.body.rows[0].errors[0]).toContain('Customer "NONEXISTENT-CUST" was not found');
      });

      it('should reject customer in another company (cross-tenant isolation)', async () => {
        const fileContent = buildDiscountXlsx([
          [crossCustCode, 2026, 5, 5]
        ]);
        const res = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-monthly-discounts', fileContent, fileName: 'discounts.xlsx' });

        expect(res.status).toBe(200);
        expect(res.body.summary.validRows).toBe(0);
        expect(res.body.summary.invalidRows).toBe(1);
        expect(res.body.rows[0].errors[0]).toContain(`Customer "${crossCustCode}" was not found`);
      });

      it('should reject inactive customer', async () => {
        const fileContent = buildDiscountXlsx([
          [inactiveCustCode, 2026, 5, 5]
        ]);
        const res = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-monthly-discounts', fileContent, fileName: 'discounts.xlsx' });

        expect(res.status).toBe(200);
        expect(res.body.summary.validRows).toBe(0);
        expect(res.body.summary.invalidRows).toBe(1);
        expect(res.body.rows[0].errors[0]).toContain(`Customer "${inactiveCustCode}" was not found`);
      });

      it('should reject soft-deleted customer', async () => {
        const fileContent = buildDiscountXlsx([
          [deletedCustCode, 2026, 5, 5]
        ]);
        const res = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-monthly-discounts', fileContent, fileName: 'discounts.xlsx' });

        expect(res.status).toBe(200);
        expect(res.body.summary.validRows).toBe(0);
        expect(res.body.summary.invalidRows).toBe(1);
        expect(res.body.rows[0].errors[0]).toContain(`Customer "${deletedCustCode}" was not found`);
      });
    });

    describe('Customer Price List Import Detailed', () => {
      it('should validate and commit valid price list with active customer and product (including trimming & leading zeros)', async () => {
        const fileContent = buildPriceListXlsx([
          ['Test PL 1', `  ${activeCustCode} `, `  ${activeProductSku} `, 2026, 'USD', 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120],
          ['Test PL 2', activeCustCode, ` ${zeroProductSku} `, 2026, 'USD', 15, 25, 35, 45, 55, 65, 75, 85, 95, 105, 115, 125]
        ]);

        const previewRes = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-price-lists', fileContent, fileName: 'price-lists.xlsx' });

        expect(previewRes.status).toBe(200);
        expect(previewRes.body.summary.validRows).toBe(2);
        expect(previewRes.body.summary.invalidRows).toBe(0);

        const commitRes = await request(app.getHttpServer())
          .post('/api/imports/commit')
          .set(h())
          .send({
            module: 'customer-price-lists',
            rows: previewRes.body.rows.map((r: any) => r.data)
          });
        expect(commitRes.status).toBe(200);
        expect(commitRes.body.dbVerified).toBe(true);

        const dbPrices = await prisma.customerMonthlyPrice.findMany({
          where: {
            priceListLine: {
              priceList: {
                customer: { code: activeCustCode },
                companyId: BigInt(companyId),
                fiscalYear: 2026
              }
            }
          },
          include: {
            priceListLine: {
              include: {
                product: true
              }
            }
          }
        });

        expect(dbPrices.length).toBe(24);

        const activeProdPrices = dbPrices.filter(p => p.priceListLine.product.sku === activeProductSku);
        expect(activeProdPrices.length).toBe(12);
        const janPrice = activeProdPrices.find(p => p.periodMonth === 1);
        expect(Number(janPrice!.unitPrice)).toBe(10);
        const decPrice = activeProdPrices.find(p => p.periodMonth === 12);
        expect(Number(decPrice!.unitPrice)).toBe(120);

        const zeroProdPrices = dbPrices.filter(p => p.priceListLine.product.sku === zeroProductSku);
        expect(zeroProdPrices.length).toBe(12);
        const zeroJan = zeroProdPrices.find(p => p.periodMonth === 1);
        expect(Number(zeroJan!.unitPrice)).toBe(15);

        const productMaster = await prisma.product.findFirst({
          where: { sku: activeProductSku, companyId: BigInt(companyId) }
        });
        expect(Number(productMaster!.salePrice)).toBe(100);
      });

      it('should reject when customer is missing or nonexistent', async () => {
        const fileContent = buildPriceListXlsx([
          ['Test PL', 'NONEXISTENT-CUST', activeProductSku, 2026, 'USD', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        ]);
        const res = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-price-lists', fileContent, fileName: 'price-lists.xlsx' });

        expect(res.status).toBe(200);
        expect(res.body.summary.validRows).toBe(0);
        expect(res.body.summary.invalidRows).toBe(1);
        expect(res.body.rows[0].errors[0]).toContain('Customer "NONEXISTENT-CUST" was not found');
      });

      it('should reject when product is missing or nonexistent', async () => {
        const fileContent = buildPriceListXlsx([
          ['Test PL', activeCustCode, 'NONEXISTENT-SKU', 2026, 'USD', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        ]);
        const res = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-price-lists', fileContent, fileName: 'price-lists.xlsx' });

        expect(res.status).toBe(200);
        expect(res.body.summary.validRows).toBe(0);
        expect(res.body.summary.invalidRows).toBe(1);
        expect(res.body.rows[0].errors[0]).toContain('Product "NONEXISTENT-SKU" was not found');
      });

      it('should reject cross-company customer or product', async () => {
        const fileContent1 = buildPriceListXlsx([
          ['Test PL', crossCustCode, activeProductSku, 2026, 'USD', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        ]);
        const res1 = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-price-lists', fileContent: fileContent1, fileName: 'price-lists.xlsx' });

        expect(res1.status).toBe(200);
        expect(res1.body.summary.validRows).toBe(0);
        expect(res1.body.rows[0].errors[0]).toContain(`Customer "${crossCustCode}" was not found`);

        const fileContent2 = buildPriceListXlsx([
          ['Test PL', activeCustCode, crossProductSku, 2026, 'USD', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        ]);
        const res2 = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-price-lists', fileContent: fileContent2, fileName: 'price-lists.xlsx' });

        expect(res2.status).toBe(200);
        expect(res2.body.summary.validRows).toBe(0);
        expect(res2.body.rows[0].errors[0]).toContain(`Product "${crossProductSku}" was not found`);
      });

      it('should reject inactive or soft-deleted customer/product', async () => {
        const fileContent1 = buildPriceListXlsx([
          ['Test PL', inactiveCustCode, activeProductSku, 2026, 'USD', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        ]);
        const res1 = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-price-lists', fileContent: fileContent1, fileName: 'price-lists.xlsx' });
        expect(res1.status).toBe(200);
        expect(res1.body.summary.validRows).toBe(0);

        const fileContent2 = buildPriceListXlsx([
          ['Test PL', deletedCustCode, activeProductSku, 2026, 'USD', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        ]);
        const res2 = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-price-lists', fileContent: fileContent2, fileName: 'price-lists.xlsx' });
        expect(res2.status).toBe(200);
        expect(res2.body.summary.validRows).toBe(0);

        const fileContent3 = buildPriceListXlsx([
          ['Test PL', activeCustCode, inactiveProductSku, 2026, 'USD', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        ]);
        const res3 = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-price-lists', fileContent: fileContent3, fileName: 'price-lists.xlsx' });
        expect(res3.status).toBe(200);
        expect(res3.body.summary.validRows).toBe(0);

        const fileContent4 = buildPriceListXlsx([
          ['Test PL', activeCustCode, deletedProductSku, 2026, 'USD', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        ]);
        const res4 = await request(app.getHttpServer())
          .post('/api/imports/preview')
          .set(h())
          .send({ module: 'customer-price-lists', fileContent: fileContent4, fileName: 'price-lists.xlsx' });
        expect(res4.status).toBe(200);
        expect(res4.body.summary.validRows).toBe(0);
      });
    });
  });
});

