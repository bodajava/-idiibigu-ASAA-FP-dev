# IMPORT/EXPORT System Audit

## Read-Only Audit Correction — 2026-07-18

This section supersedes any conflicting template-count or dashboard/pricing conclusion elsewhere in this report. It was produced from the current XLSX files and current application source without changing application code or database data.

### Security redaction

- All credentials, passwords, authentication tokens, and secrets in this report are represented as `[REDACTED]`.
- **SECURITY ACTION REQUIRED:** a plaintext login identity and password were previously present in this report. Their validity was not tested. If the disclosed password is or was real, rotate it immediately, revoke related sessions/tokens, and review authentication logs. Do not reuse it.

### Static-template data-row recount

Counting rule: read the first worksheet of every XLSX, exclude the header row, and count a row only when at least one cell contains a non-null, non-empty value after trimming. Formatting-only rows are ignored.

| Static template | Data rows |
|---|---:|
| accounts_template.xlsx | 0 |
| actual-lines_template.xlsx | 0 |
| bom-recipes_template.xlsx | 0 |
| budget-lines_template.xlsx | 12 |
| companies_template.xlsx | 0 |
| cost-centers_template.xlsx | 0 |
| customer-monthly-discounts_template.xlsx | 12 |
| customer-price-lists_template.xlsx | 1 |
| customer-sectors_template.xlsx | 2 |
| customers_template.xlsx | 2 |
| exchange-rates_template.xlsx | 0 |
| forecast-lines_template.xlsx | 0 |
| headcount-plans_template.xlsx | 0 |
| kpi-targets_template.xlsx | 0 |
| materials_template.xlsx | 2 |
| notification-rules_template.xlsx | 0 |
| product-categories_template.xlsx | 3 |
| production-allocations_template.xlsx | 0 |
| production-plans_template.xlsx | 0 |
| products_template.xlsx | 1 |
| promotions_template.xlsx | 0 |
| raw-material-prices_template.xlsx | 0 |
| sales-plans_template.xlsx | 0 |
| sector-monthly-discounts_template.xlsx | 8 |
| sites_template.xlsx | 0 |
| suppliers_template.xlsx | 0 |
| units_template.xlsx | 4 |
| yield-waste_template.xlsx | 0 |

**Decisive result:** 18 templates contain zero real data rows; 10 templates contain one or more real data rows. The earlier 17/11 result was a counting error, not an XLSX ambiguity.

### Active company and live Dashboard comparison

No connected browser session was available during the correction run. Browser discovery returned an empty browser list. Therefore the current UI `activeCompanyId`, authenticated UI values, and authenticated API responses could not be observed safely. Company 1 results from the earlier audit are retained only as a separately labelled DB sample and MUST NOT be described as the active-company UI/API/DB comparison.

| Required evidence | Corrected status |
|---|---|
| Current UI activeCompanyId | NOT OBSERVED — no connected authenticated browser session |
| Dashboard UI values | NOT OBSERVED |
| Dashboard API values under the same session/company | NOT OBSERVED |
| DB values for that exact company/filter set | BLOCKED until activeCompanyId and UI filters are observed |

No credential, token, cookie, local-storage entry, or browser-session store was inspected or displayed. A complete live comparison requires an authenticated app tab to remain open and connected to the browser-control surface.

### Correct pricing and discount business flow

The intended business flow is:

`Budget/Forecast quantity + customer + product + fiscal year + month`
→ customer/product monthly price resolution
→ customer monthly discount, otherwise sector monthly discount
→ net unit price
→ `amount = quantity × net unit price`
→ budget/forecast lines
→ `vw_budget_actual_forecast`
→ Dashboard.

Price Lists and Discounts are configuration inputs. They are not expected to increment Dashboard metrics merely because configuration records were created or imported.

### What the implemented paths actually do

| Path | Price/discount resolution | Amount persisted | Result |
|---|---|---|---|
| `budget-lines` import | None | `Number(row.amount || 0)` from the uploaded row | Excel amount is authoritative |
| `forecast-lines` import | None | `Number(row.amount)` from the uploaded row | Excel amount is authoritative |
| Manual Budget cycle creation | None | `line.amount ?? 0` from request DTO | Request amount is authoritative |
| Manual Forecast cycle creation | None | `line.amount` from request DTO | Request amount is authoritative |
| Forecast generation from budget/history | Yes, for revenue lines having both customer and product | Resolves customer price; applies customer discount or sector fallback; then calculates `qty × net unit price` | Pricing flow is active only here |

