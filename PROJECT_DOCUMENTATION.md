# Project Information

- **Project Name**: idiibi FP&A Platform (ASAA)
- **Version**: v2.3.6
- **Current Build**: production-v2.3.6
- **Last Updated**: 2026-07-18T12:00:00+03:00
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

## 2026-07-18
### Version:
v2.3.6

### Task Name:
Import Workflow Hardening, Dashboard Consistency & KPI Pagination Fixes

### Files Modified:
- `PROJECT_DOCUMENTATION.md`
- `backend/package.json`
- `frontend/package.json`
- `backend/src/imports/imports.service.ts` (Large Import batching, retry, idempotency)
- `backend/src/imports/import-definitions.ts` (Batch config per module)
- `backend/src/imports/imports.controller.ts` (Counters & error response alignment)
- `backend/src/actual-imports/actual-imports.service.ts` (Mapping workflow fixes)
- `backend/src/budgets/budgets.controller.ts` (Preview fixes)
- `backend/src/budgets/budgets.service.ts` (Preview fixes)
- `backend/src/budgets/dto/create-budget-line.dto.ts` (Validation alignment)
- `backend/src/forecasts/forecasts.controller.ts` (Preview fixes)
- `backend/src/kpi-targets/` (Pagination fixes)
- `backend/src/variance/variance.controller.ts` (Endpoint alignment)
- `backend/src/audit-logs/audit-logs.controller.ts` (Audit fixes)
- `backend/static-templates/*.xlsx` (Rebuilt templates)
- `backend/test/` (New E2E suites: phase1, phase2, fixes, chunked-commit, kpi-targets, exports-regression)
- `frontend/src/components/import-modal.tsx` (UI dedup & preview fixes)
- `frontend/src/app/(dashboard)/actuals/page.tsx` (Dashboard consistency)
- `frontend/src/app/(dashboard)/budgets/page.tsx` (UI fixes)
- `frontend/src/app/(dashboard)/inventory/page.tsx` (Dashboard fixes)
- `frontend/src/app/(dashboard)/suppliers/page.tsx` (UI alignment)
- `frontend/src/lib/i18n/translations.ts` (Translation fixes)
- `frontend/src/types/api.ts` (Type alignment)

### Files Added:
- `backend/src/imports/imports.service.spec.ts` (Unit tests)
- `backend/test/imports-phase1.e2e-spec.ts` (Phase 1 E2E)
- `backend/test/imports-phase2.e2e-spec.ts` (Phase 2 E2E)
- `backend/test/imports-fixes.e2e-spec.ts` (Import fixes E2E)
- `backend/test/imports-chunked-commit.e2e-spec.ts` (Chunked commit E2E)
- `backend/test/kpi-targets-fix.e2e-spec.ts` (KPI pagination E2E)
- `backend/test/exports-regression.e2e-spec.ts` (Export regression)
- `backend/test/integration-env.helper.ts` (Shared test helper)
- `backend/test/generate-test-workbooks.mjs` (Test workbook generator)
- `backend/test/workbooks/` (Test fixture workbooks)
- `IMPORT_SYSTEM_AUDIT.md`
- `IMPORT_FIELD_MATRIX.json`
- `IMPORT_TEST_EVIDENCE.md`
- `IMPORT_EXPORT_SYSTEM_AUDIT.md`
- `IMPORT_EXPORT_FIELD_MATRIX.json`
- `IMPORT_EXPORT_DEPENDENCY_ORDER.md`
- `IMPORT_EXPORT_SCALABILITY_REPORT.md`
- `IMPORT_EXPORT_TEST_EVIDENCE.md`
- `UI_IMPORT_SCALABILITY_MIGRATION_PLAN.md`

### Database Changes:
None (Schema unchanged — all changes are application logic).

### Summary:
- **Large Import batching & retry**: Added batch-commit with configurable batch sizes per module, retry logic for transient failures, and idempotency keys to prevent duplicate commits.
- **Budget/Forecast preview**: Fixed preview endpoints returning stale or incorrect aggregated data when fiscal period locking or active-company context changed mid-session.
- **KPI pagination**: Fixed offset pagination in KPI-target queries where `skip`/`take` were not propagated through service layer.
- **Actual Import mapping**: Fixed column-to-field mapping workflow that broke when import definitions had mismatched field order vs template columns.
- **Import counters & translations**: Fixed counter off-by-one errors in commit reports and aligned Arabic/English translations for import status labels.
- **Raw Material Prices deduplication**: Added unique constraint validation to prevent duplicate price entries for the same material/period combination.
- **Static template rebuild**: All 10 static-templates rebuilt with correct sample data.

### Testing:
- Backend Build: ✅ Passed
- Frontend Build: ✅ Passed
- Unit tests (imports.service.spec): 78 passed, 0 failed
- E2E suites: Infrastructure-dependent (test database required)

### Status:
Completed

---

## 2026-07-14
### Version:
v2.3.5

### Task Name:
Customer & Sales Budget Template Rebuilding, Dynamic UI Selectors, and Quantity-Driven Budgets Validation

### Files Modified:
- `backend/src/imports/import-definitions.ts`
- `backend/src/imports/imports.service.ts`
- `backend/src/budgets/budgets.service.ts`
- `backend/src/budgets/dto/create-budget-line.dto.ts`
- `frontend/src/app/(dashboard)/budgets/page.tsx`
- `backend/static-templates/*` (Rebuilt templates using real sample data from `Test 2.xlsx`)

### Database Changes:
None.

