# UI Import Scalability Migration Plan

## A. Comparison: Legacy Flow vs Enterprise Flow

| Concern | Legacy (`POST /imports/preview` + `POST /imports/commit`) | Enterprise (`EnterpriseImportService` + `EnterpriseImportEngine`) |
|---|---|---|
| **File upload** | Base64 in JSON body (full file in memory, ~33% bloat) | Direct upload + temp storage (planned) |
| **Preview memory** | All parsed rows kept in RAM for client response | Streamed; only error rows retained; bounded at configurable cap |
| **Validation** | Per-row DB FK lookup (N+1 queries); duplicate enum/numeric checks | Batch pre-loaded FK set (O(1) in memory); chunked validation; no DB hits per row |
| **FK resolution** | `resolveFKColumn()` — one `findFirst` per FK per row | `preloadFKSet()` — loads all allowed FK values into `Set<string>` per column upfront |
| **Transaction scope** | Single `$transaction` over ALL rows — total failure if any row fails; unbounded SQL | Per-batch `createMany` or individual creates; no cross-batch atomicity |
| **Commit batch size** | Unbounded — single Prisma transaction | Configurable `BATCH_SIZE` (default 500) |
| **Duplicate handling** | Strategy-dependent `findFirst` then create/skip/upsert | `createMany({ skipDuplicates: true })` with pre-check |
| **Fiscal locks** | `ensurePeriodOpen()` per fiscal year in commit | Not wired (must be added) |
| **Error-file generation** | Post-hoc CSV generation from preview rows | Per-line error capture in `importJobLine` table |
| **Progress tracking** | None — client waits for HTTP response (120s timeout) | `importJob` status + `progressPct` field; GET `/imports/jobs/:id` |
| **Tenant/company isolation** | `x-company-id` header filtered in service methods | `x-company-id` header filtered in service methods |
| **Audit logging** | `auditLog.create()` after commit | Not yet wired |
| **DB verification** | `beforeCount` / `afterCount` comparison using `def.countQuery` | Not yet wired |
| **Supporting modules** | **All 28 import definitions** via `commitRow()` dispatch | Hardcoded for `products`, `materials`, `customers`, `accounts` only |
| **ImportsService unit tests** | 78/78 PASS | None |

### Key Gap

The Enterprise pipeline treats validation (preview) and commit as a single job. The legacy UI requires **preview-first-then-commit** — the user sees validation errors, fixes them, then commits. The job pipeline must support this two-phase flow.

## B. Proposed Migration: How ImportModal Uses the Job Pipeline

### Phase 1 — Bridge (no architectural change to frontend)

```mermaid
flowchart LR
    A[ImportModal] -->|POST /imports/preview| B[ImportsService.preview]
    A -->|POST /imports/commit| C[ImportsService.commit]
    B --> D[ImportsService.preview]
    C --> E[ImportsService.commit]
```

Minimal change: replace `preview()` body with a call to `EnterpriseImportEngine.validateFile()` with definition-driven FK preload. Keep the `preview` → `commit` two-step interface. This eliminates N+1 preview and keeps base64 overhead but gives bounded memory for validation.

### Phase 2 — Job-based upload

```mermaid
flowchart LR
    A[ImportModal] -->|multipart upload| B[POST /imports/jobs]
    B --> C[Return jobId]
    A -->|poll| D[GET /imports/jobs/:id]
    D --> E[Return status + error preview]
    A -->|POST /imports/jobs/:id/execute| F[Background commit]
    F --> G[Return final status]
```

1. User selects file → multipart upload to `/imports/jobs` (not base64)
2. Server stores file to temporary disk, creates `importJob` record, returns `jobId`
3. Client polls `GET /imports/jobs/:id` for validation results
4. On completion, client shows preview table with row-level errors (same UX as today)
5. User clicks Commit → `POST /imports/jobs/:id/execute`
6. Server runs commit in background; client polls for final result
7. Job cleanup after configurable TTL

### Phase 3 — Streaming for very large files (>100K rows)

```mermaid
flowchart LR
    A[ImportModal] -->|multipart upload| B[POST /imports/jobs]
    B --> C[Return jobId]
    D[EnterpriseImportEngine] -->|streaming reader| E[parseFileStream]
    E -->|yield chunks of CHUNK_SIZE| F[validateBatch]
    F -->|yield batches of BATCH_SIZE| G[batchInsert]
    G --> H[Update job progress]
    D -->|final| I[Update job status + notification]
```