`CustomersService.resolvePriceAndDiscount()` performs the implemented resolution:

1. active, non-deleted customer and product under the same company;
2. active, non-deleted Customer Price List for customer/company/year;
3. matching product line and monthly price;
4. customer monthly discount first;
5. sector monthly discount only when no customer discount exists;
6. percentage constrained to 0–100.

Fixed-discount fields are not applied by `resolvePriceAndDiscount()`; only `discountPct` affects the generated forecast unit price.

### Financial-view consequence

`vw_budget_actual_forecast` aggregates the stored `budget_lines.amount` and `forecast_lines.amount`; it does not resolve prices or discounts. Its final SELECT is anchored on `actual_agg` and LEFT JOINs Budget and Forecast. Consequently, Budget/Forecast rows without a matching Actual dimension row can be absent from the Dashboard view even when the lines exist in their source tables.

Corrected statuses:

- Budget/Forecast import pricing: **AMOUNT_FROM_FILE_ONLY**.
- Direct Price List/Discount → Dashboard expectation: **NOT_APPLICABLE**.
- Generated Forecast pricing flow: **CONNECTED_WITH_PERCENT_DISCOUNT_ONLY**.
- Live active-company UI/API/DB comparison: **NOT COMPLETED — authenticated browser session unavailable**.

### Open issues — no fix started

| Open issue | Confirmed status |
|---|---|
| Accounts UI sends `accountType`; DTO/Prisma expect `type` | OPEN — PAYLOAD_MISMATCH |
| Cost Center `type` absent from manual Create | OPEN — MISSING_IN_CREATE |
| Material `materialType` absent from manual Create | OPEN — MISSING_IN_CREATE |
| Manual Price List Create handles header data but Import handles product/month child data | OPEN — CREATE_IMPORT_MISMATCH |
| Notification Rule defaults differ between manual Create and Import | OPEN — DEFAULT_MISMATCH |
| Dashboard Headcount count uses `headcountPlan.count()` without company scope | OPEN — WRONG_COMPANY_FILTER |
| Dashboard backend cache is not invalidated after Create/Import | OPEN — MISSING_CACHE_INVALIDATION |
| Quarter parameter is sent by UI but not applied by Dashboard SQL where builder | OPEN — QUARTER_FILTER_NOT_APPLIED |
| Budget/Forecast direct Create and Import do not execute pricing/discount resolution | OPEN — AMOUNT_INPUT_ONLY |
| Fixed discount amount is not used by Forecast price resolution | OPEN — FIXED_DISCOUNT_NOT_APPLIED |
| `vw_budget_actual_forecast` final result is anchored on Actuals | OPEN — BUDGET_FORECAST_CAN_BE_EXCLUDED |

### Current verified test execution

| Field | Value |
|---|---|
| Command | `npx jest src/imports/imports.service.spec.ts --runInBand --no-cache` |
| Working directory | `backend` |
| Execution date | 2026-07-18 |
| Exit code | 0 |
| Passed | 78 |
| Failed | 0 |
| Skipped | 0 |
| Suites | 1 passed, 0 failed |

Other build/E2E counts appearing in older sections were not rerun during this read-only correction and are historical claims only. They must not be combined with the execution above or presented as current evidence.

## Page Classification

### Legend
- **IAE** = IMPORT_AND_EXPORT
- **IO** = IMPORT_ONLY
- **EO** = EXPORT_ONLY
- **NIO** = NO_IMPORT_OR_EXPORT

### Planning Pages

| Page | Route | Import UI | Export UI | Import Module Key | Classification |
|---|---|---|---|---|---|
| Budgets | /budgets | ImportModal (module="budget-lines") | GET /budgets/export (CSV) | budget-lines | IAE |
| Forecasts | /forecasts | ImportModal (module="forecast-lines") | GET /forecasts/export (CSV) | forecast-lines | IAE |
| Scenarios | /scenarios | None | None | — | NIO |
| Production Planning | /production-planning | None | None | — | NIO |
| Headcount Plans | /headcount-plans | None | None | — | NIO |

