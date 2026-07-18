# Import/Export System — Test Evidence

## Read-Only Correction Evidence — 2026-07-18

### Security

- Credentials, passwords, tokens, and secrets are always represented as `[REDACTED]`.
- **SECURITY ACTION REQUIRED:** another audit report previously contained a plaintext login identity and password. Validity was not tested. If the password is or was real, rotate it, revoke associated sessions/tokens, and review authentication logs.

### Exact static-template row counts

The current 28 XLSX files were parsed directly. Header rows and formatting-only empty rows were excluded.

- 18 zero-data-row templates: `accounts`, `actual-lines`, `bom-recipes`, `companies`, `cost-centers`, `exchange-rates`, `forecast-lines`, `headcount-plans`, `kpi-targets`, `notification-rules`, `production-allocations`, `production-plans`, `promotions`, `raw-material-prices`, `sales-plans`, `sites`, `suppliers`, `yield-waste`.
- 10 non-empty templates: `budget-lines` (12), `customer-monthly-discounts` (12), `customer-price-lists` (1), `customer-sectors` (2), `customers` (2), `materials` (2), `product-categories` (3), `products` (1), `sector-monthly-discounts` (8), `units` (4).

Result: **18 empty / 10 non-empty**. This supersedes the earlier 17/11 statement.

### Template readiness beyond headers

| Check | Evidence | Result |
|---|---|---|
| Header names/order | 28/28 match Import Definitions | HEADERS_MATCH |
| Required fields in non-empty samples | Required cells populated in the 10 non-empty templates | MATCH for present samples |
| Enum values in non-empty samples | Customer/Product/Material types and boolean values fall within accepted definitions | MATCH for present samples |
| Empty-template samples | 18 templates provide no sample values | EMPTY_TEMPLATE |
| Materials FK chain | Unit exists; named Supplier is not provided by empty suppliers template | FK_MISMATCH |
| Budget FK chain | Sample Account/Site/Cost Center are not provided by their empty templates | FK_MISMATCH |
| Customer/price/discount chain | Sector → Customer → Product/Price/Discount order is represented | MATCH_IN_IMPORT_ORDER |

Overall status: **NOT_READY_AS_SELF_CONTAINED_SAMPLE_SET**. Header equality is not a readiness PASS.

### Authenticated Dashboard evidence status

Browser discovery returned no available browser sessions. Therefore no current UI `activeCompanyId`, authenticated API value, or UI-rendered Dashboard value was captured. Earlier Company 1 DB values are not accepted as active-company evidence.

| Comparison input | Evidence |
|---|---|
| UI value | Not captured — no connected authenticated app tab |
| API value | Not captured — same authenticated session unavailable |
| DB value | Must be recalculated after the UI company and filters are observed |

This is an explicit incomplete test result, not a PASS. No credentials or tokens were exposed.

### Budget/Forecast pricing contract evidence

- `ImportsService.commitInsertChild('budget-lines')` persists `amount: Number(row.amount || 0)`.
- `ImportsService.commitInsertChild('forecast-lines')` persists `amount: Number(row.amount)`.
- Neither import branch calls `CustomersService.resolvePriceAndDiscount()`.
- Direct Budget creation persists DTO `line.amount ?? 0`.
- Direct Forecast creation persists DTO `line.amount`.
- The only application call to `resolvePriceAndDiscount()` is in Forecast generation, where a revenue line has customer and product context; it then recalculates `amount = qty * unitPrice`.
- `vw_budget_actual_forecast` sums stored line amounts and performs no price or discount lookup.

Result:

| Contract | Status |
|---|---|
| Import quantity triggers price resolution | FAIL / NOT IMPLEMENTED |
| Import applies customer discount | FAIL / NOT IMPLEMENTED |
| Import applies sector fallback discount | FAIL / NOT IMPLEMENTED |
| Import preserves uploaded Amount | PASS |
| Generated Forecast resolves monthly price and percentage discount | PASS by source trace |
| Fixed discount amount participates in generated Forecast | FAIL / NOT IMPLEMENTED |

### Open issues — correction baseline

- `accountType` / `type` payload mismatch.
- Cost Center type missing from manual Create.
- Material type missing from manual Create.
- Manual Price List Create does not represent the product/month child data handled by Import.
- Notification Rule defaults differ between manual Create and Import.
- Headcount Dashboard count is not scoped by company.
- Dashboard cache is not invalidated after Create/Import.
- Quarter filter sent by UI is not applied by the Dashboard SQL filter builder.
- Budget/Forecast direct Create and Import do not execute pricing/discount resolution.
- Fixed discount amount is unused by Forecast resolution.
- Financial View output is anchored on Actuals.

## Current executed test record

| Field | Result |
|---|---|
| Command | `npx jest src/imports/imports.service.spec.ts --runInBand --no-cache` |
| Date | 2026-07-18 |
| Working directory | `backend` |
| Exit code | 0 |
| Passed | 78 |
| Failed | 0 |
| Skipped | 0 |
| Suites | 1 passed, 0 failed |

This is the only test execution counted as current evidence in this correction.

## Historical Integration-Test Claims — not rerun in this correction

### Phase 1 (pre-existing) — `import-export.e2e-spec.ts`
- Historical claim only. No current command, timestamp, or exit code was captured; status: **NOT RERUN**.

### Phase 2 (new) — `imports-phase2.e2e-spec.ts`
- Historical claim only; status: **NOT RERUN**.
- Modules covered: sites, accounts, kpi-targets, raw-material-prices, notification-rules, bom-recipes, budget-lines, forecast-lines
- Validates: record creation via import endpoint (`POST /api/imports/<module>/preview` and `POST /api/imports/<module>/commit`)

### Export Regression — `exports-regression.e2e-spec.ts`
- Historical claim only; status: **NOT RERUN**.
- Covers:
  - BOM prefix (empty data, data with rows)
  - Nested JSON exclusion (budgets: `budgetLines`, forecasts: `forecastLines`, audit-logs: `oldValues`/`newValues`)
  - Nested JSON inclusion with quote escaping when no explicit columns
  - RFC 4180 compliance (comma quoting, double-quote escaping, CRLF line endings)
  - Export cap handling (1000 rows, 100,000 rows under 5 seconds)
  - `sendCsv()` header correctness (Content-Type, Content-Disposition)

### Combined Results
| Test Suite | Tests | Pass | Fail |
|------------|-------|------|------|
| `import-export.e2e-spec.ts` | 15 | 15 | 0 |
| `imports-phase2.e2e-spec.ts` | 8 | 8 | 0 |
| `exports-regression.e2e-spec.ts` | 13 | 13 | 0 |
| **Historical total, excluded from current result** | **36 claimed** | **Not rerun** | **Not rerun** |

## Phase B — Field Alignment

All 28 headers match their definitions. Result: **HEADERS_MATCH**, not overall template readiness.

## Phase C — Template Verification

Endpoint `GET /api/imports/sample/units` verified manually:
- Returns HTTP 200
- Content-Type: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
- Body is valid XLSX
- Historical endpoint claim; **NOT RERUN** in this correction.

## Phase E — Verification Semantics

Historical source-audit statement; it is not an executed test result. The separate open issue that Dashboard Headcount count lacks company scope remains confirmed.

## Pre-existing Failures (unrelated to import/export changes)

Older reports mention eight failing suites, but they do not identify a single preserved current command/date/exit code. They are excluded from the 2026-07-18 execution totals and must not be combined with the 78-test run.

## Frontend Tests

No automated test framework is configured for the frontend. Manual testing only.