Uses `parseFileStream` + `validateBatch` + `batchInsert` from `EnterpriseImportEngine`. Client polls `GET /imports/jobs/:id` for progress. No preview-first; preview results are generated server-side in chunks and stored in `importJobLine` table.

## C. Required Properties

### 1. Configurable validation and commit batch sizes
- `CHUNK_SIZE` (read + validate): default 1000, configurable via env `IMPORT_CHUNK_SIZE`
- `BATCH_SIZE` (DB commit): default 500, configurable via env `IMPORT_BATCH_SIZE`
- Must be settable per-job via optional fields in the create-job request body

### 2. Batched FK lookup rather than N+1 queries
- Per module, before processing, preload ALL FK values into in-memory `Map<string, bigint>`:
  - For each FK column defined in `import-definitions.ts`, query `SELECT lookupField, id FROM targetTable WHERE companyId = ?`
  - Build a lookup map: `{ [lookupFieldValue]: id }`
  - During row validation, resolve FK in O(1) map lookup
- Already implemented in `EnterpriseImportEngine.preloadFKSet()` and `ActualImportsService.buildEntityMaps()`
- Migration: generalize `buildEntityMaps` to any module by reading FK definitions from `getDefinition().columns`

### 3. No single transaction covering millions of rows
- Each batch of `BATCH_SIZE` rows is committed independently
- If a batch fails, previous batches are NOT rolled back (partial failure)
- Failed rows are captured in `importJobLine` with error messages
- Client is notified of partial failure via `status: 'partial'` + failed line count

### 4. Batch-atomic behavior with documented partial-failure handling
- Each batch IS atomic (wrapped in `$transaction`)
- Cross-batch: NO atomicity — batches 1–3 may succeed while batch 4 fails
- UI shows: `"Inserted 2450 / 2500 rows (50 failed). Download error report."`
- Error report generated from failed `importJobLine` records

### 5. Idempotent retry and re-import
- `POST /imports/jobs/:id/retry` — resets failed lines to pending, increments retry count
- Users can fix data and re-upload a corrected file as a new job
- Duplicate detection: `createMany({ skipDuplicates: true })` for insert, or upsert by unique constraint
- No double-insertion for retries on the same job

### 6. Progress endpoint/status
- `GET /imports/jobs/:id` returns:
  ```json
  {
    "status": "pending|validating|committing|completed|partial|failed|cancelled",
    "totalRows": 50000,
    "processedRows": 12000,
    "successRows": 11500,
    "failedRows": 500,
    "progressPct": 24,
    "errors": [{ "row": 3, "message": "Account 4000 not found" }, ...]
  }
  ```
- Client polls at 2s interval (configurable)
- On completion, server sends in-app notification (already supported by `notifications.service`)

### 7. Bounded preview and error memory
- Preview: store first `MAX_PREVIEW_ROWS` (default 1000) valid+invalid rows in `importJobLine` for client display
- Errors: store ALL errors, but limit preview rows to `MAX_PREVIEW_ROWS`
- If total rows > `MAX_PREVIEW_ROWS`, client shows "Showing first 1000 of 50000 rows"
- Error file download (`GET /imports/jobs/:id/errors`) streams all error rows as CSV

### 8. No Base64 upload for large files
- Replace JSON body `{ fileContent: "<base64>" }` with `multipart/form-data` upload
- Frontend: `FormData.append('file', file)`
- Backend: `@UseInterceptors(FileInterceptor('file'))` → stored to `os.tmpdir()` with UUID filename
- Max file size: configurable via `MAX_UPLOAD_SIZE` (default 200MB)

### 9. Streaming/multipart upload to temporary storage
- `multer` disk storage engine writes to `os.tmpdir()/imports/{jobId}/{uuid}.xlsx`
- File path stored in `importJob.filePath`
- Cleaned up on job expiry (configurable TTL, default 24h)
- Auto-cleanup via scheduled job or `cleanupOldJobs()`

### 10. No production or company 47 changes
- All changes are additive (new endpoints, new service methods)
- Legacy endpoints remain untouched until Phase 3
- Rollback: revert to legacy endpoints at any time
- Tested exclusively on `sass_fp_test`