### Reports & Analysis

| Page | Route | Import UI | Export UI | Import Module Key | Classification |
|---|---|---|---|---|---|
| Reports | /reports | None | Client-side CSV | — | EO |
| Variance | /variance | None | GET /variance/:compareType/export | — | EO |
| Year Comparison | /year-comparison | None | None | — | NIO |

### Operations

| Page | Route | Import UI | Export UI | Import Module Key | Classification |
|---|---|---|---|---|---|
| Inventory | /inventory | None | None | — | NIO |
| Approvals | /approvals | None | None | — | NIO |
| Promotions | /promotions | None (backend has definition) | None | promotions (unused) | NIO |
| Raw Material Prices | /raw-material-prices | CrudPage importModule="raw-material-prices" | None | raw-material-prices | IO |

### Excel Imports

| Page | Route | Import UI | Export UI | Import Module Key | Classification |
|---|---|---|---|---|---|
| Actuals | /actuals | Custom wizard (not ImportModal) | None | actual-lines | IO |
| Exchange Rates | /exchange-rates | None | None | — | NIO |

### Master Data

| Page | Route | Import UI | Export UI | Import Module Key | Classification |
|---|---|---|---|---|---|
| Companies | /companies | None | None | — | NIO |
| Sites | /sites | CrudPage importModule="sites" | None | sites | IO |
| Units | /units | CrudPage importModule="units" | None | units | IO |
| Accounts | /accounts | CrudPage importModule="accounts" | None | accounts | IO |
| Cost Centers | /cost-centers | CrudPage importModule="cost-centers" | None | cost-centers | IO |
| Product Categories | /product-categories | CrudPage importModule="product-categories" | None | product-categories | IO |
| Suppliers | /suppliers | CrudPage importModule="suppliers" | None | suppliers | IO |

### Customers & Products

| Page | Route | Import UI | Export UI | Import Module Key | Classification |
|---|---|---|---|---|---|
| Customers | /customers | CrudPage importModule="customers" | None | customers | IO |
| Customer Sectors | /customer-sectors | CrudPage importModule="customer-sectors" | None | customer-sectors | IO |
| Customer Price Lists | /customer-price-lists | CrudPage importModule="customer-price-lists" | None | customer-price-lists | IO |
| Customer Monthly Discounts | /customer-monthly-discounts | CrudPage importModule="customer-monthly-discounts" | None | customer-monthly-discounts | IO |
| Sector Monthly Discounts | /sector-monthly-discounts | CrudPage importModule="sector-monthly-discounts" | None | sector-monthly-discounts | IO |
| Products | /products | CrudPage importModule="products" | None | products | IO |
| Materials | /materials | CrudPage importModule="materials" | None | materials | IO |
| BOM Recipes | /bom-recipes | CrudPage importModule="bom-recipes" | None | bom-recipes | IO |

### System Control

| Page | Route | Import UI | Export UI | Import Module Key | Classification |
|---|---|---|---|---|---|
| Tenants | /tenants | None | None | — | NIO |
| KPI Targets | /kpi-targets | CrudPage importModule="kpi-targets" | None | kpi-targets | IO |
| Notification Rules | /notification-rules | CrudPage importModule="notification-rules" | None | notification-rules | IO |
| Audit Logs | /audit-logs | None | GET /audit-logs/export | — | EO |
| Settings | /settings | None | None | — | NIO |
| Users | /users | None | None | — | NIO |
| Roles | /roles | None | None | — | NIO |

### Other

---

# Phase B: Field Alignment (Static Templates vs Import Definitions)

## Method
- Parsed all 28 import definitions from `import-definitions.ts` to extract `display` header names in order
- Read all 28 static XLSX templates from `backend/static-templates/*.xlsx`
- Compared header-by-header for each module

## Result: HEADERS_MATCH 28/28 — TEMPLATE READINESS NOT ESTABLISHED BY HEADERS

