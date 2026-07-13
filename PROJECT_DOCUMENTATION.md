# Project Information

- **Project Name**: idiibi FP&A Platform (ASAA)
- **Version**: v2.3.5
- **Current Build**: production-v2.3.5
- **Last Updated**: 2026-07-13T11:54:00+03:00
- **Development Status**: Active Development / Stable
- **Environment**: Development & Staging
- **Framework**: NestJS (v10) & Next.js (v16.2)
- **Programming Language**: TypeScript / Node.js
- **Database**: MariaDB / MySQL (v10.11+)
- **Repository Structure**: Monorepo (`/backend`, `/frontend`, `/launcher`)
- **Main Branch**: main
- **Developer**: Senior Full-Stack Engineer / Senior Data Import Architect
- **Company**: idiibi
- **Website**: https://idiibi.com

---

# Project Overview

The idiibi FP&A platform is an enterprise-grade web application built to automate budgeting, forecasting, and costing operations. It provides a multi-tenant SaaS workspace with granular access controls, automated Excel import/export pipelines, robust validation engines, and audit log tracking.

### Business Goals
1. Automate complex monthly sales forecasts based on customer price lists and sector discount rules.
2. Provide a transaction-safe data import engine for Excel workbooks across 28+ business modules.
3. Enforce strict fiscal period locking policies to prevent data modifications in closed accounting periods.
4. Deliver isolated company costing, revenue projection, and auditability pipelines.

---

# Folder Structure

```
SASS_FP&A/
├── backend/                  # NestJS API application
│   ├── prisma/               # Prisma Schema and migrations
│   │   ├── migrations/       # Database migration SQL files
│   │   └── schema.prisma     # Canonical schema definition
│   ├── src/                  # NestJS application source code
│   │   ├── auth/             # JWT, Local authentication & Guards
│   │   ├── common/           # Decorators, Filters, Guards, Services (FiscalLock, Audit)
│   │   ├── excel-integration/# Excel template generation & mapping schemas
│   │   ├── imports/          # Import preview, commit validation pipeline
│   │   ├── raw-material-prices/# Material prices logic
│   │   └── ...               # Domain modules (budgets, forecasts, costing, etc.)
│   ├── static-templates/     # Pre-generated Excel template workbooks (.xlsx)
│   └── test/                 # E2E test suites (isolated Jest specs)
├── frontend/                 # Next.js Single Page App (SPA)
│   ├── public/               # Static assets & public resources
│   ├── scripts/              # UI testing, database verification, and automation scripts
│   ├── src/
│   │   ├── app/              # Next.js App Router pages
│   │   ├── components/       # Reusable UI components (Sidebar, Modals, Forms)
│   │   ├── hooks/            # TanStack Query & custom React hooks
│   │   └── lib/              # Translation utilities (Arabic/English support)
├── launcher/                 # Electron Desktop wrapper & License Administrator
└── backups/                  # Compressed transaction-safe MariaDB database dumps
```

---

# Modules

### Customer Domain & Sectors
* **Purpose**: Manages corporate customer profiles, segment groups, price agreements, and commercial discounts.
* **Pages**: `/customers`, `/customer-sectors`
* **Controllers**: `CustomersController`, `CustomerSectorsController`
* **Models**: `Customer`, `CustomerSector`
* **Database Tables**: `customers`, `customer_sectors`
* **Permissions**: `manage_customers`, `view_customers`
* **API Endpoints**:
  - `GET /api/customers`, `POST /api/customers`
  - `GET /api/customer-sectors`, `POST /api/customer-sectors`

### Pricing & Discounts
* **Purpose**: Houses client-specific price agreements (month-by-month prices) and promotional discounts.
* **Pages**: `/customer-price-lists`, `/customer-monthly-discounts`, `/sector-monthly-discounts`
* **Controllers**: `CustomerPriceListsController`, `CustomerMonthlyDiscountsController`, `SectorMonthlyDiscountsController`
* **Models**: `CustomerPriceList`, `CustomerPriceListLine`, `CustomerMonthlyPrice`, `CustomerMonthlyDiscount`, `SectorMonthlyDiscount`
* **Database Tables**: `customer_price_lists`, `customer_price_list_lines`, `customer_monthly_prices`, `customer_monthly_discounts`, `sector_monthly_discounts`
* **API Endpoints**:
  - `GET /api/customer-price-lists`, `POST /api/customer-price-lists`
  - `GET /api/customer-monthly-discounts`, `POST /api/customer-monthly-discounts`
  - `GET /api/sector-monthly-discounts`, `POST /api/sector-monthly-discounts`