### Reason:
Enable realistic budgeting imports and frontend cycles setup by including real sample data from `Test 2.xlsx`, making budget `amount` field optional when `quantity` is provided, and resolving empty dropdown lists by adding searchable server-side selectors for products and customers.

### Summary:
- Rebuilt all 7 templates (`customer-sectors`, `customers`, `customer-price-lists`, `customer-monthly-discounts`, `sector-monthly-discounts`, `products`, `budget-lines`) from scratch using real data from the user's `Test 2.xlsx` sheet.
- Set `amount` field requirement to `false` (optional) in `budget-lines` import definition, NestJS `CreateBudgetLineDto` API validation, and defaulted it to `0` in service logic when `quantity` is provided.
- Added search input elements directly inside the `BudgetFormModal` line items to query products and customers dynamically using `search`, `limit`, `active-only` and `deletedAt: null` scopes.
- Filtered `Account Name` dropdown inside the budget modal to prioritize `revenue` accounts for Sales Budgets, falling back to all accounts if empty.
- Seeded prerequisite master data for Company 47 to facilitate end-to-end testing and verification.

### Testing:
- All Jest e2e tests (`import-export.e2e-spec.ts`, `customers-enterprise.e2e-spec.ts`) passed successfully.
- Production build for both NestJS backend and Next.js frontend compiled and bundled successfully.

### Status:
Completed

---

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

* 🔴 CRITICAL — `sales-plans` module reuses `productionPlan` Prisma model and `production_plans` table. Not yet fixed.
* 🔴 CRITICAL — All 28 import modules have empty `sampleRows: []` in definitions — templates lack example data. Not yet fixed.
* 🟠 HIGH — Materials table has 0 records for company 47 — blocks BOM, inventory, raw material price imports. Not yet fixed.
* 🟠 HIGH — Only placeholder products exist in DB — real product SKUs not imported. Not yet fixed.
* 🟡 MEDIUM — Inventory and Budgets dashboards work correctly but appear sparse due to missing master data.
* 🟡 MEDIUM — FK lookups are exact-match only — no fuzzy matching for SKU/code variations.

---

# Roadmap

### Completed
- Dynamic pricing precedence resolution.
- Soft-delete cascades for customer and sector records.
- Deduplicated UI preview errors.
- Corrected static templates to use seed-data compatible SKUs.
- Rebuilt Excel templates using real company data from `Test 2.xlsx`.
- Optional `amount` validation for quantity-driven budget lines.
- Searchable server-side selectors for products and customers.

---

# TODO List

- [x] Excel Upload Preview Deduplication
- [x] Cascade Soft Deletes
- [x] Searchable Select Dropdowns
- [x] Product SKU Template Update (v2.3.5)
- [x] Rebuild Templates & Quantity-driven budget validations (v2.3.5)
- [x] Import System Full Audit (v2.3.5 — 2026-07-14)
- [x] Import batching & retry (v2.3.6 — 2026-07-18)
- [x] KPI pagination fixes (v2.3.6 — 2026-07-18)
- [x] Budget/Forecast preview fixes (v2.3.6 — 2026-07-18)
- [x] Actual Import mapping workflow fixes (v2.3.6 — 2026-07-18)
- [x] Import counters & translation fixes (v2.3.6 — 2026-07-18)
- [x] Raw Material Prices deduplication (v2.3.6 — 2026-07-18)
- [ ] Notifications and Auditing dashboard views
- [ ] Import real company master data (Materials, Products, Chart of Accounts)
- [ ] Fix sales-plans Prisma model mismatch (uses productionPlan table)
- [ ] Add sampleRows to all 28 import module definitions

---

# Import System Audit (2026-07-14)

**Audit Deliverables**:
- `IMPORT_SYSTEM_AUDIT.md` — Full module inventory, critical bugs, dependency graph
- `IMPORT_FIELD_MATRIX.json` — All 28 modules with columns, FK lookups, and issues
- `IMPORT_TEST_EVIDENCE.md` — Live DB evidence, API response shapes, test results

**Key Findings**:

| Severity | Issue | Module |
|---|---|---|
| 🔴 CRITICAL | `sales-plans` reuses `productionPlan` Prisma model and `production_plans` table | sales-plans |
| 🔴 CRITICAL | All 28 modules have empty `sampleRows: []` — templates have no example data | All modules |
| 🟠 HIGH | Materials table has 0 records for company 47 — blocks BOM, inventory, raw material price imports | materials |
| 🟠 HIGH | Only 2 placeholder products in DB — real product SKUs (e.g., 30003) not imported | products |
| 🟡 MEDIUM | Inventory and Budgets dropdowns appear sparse (code is correct, data is missing) | inventory, budgets |
| 🟡 MEDIUM | FK lookups are exact-match only — no fuzzy matching for SKU/code variations | customer-price-lists, budget-lines |

**Live Data State (Company 47)**:

| Entity | Count | Status |
|---|---|---|
| Sites | 1 | Minimal |
| Products | 2 | Placeholder only |
| Materials | 0 | ❌ Empty |
| Accounts | 1 | Minimal |
| Cost Centers | 1 | Minimal |
| Customers | 3 | OK for testing |
| Customer Sectors | 2 | OK |

**Import Pipeline — Successful Tests**:
- customer-sectors import: ✅ SECT-RETAIL-01, SECT-WHOLE-02 created
- customers import: ✅ Works when sector codes match
- customer-monthly-discounts: ✅ Works when customer code matches
- customer-price-lists: ✅ Works when both customer code AND product SKU match DB exactly

**Import Pipeline — Failing Tests**:
- customer-price-lists with productSku=37202: ❌ No product with that SKU in DB
- Any BOM/material import: ❌ No materials exist