| Module | Status | Notes |
|---|---|---|
| All 28 modules | HEADERS_MATCH | Header names and order only; see sample-readiness assessment below |

## Findings
- **10 static templates contain pre-existing sample data rows** (not generated from `sampleRows` which are all empty). These are manually created templates stored in `backend/static-templates/`.
- The remaining 18 templates have headers only (no data rows).
- CSV fallback (`getSampleCSV`) also uses `def.columns.map(c => c.display)` — same headers, verified correct.

### Sample rows, required fields, enums, and FK readiness

| Template group | Required fields | Enum values | FK dependencies | Readiness |
|---|---|---|---|---|
| 18 headers-only templates | Cannot validate sample values | Cannot validate sample enum values | Cannot prove sample FK chain | EMPTY_TEMPLATE / NOT_SAMPLE_READY |
| `units` | Populated | N/A | None | SAMPLE_READY |
| `product-categories` | Populated | N/A | Parent category resolves within earlier sample row | SAMPLE_READY |
| `customer-sectors` | Populated | Boolean samples accepted | None | SAMPLE_READY |
| `customers` | Populated | Customer type and boolean samples are allowed | Sector codes are supplied by the preceding sector template | SAMPLE_READY_IN_ORDER |
| `customer-price-lists` | Populated | N/A | Customer/Product supplied by earlier sample templates | SAMPLE_READY_IN_ORDER |
| customer/sector monthly discounts | Populated | N/A | Customer/Sector supplied by earlier templates | SAMPLE_READY_IN_ORDER |
| `products` | Populated | Product type and boolean samples are allowed | Unit supplied by `units`; category is optional in sample | SAMPLE_READY_IN_ORDER |
| `materials` | Populated | Material type and boolean samples are allowed | Unit exists; sample Supplier is not supplied by the empty suppliers template | FK_MISMATCH / NOT_SELF_CONTAINED |
| `budget-lines` | Required values populated | N/A | Account, Site, and Cost Center sample keys are not supplied by their empty templates | FK_MISMATCH / NOT_SELF_CONTAINED |

Header matching is therefore a schema check only. Overall sample-package status is **NOT_READY_AS_SELF_CONTAINED_IMPORT_SET**.

---

# Phase C: Template Endpoint Verification

## Method
- Started backend on port 3001
- Authenticated as `[REDACTED]` / `[REDACTED]`
- Called `GET /api/imports/sample/units/` with authentication `[REDACTED]`
- Also verified `GET /api/excel-integration/templates/units/` (dual endpoint)