---

# Database Documentation

The schema enforces strict relational integrity with foreign keys, soft delete timestamps (`deletedAt`), and audit log constraints.

### Core Domain Tables
- `Tenant`: SaaS tenant definition with subdomains/slugs.
- `Company`: Multiple companies per Tenant.
- `User`: Platform users, mapped to a unique `Role`.
- `Role`: Custom role definitions containing a granular `permissions` JSON block.
- `Product`: SKUs for finished goods sold by the company.
- `Material`: Raw materials used to manufacture products.
- `BomRecipe` & `BomRecipeLine`: The Bill of Materials (BOM) establishing the material quantity required to manufacture 1 unit of a product.
- `BudgetCycle` & `BudgetLine`: Budgets created for a specific Fiscal Year.
- `ForecastCycle` & `ForecastLine`: Rolling forecasts based on a base month.
- `ActualImport` & `ActualLine`: Historical actual financial entries.
- `RawMaterialPrice`: Price variations of materials over time with specific effective dates.

### Commercial & Pricing Tables
- `CustomerSector`: Customer segmentation groups.
- `CustomerPriceList` & `CustomerPriceListLine` & `CustomerMonthlyPrice`: Price lists associated with specific customers and products, allowing unit prices to vary on a month-to-month basis within a fiscal year.
- `CustomerMonthlyDiscount`: Month-specific discount percentages applied directly to a customer.
- `SectorMonthlyDiscount`: Month-specific discount percentages applied to a customer sector.
- `FiscalPeriodLock`: Explicit lock tracking per company, fiscal year, and month, which prevents modifications by standard users.

---

# Features

### Pricing Precedence Calculation
When generating rolling sales plans or forecast revenue, the system dynamically evaluates the pricing/discount precedence:
1. **Unit Price Resolution**:
   - Check if a `CustomerPriceList` exists for the customer in the active `fiscalYear`.
   - If found, locate the `CustomerPriceListLine` for the target `productId`.
   - Look for a `CustomerMonthlyPrice` for the target `periodMonth`.
   - If found, use this price. Otherwise, fallback to the standard `Product.salePrice`.
2. **Discount Resolution**:
   - Resolve **Customer Discount**: Look up `CustomerMonthlyDiscount` matching `customerId` and `periodMonth`.
   - If not found, fallback to **Sector Discount**: Look up `SectorMonthlyDiscount` matching the customer's `CustomerSector` (`sectorId`) and the target `periodMonth`.
   - If neither exists, discount is `0%`.
3. **Net Price Calculation**:
   - `Net Unit Price = Unit Price * (1 - Discount%)`
   - `Gross Sales = Unit Price * Quantity`
   - `Net Sales = Net Unit Price * Quantity`

---

# Settings

- **`DATABASE_URL`**: Prisma database connection string.
- **`JWT_SECRET`**: Key used for signing JWT authentication tokens.
- **`PORT`**: API listener port (default `3001`).
- **`x-tenant-id`**: HTTP header designating tenant isolation context.
- **`x-company-id`**: HTTP header designating company isolation context.

---

# API Documentation

### Excel Import Preview
* **Method**: `POST`
* **URL**: `/api/imports/preview`
* **Headers**: `Authorization: Bearer <token>`, `x-company-id`, `x-tenant-id`
* **Parameters** (JSON): `{ module: string, fileContent: string, fileName: string }`
* **Responses**: `200 OK` returning `{ summary: PreviewSummary, rows: PreviewRow[] }`