## D. Modules Needing Special Adapters

### `customer-price-lists` (insert-child, multi-level)
- Creates `CustomerPriceList` → `CustomerPriceListLine` → `CustomerMonthlyPrice` (12 upserts per row)
- 1 row = up to 14 DB operations
- Adapter: batch the header creation separately, then batch child upserts
- Per-month upsert loop must be retained but wrapped in `createMany` where possible

### `bom-recipes` (insert-child, find-or-create + child create)
- Find-or-create `BomRecipe` by `{ productId, version, companyId }`
- Creates `BomLine` child
- Adapter: pre-load all existing `BomRecipe` records for the company into a `Map<productId+version, id>` to eliminate the per-row find-or-create query

### `budget-lines` (insert-child)
- Find-or-create `BudgetCycle` by `{ name, fiscalYear, companyId }`
- Creates `BudgetLine` child with up to 6 FK dimensions
- Adapter: pre-load existing budget cycles into `Map<name+fiscalYear, id>`; batch-create new cycles before processing rows; then batch-insert `BudgetLine` in chunks

### `forecast-lines` (insert-child)
- Same pattern as `budget-lines` but with `ForecastCycle` and `ForecastLine`
- Adapter: same approach — pre-load cycles, batch-create new cycles, batch-insert lines

### `actual-lines` (insert-child)
- Find-or-create `ActualImport` header by `{ companyId, importType: 'gl', status: 'posted' }`
- Creates `ActualLine` children
- **Already optimized**: `ActualImportsService.buildEntityMaps()` pre-loads all entity lookups
- Adapter: reuse existing `chunkedCreateMany` — only need to wire into job pipeline

### `yield-waste` (update-only)
- Single-field update on existing BOM recipe
- No batch opportunity; must be per-row `update`
- Adapter: pre-load existing BOM recipes into map; batch-update using `updateMany` with `IN` clause

### `raw-material-prices` (update + insert)
- Updates `material.purchasePrice` AND creates `RawMaterialPrice` history record
- Adapter: batch-update material prices with `updateMany`; batch-insert history records with `createMany`

### Modules with simple `insert` strategy
- All other modules (sites, units, accounts, customers, etc.)
- Adapter: use `createMany({ skipDuplicates: true })` in batches — no per-row processing needed beyond FK resolution

### Modules with `upsert` strategy
- `production-plans`, `sales-plans`, `customer-monthly-discounts`, `sector-monthly-discounts`
- Adapter: use `prisma.$executeRawUnsafe` batch upsert or cycle through `create`/handle unique constraint with `update`. For composite keys, pre-load existing records into `Set<composite key string>` and split into insert-vs-update arrays.

## Summary

| Property | Current (Legacy) | Target (Job Pipeline) |
|---|---|---|
| Upload format | Base64 in JSON | Multipart to temp storage |
| Validation | N+1 per-row FK lookup | Pre-loaded FK sets (O(1)) |
| Transaction | Single over all rows | Per-batch (500 rows) |
| Preview memory | All rows in RAM | Bounded to 1000 rows |
| Progress | None (HTTP timeout) | Pollable job status |
| Error handling | All-or-nothing rollback | Partial failure with retry |
| File size limit | 50MB (JSON body) | 200MB (disk storage) |

## Migration Order

1. **Phase 0 (prerequisite)**: Generalize `EnterpriseImportEngine.preloadFKSet()` and `ActualImportsService.buildEntityMaps()` to work with any module via `import-definitions.ts` FK metadata
2. **Phase 1 (bridge)**: Replace ImportsService FK resolution with pre-loaded maps; add chunked `createMany` to all insert-style commit paths
3. **Phase 2 (job endpoint)**: Add `POST /imports/jobs` with multipart upload, wire to validation pipeline, add polling endpoint
4. **Phase 3 (background commit)**: Wire `POST /imports/jobs/:id/execute` to enterprise commit pipeline with progress tracking
5. **Phase 4 (frontend)**: Update ImportModal to use job endpoints, add progress bar, error download, partial-failure UI
6. **Phase 5 (streaming)**: Replace `parseFileSync` with `parseFileStream` for files >100K rows