## Result: HISTORICAL CLAIM — NOT RERUN IN THE 2026-07-18 CORRECTION
- Returns HTTP 200 with `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- Valid XLSX (PK ZIP header verified)
- File is served as `attachment; filename="units_template.xlsx"`
- All 28 static templates served correctly via the same code path
- CSV fallback (`getSampleCSV`) uses definition `display` names — identical headers

---

# Phase D: Pipeline Integration Tests — historical, not current execution evidence

## Test Coverage (23 tests across 2 files)

### Phase 1 — `imports-phase1.e2e-spec.ts` (15 tests)
| Module | Strategy | Test |
|---|---|---|
| units | insert | Create, verify DB record |
| product-categories | insert | Create, verify DB record |
| customer-sectors | upsert | Create, verify DB record |
| suppliers | insert | Create, verify DB record |
| materials | insert | Create with unit FK, verify |
| products | insert | Create with unit FK, verify |
| customers | insert | Create with sector FK, verify |
| customer-monthly-discounts | upsert | Create, verify DB record |
| sector-monthly-discounts | upsert | Create, verify DB record |
| customer-price-lists | insert-child | Multi-product (2 cust × 2 prod = 4 lines) |
| customer-price-lists | insert-child | Re-import: 0 inserts, 4 updates |
| Validation: NaN/Infinity | — | Rejected at preview |
| Validation: notes > 500 | — | Rejected at preview |
| Validation: discountPct > 100 | — | Rejected at preview |
| Validation: periodMonth 0 | — | Rejected at preview |

### Phase 2 — `imports-phase2.e2e-spec.ts` (8 tests)
| Module | Strategy | Test |
|---|---|---|
| sites | insert | Create with enum type, status |
| accounts | insert | Self-referencing FK (parentCode) |
| kpi-targets | insert | FK to site, numeric target value |
| raw-material-prices | update | Update strategy with date field |
| notification-rules | insert | Enum triggerType |
| bom-recipes | insert-child | Create parent BOM + line |
| budget-lines | insert-child | Multiple optional FKs, site code |
| forecast-lines | insert-child | Driver type, amount field |

### Test Infrastructure
- **DB**: `sass_fp_test` on MariaDB port 3307 via Docker
- **Env**: `.env.test` loaded by `jest-e2e-setup.js`
- Historical report stated 23 passing tests. No command timestamp or exit code was preserved here, so this is **UNVERIFIED_CURRENTLY** and is not included in the current test totals.
- Pre-existing failures in `customers-enterprise.e2e-spec.ts` and `fiscal-period-lock.e2e-spec.ts` are unrelated (use hardcoded `BigInt(1)` company IDs not present in test DB)

---

# Phase E: Verification Semantics Audit

## Method
- Reviewed all 28 `countQuery` strings in `import-definitions.ts`
- Analyzed the verification logic in `imports.service.ts` (lines 744-858)
- Verified each countQuery correctly scopes to company/tenant and counts the right entity type

## Result: SOURCE REVIEW ONLY — not an executed test result

### Key checks performed:
- **insert-child strategies** (5 modules): customer-price-lists → counts `customerPriceListLine`; bom-recipes → counts `bomLine`; budget-lines → counts `budgetLine`; forecast-lines → counts `forecastLine`; actual-lines → counts `actualLine` — ALL correct
- **updateOnly strategies** (1 module): yield-waste → countQuery is empty, verification skipped by `!isUpdateOnly` guard — correct
- **Scope**: All count queries filter by `companyId` (or `tenantId` for companies module which lacks companyId) — correct
- **Fallback path** (empty countQuery): Uses `(tx)[def.prismaModel].count({ where: { companyId } })` — valid fallback

### Verification logic notes:
- Line 779: `if (!isUpdateOnly && def.countQuery)` — correctly skips verification for updateOnly modules
- Line 796: `if (actualInserts > 0 && netIncrease === 0 && !isUpdateOnly && def.countQuery)` — throws on zero-net-change for insert-only
- `eval()` is used with hardcoded template strings, no injection risk

---

# Phase F: Export Verification

## Export Endpoints

| Endpoint | Format | Backend Pattern | Frontend Consumer | Issues |
|---|---|---|---|---|
| `GET /budgets/export` | CSV | sendCsv (generic DTO dump) | budgets/page.tsx | Nested JSON (budgetLines), 1000 row limit, raw IDs |
| `GET /forecasts/export` | CSV | sendCsv (generic DTO dump) | forecasts/page.tsx | Nested JSON (forecastLines), 1000 row limit, raw IDs |
| `GET /variance/:compareType/export` | CSV | Manual CSV build | variance/page.tsx | Raw IDs, no BOM, manual quoting |
| `GET /audit-logs/export` | CSV | sendCsv (generic DTO dump) | audit-logs/page.tsx | Nested JSON (oldValues/newValues), 1000 row limit |
| `GET /reports/export/:reportType` | CSV (via base64 JSON) | DTO-to-CSV conversion | **UNUSED** (frontend does client-side CSV) | 16 report types, redundant endpoint |
| `GET /imports/sample/:module` | XLSX / CSV | Static template or dynamic gen | All CrudPage pages | Already verified in Phase B/C |

## Critical Findings
1. **Reports backend export endpoint UNUSED** — the reports page generates CSV entirely client-side from in-browser data, meaning it only exports the currently loaded page. The `GET /reports/export/:reportType` endpoint exists but appears to have no frontend consumer.
2. **Nested JSON objects in CSV** — BudgetLine[], ForecastLine[], oldValues/newValues (JSON) are serialized as JSON strings inside CSV cells, making them unusable in spreadsheet tools.
3. **Hardcoded row limits** — 1000 for budgets/forecasts/audit-logs, 10000 for variance. These could silently truncate data for companies with many records.
4. **No BOM** in variance and reports-export endpoints — Arabic/UTF-8 characters may display incorrectly in Excel.
5. **Inconsistent patterns** — 4 different export implementation approaches across the codebase: sendCsv, manual CSV, base64-wrapped JSON, client-side JS.
6. **No XLSX data exports** — despite having a full Excel Integration module, all data exports are CSV-only.

---

# Phase J: Historical Build/Test Claims — excluded from current evidence

Earlier versions of this report claimed successful backend/frontend builds and E2E totals without preserving a consistent command, execution timestamp, exit code, passed/failed/skipped breakdown, and output for each run. Those claims are not counted as current results.

The only current executed test record is the dated 78-test Jest command documented near the beginning of this report. No build or E2E command was run during this correction.

| Page | Route | Import UI | Export UI | Import Module Key | Classification |
|---|---|---|---|---|---|
| Contact | /contact | None | None | — | NIO |

## Summary
- **IMPORT_AND_EXPORT**: 2 (budgets, forecasts)
- **IMPORT_ONLY**: 17 (all CrudPage modules + actuals)
- **EXPORT_ONLY**: 3 (reports, variance, audit-logs)
- **NO_IMPORT_OR_EXPORT**: 15 (scenarios, production-planning, headcount-plans, year-comparison, inventory, approvals, promotions, exchange-rates, companies, tenants, settings, users, roles, contact)
- **Total pages inspected**: 37
- **Import-enabled modules with frontend UI**: 19 (17 CrudPage + 2 ImportModal)
- **Import-enabled modules without frontend UI** (backed has def, frontend doesn't use): promotions, exchange-rates, headcount-plans, production-plans, production-allocations, yield-waste, sales-plans, companies
- **Export endpoints**: 5 (budgets, forecasts, reports, variance, audit-logs)
- **Template download**: All 28 import modules via GET /imports/sample/:module

## Import Module Detail Matrix

### 1. companies
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | company |
| countQuery | company.count({ where: { tenantId } }) |
| hasCompanyId | false (uses tenantId) |
| Frontend Page | /companies — NO import UI |
| Fields | name*, legalName, industryType (enum), currencyCode, taxNumber, fiscalYearStartMonth |

### 2. sites
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | site |
| countQuery | site.count({ where: { companyId } }) |
| Frontend Page | /sites — CrudPage importModule="sites" |
| Fields | name*, type* (enum), region, address, status (enum) |

### 3. units
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | unit |
| countQuery | unit.count({ where: { companyId } }) |
| Frontend Page | /units — CrudPage importModule="units" |
| Fields | name*, symbol* |

### 4. accounts
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | account |
| countQuery | account.count({ where: { companyId } }) |
| Frontend Page | /accounts — CrudPage importModule="accounts" |
| Fields | code*, name*, type* (enum), parentCode (FK→account.code), isActive |

### 5. cost-centers
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | costCenter |
| countQuery | costCenter.count({ where: { companyId } }) |
| Frontend Page | /cost-centers — CrudPage importModule="cost-centers" |
| Fields | code*, name*, type (enum), siteName (FK→site.name), parentCode (FK→costCenter.code) |

### 6. product-categories
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | productCategory |
| countQuery | productCategory.count({ where: { companyId } }) |
| Frontend Page | /product-categories — CrudPage importModule="product-categories" |
| Fields | name*, parentCategoryName (FK→productCategory.name) |

### 7. customer-sectors
| Property | Value |
|---|---|
| Strategy | upsert |
| Prisma Model | customerSector |
| countQuery | customerSector.count({ where: { companyId } }) |
| Frontend Page | /customer-sectors — CrudPage importModule="customer-sectors" |
| Fields | code*, name*, description, isActive |

### 8. customers
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | customer |
| countQuery | customer.count({ where: { companyId } }) |
| Frontend Page | /customers — CrudPage importModule="customers" |
| Fields | code*, customerNumber, name*, customerType (enum), sectorCode (FK→customerSector.code), region, phone, email, creditLimit, paymentTerms, isActive |

### 9. customer-price-lists
| Property | Value |
|---|---|
| Strategy | insert-child |
| Prisma Model | customerPriceList |
| countQuery | customerPriceListLine.count({ where: { priceList: { companyId } } }) |
| Frontend Page | /customer-price-lists — CrudPage importModule="customer-price-lists" |
| Fields | name*, customerCode* (FK→customer.code), productSku* (FK→product.sku), fiscalYear*, currencyCode*, month1..month12 |

### 10. customer-monthly-discounts
| Property | Value |
|---|---|
| Strategy | upsert |
| Prisma Model | customerMonthlyDiscount |
| countQuery | customerMonthlyDiscount.count({ where: { companyId } }) |
| Frontend Page | /customer-monthly-discounts — CrudPage importModule="customer-monthly-discounts" |
| Fields | customerCode* (FK→customer.code), fiscalYear*, periodMonth*(1-12), discountPct*(0-100), fixedDiscountAmount(≥0), notes(≤500) |

### 11. sector-monthly-discounts
| Property | Value |
|---|---|
| Strategy | upsert |
| Prisma Model | sectorMonthlyDiscount |
| countQuery | sectorMonthlyDiscount.count({ where: { companyId } }) |
| Frontend Page | /sector-monthly-discounts — CrudPage importModule="sector-monthly-discounts" |
| Fields | sectorCode* (FK→customerSector.code), fiscalYear*, periodMonth*(1-12), discountPct*(0-100), fixedDiscountAmount(≥0), notes(≤500) |

### 12. suppliers
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | supplier |
| countQuery | supplier.count({ where: { companyId } }) |
| Frontend Page | /suppliers — CrudPage importModule="suppliers" |
| Fields | name*, phone, email |

### 13. materials
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | material |
| countQuery | material.count({ where: { companyId } }) |
| Frontend Page | /materials — CrudPage importModule="materials" |
| Fields | code*, name*, materialType, unitSymbol* (FK→unit.symbol), purchasePrice, supplierName (FK→supplier.name), safetyStockQty, isActive |

### 14. products
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | product |
| countQuery | product.count({ where: { companyId } }) |
| Frontend Page | /products — CrudPage importModule="products" |
| Fields | sku*, name*, productType (enum), categoryName (FK→productCategory.name), unitSymbol* (FK→unit.symbol), standardCost, salePrice, isActive |

### 15. bom-recipes
| Property | Value |
|---|---|
| Strategy | insert-child |
| Prisma Model | bomRecipe |
| countQuery | bomLine.count({ where: { bomRecipe: { companyId } } }) |
| Frontend Page | /bom-recipes — CrudPage importModule="bom-recipes" |
| Fields | productSku* (FK→product.sku/name), version, outputQty, wastagePct, laborCost, overheadCost, materialCode* (FK→material.code/name), qtyPerOutput*, bomLineWastagePct |

### 16. exchange-rates
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | exchangeRate |
| countQuery | exchangeRate.count({ where: { companyId } }) |
| Frontend Page | /exchange-rates — NO import UI |
| Fields | fromCurrency*, toCurrency*, rate*, rateDate*, source (enum) |

### 17. kpi-targets
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | kpiTarget |
| countQuery | kpiTarget.count({ where: { companyId } }) |
| Frontend Page | /kpi-targets — CrudPage importModule="kpi-targets" |
| Fields | kpiName*, kpiCategory (enum), fiscalYear*, periodMonth, targetValue*, unit, siteName (FK→site.name) |

### 18. raw-material-prices
| Property | Value |
|---|---|
| Strategy | update |
| Prisma Model | rawMaterialPrice |
| countQuery | rawMaterialPrice.count({ where: { companyId } }) |
| Frontend Page | /raw-material-prices — CrudPage importModule="raw-material-prices" |
| Fields | materialCode* (FK→material.code), price*, effectiveDate*, source |

### 19. production-plans
| Property | Value |
|---|---|
| Strategy | upsert |
| Prisma Model | productionPlan |
| countQuery | productionPlan.count({ where: { companyId } }) |
| Frontend Page | /production-planning — NO import UI |
| Fields | productSku* (FK→product.sku/name), siteName* (FK→site.name), fiscalYear*, periodMonth*, plannedQty*, actualQty, estimatedCost, actualCost, planSource (enum) |

### 20. production-allocations
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | productionCostAllocation |
| countQuery | productionCostAllocation.count({ where: { companyId } }) |
| Frontend Page | None |
| Fields | siteName* (FK→site.name), period*, allocatedAmount*, costCategory, allocationMethod, productSku (FK→product.sku/name), description |

### 21. yield-waste
| Property | Value |
|---|---|
| Strategy | update (updateOnly: true) |
| Prisma Model | bomRecipe |
| countQuery | (empty — disabled) |
| Frontend Page | None (BOM Recipes page covers this) |
| Fields | productSku* (FK→product.sku), wastagePct |

### 22. budget-lines
| Property | Value |
|---|---|
| Strategy | insert-child |
| Prisma Model | budgetLine |
| countQuery | budgetLine.count({ where: { budgetCycle: { companyId } } }) |
| Frontend Page | /budgets — ImportModal module="budget-lines" |
| Fields | budgetCycleName*, fiscalYear*, accountCode* (FK→account.code/name), siteCode (FK→site.name), costCenterCode (FK→costCenter.code/name), productSku (FK→product.sku/name), materialCode (FK→material.code/name), customerCode (FK→customer.code/name), periodMonth*, quantity, unitPrice, amount, notes |

### 23. forecast-lines
| Property | Value |
|---|---|
| Strategy | insert-child |
| Prisma Model | forecastLine |
| countQuery | forecastLine.count({ where: { forecastCycle: { companyId } } }) |
| Frontend Page | /forecasts — ImportModal module="forecast-lines" |
| Fields | forecastCycleName*, fiscalYear*, accountCode* (FK→account.code/name), siteCode (FK→site.name), costCenterCode (FK→costCenter.code/name), productSku (FK→product.sku/name), materialCode (FK→material.code/name), customerCode (FK→customer.code/name), periodMonth*, quantity, unitPrice, amount*, driverType, notes |

### 24. actual-lines
| Property | Value |
|---|---|
| Strategy | insert-child |
| Prisma Model | actualLine |
| countQuery | actualLine.count({ where: { actualImport: { companyId } } }) |
| Frontend Page | /actuals — custom wizard import |
| Fields | accountCode* (FK→account.code/name), siteCode (FK→site.name), costCenterCode (FK→costCenter.code/name), productSku (FK→product.sku/name), materialCode (FK→material.code/name), customerCode (FK→customer.code/name), transactionDate*, quantity, unitPrice, amount*, referenceNo |

### 25. promotions
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | promotion |
| countQuery | promotion.count({ where: { companyId } }) |
| Frontend Page | /promotions — NO import UI |
| Fields | name*, description, productSku (FK→product.sku/name), customerCode (FK→customer.code/name), discountPct, discountAmt, startDate*, endDate, budgetAmt, actualCost, incrementalRevenue, roi, isActive |

### 26. headcount-plans
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | headcountPlan |
| countQuery | headcountPlan.count({ where: { budgetCycle: { companyId } } }) |
| Frontend Page | /headcount-plans — NO import UI |
| Fields | budgetCycleName* (FK→budgetCycle.name), siteName (FK→site.name), costCenterCode (FK→costCenter.code/name), jobTitle*, department, employmentType (enum), periodMonth*, headcount, basicSalary, allowances, socialInsurance, totalCost*, notes |

### 27. notification-rules
| Property | Value |
|---|---|
| Strategy | insert |
| Prisma Model | notificationRule |
| countQuery | notificationRule.count({ where: { companyId } }) |
| Frontend Page | /notification-rules — CrudPage importModule="notification-rules" |
| Fields | ruleName*, triggerType* (enum), thresholdValue, accountCode (FK→account.code/name), siteName (FK→site.name), channel, isActive |

### 28. sales-plans
| Property | Value |
|---|---|
| Strategy | upsert (shares productionPlan model) |
| Prisma Model | productionPlan |
| countQuery | productionPlan.count({ where: { companyId } }) |
| Frontend Page | None |
| Fields | productSku* (FK→product.sku/name), siteName* (FK→site.name), fiscalYear*, periodMonth*, plannedQty*, actualQty |