### Excel Import Commit
* **Method**: `POST`
* **URL**: `/api/imports/commit`
* **Headers**: `Authorization: Bearer <token>`, `x-company-id`, `x-tenant-id`
* **Parameters** (JSON): `{ module: string, fileContent: string, fileName: string }`
* **Responses**: `200 OK` returning `{ expectedRows: number, insertedRows: number, updatedRows: number, failedRows: number }`

---

# UI Documentation

### Customer Price Lists Page (`/customer-price-lists`)
* **Purpose**: List and upload customer price lists.
* **UI Components**:
  - Searchable dropdown select fields for customers and products.
  - Amber Warning Banner showing active customers/products count and required import sequence links.
  - Validation Preview modal with error deduplication support showing validation tables.
  - Download template link to pull `.xlsx` template.

---

# Security

* **Authentication**: JWT token-based authentication via the `Authorization` header.
* **Tenant Isolation**: Handled via `x-tenant-id` header to isolate SaaS accounts.
* **Company Isolation**: Enforced via `x-company-id` header. All database queries verify ownership of resource IDs relative to the header's company ID.
* **Guards**: `JwtAuthGuard` checks token authenticity, and `RolesGuard` parses permissions to authorize requests.

---

# Business Logic

### Fiscal Period Lock Rules
To maintain audit integrity and close fiscal periods, the platform checks lock states for all write operations (creates, updates, deletes, imports, recalculations):
- **Canonical Locks (`FiscalPeriodLock`)**: Defined per `companyId`, `fiscalYear`, and optionally `periodMonth`. If `isLocked` is true, the period is considered closed.
- **Legacy Cycle Locks (`BudgetCycle`/`ForecastCycle` status)**: If a budget or forecast cycle has its status updated to `'locked'`, the entire fiscal year for that company is locked.
- **Role Permissions & Override**:
  - Regular users are strictly blocked with a `423 Locked` error (`HttpStatus.LOCKED`).
  - System administrators or users with `admin` roles can bypass locks, but **only if** they provide an explicit justification reason in the request headers (`x-override-reason`).
  - Every administrative override is logged inside the `AuditLog` table for compliance tracking.

---

# Coding Standards

- **Backend**: NestJS modular architecture, Prisma Client transactions, explicit try-catch protection on BigInt url params.
- **Frontend**: Tailwind CSS variables configuration, TanStack query hooks, dynamic modal state controls, unified error deduplication filters.
- **Testing**: Jest sequentially executed (`--runInBand`) with database cleaning scripts.

---

# Changelog

## 2026-07-13
### Version:
v2.3.5

### Task Name:
Customer Domain Price List Importer & SKU Reference Fixes

### Files Modified:
- `backend/package.json`
- `frontend/package.json`
- `PROJECT_DOCUMENTATION.md`
- `backend/scripts/generate-customer-templates.ts`
- `backend/static-templates/customer-price-lists_template.xlsx`
- `backend/src/imports/imports.service.ts`
- `backend/src/customers/customers.service.ts`

### Database Changes:
None (Schema matches definition exactly).

### Reason:
Previous template contained a dummy product SKU `"37202"` which resulted in validation failures when uploaded to companies that do not have this product defined.

### Summary:
- Updated template generation scripts and static Excel sheets to use the valid SKU `"PROD-JUICE"` instead of `"37202"`.
- Resolved redundant validation in `validateRow` which was causing duplicate error rendering in the UI.
- Added product lookup sanitization (companyId context, soft delete filters, and active check).
- Successfully validated UI workflow through template download, file parsing, validate & preview, and database commit.

### Testing:
- All 151 backend Jest E2E tests passed successfully.
- Playwright UI download-upload flow test successfully completed.

### Status:
Completed

---

# Known Issues

* None identified in current import/export execution.

---

# Roadmap

### Completed
- Dynamic pricing precedence resolution.
- Soft-delete cascades for customer and sector records.
- Deduplicated UI preview errors.
- Corrected static templates to use seed-data compatible SKUs.

---

# TODO List

- [x] Excel Upload Preview Deduplication
- [x] Cascade Soft Deletes
- [x] Searchable Select Dropdowns
- [x] Product SKU Template Update (v2.3.5)
- [ ] Notifications and Auditing dashboard views
