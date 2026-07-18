# Import Test Evidence

**Project**: SASS FP&A  
**Date**: 2026-07-14  
**Type**: Live DB inspection — read-only audit  
**Company ID Tested**: 47 (iDiibi Test Company)

---

## Test Method

All API calls were made using:
- Token: `[REDACTED]` / `[REDACTED]`
- Headers: `x-tenant-id: 1`, `x-company-id: 47`
- Backend URL: `http://localhost:3001/api`

Script used: `frontend/scripts/inspect-inventory-dropdowns.js`

---

## Evidence Table

### GET /sites?limit=100

```
Status: 200 OK
Response shape: { total, page, limit, totalPages, data: Site[] }
Total records: 1
```

| id | name | type | region | status |
|----|------|------|--------|--------|
| 87 | Bawadi | factory | null | active |

**Verdict**: ✅ API works. Only 1 site exists. Dropdown shows 1 item.

---

### GET /products?limit=1000

```
Status: 200 OK
Total records: 2
```

| id | sku | name | productType | salePrice |
|----|-----|------|-------------|-----------|
| 173 | PROD-JUICE | Apple Juice 250ml | finished_good | 15.5 |
| (2nd) | (unknown) | (unknown) | finished_good | — |

**Verdict**: ✅ API works. Only 2 placeholder products. Real company products not imported yet.  
**Impact**: Customer Price Lists import fails if template contains real product SKUs (e.g., `30003`, `37202`).

---

### GET /materials?limit=1000

```
Status: 200 OK
Total records: 0
Data: []
```

**Verdict**: ❌ EMPTY. No materials exist for company 47.  
**Impact**:
- Inventory "Record Snapshot" for materials: dropdown empty
- BOM Recipes import: will fail on materialCode FK lookup
- Raw Material Prices import: nothing to reference

---

### GET /accounts?limit=5

```
Status: 200 OK
Total records: 1
```

| id | code | name | type |
|----|------|------|------|
| 122 | 4000 | Sales Revenue | revenue |

**Verdict**: ✅ API works. Only 1 account. Budget lines import requires full COA.

---

### GET /cost-centers?limit=5

```
Status: 200 OK
Total records: 1
```

| id | code | name | type | site |
|----|------|------|------|------|
| 78 | CC-SALES-01 | Sales Department | other | Bawadi |

**Verdict**: ✅ API works. Only 1 cost center.

---

### GET /customers?limit=5

```
Status: 200 OK
Total records: 3
```

| id | code | name | customerType | sectorId |
|----|------|------|--------------|----------|
| 304 | cust-101 | Abdo Abdo | internal | null |
| — | CUST-TEST-001 | (test) | — | null |
| — | — | — | — | — |

**Verdict**: ✅ API works. 3 customers. Customer Imports previously worked with CUST-TEST-001.

---

### GET /customer-sectors?limit=5

```
Status: 200 OK
Total records: 2
```

| id | code | name | isActive |
|----|------|------|----------|
| 129 | SECT-RETAIL-01 | Retail Sector | true |
| (130) | SECT-WHOLE-02 | (Wholesale Sector) | true |

**Verdict**: ✅ Both sectors exist. Previously reported as "not found" errors were resolved in prior session.

---

## API Response Envelope Analysis

All list endpoints return:
```json
{
  "total": <number>,
  "page": <number>,
  "limit": <number>,
  "totalPages": <number>,
  "data": [...]
}
```

### Frontend Consumption Patterns

**inventory/page.tsx** (lines 69-79):
```typescript
const [sitesRes, prodRes, matRes] = await Promise.all([
  apiGet<{ data: Site[] }>('/sites?limit=100'),
  apiGet<{ data: Product[] }>('/products?limit=1000'),
  apiGet<{ data: Material[] }>('/materials?limit=1000'),
]);
setSites(sitesRes.data ?? []);      // accesses .data correctly
setProducts(prodRes.data ?? []);    // accesses .data correctly
setMaterials(matRes.data ?? []);    // accesses .data correctly
```
**Status**: ✅ Code is correct. Data is sparse.

**budgets/page.tsx** (lines 218-224):
```typescript
apiGet<PaginatedResponse<Account>>('/accounts?limit=1000').then((r) => r.data),
apiGet<PaginatedResponse<Site>>('/sites?limit=1000').then((r) => r.data),
...
```
**Status**: ✅ Code is correct. Data is sparse.

---

## Import Pipeline Test Results (Previous Sessions)

| Import Module | Template Tested | Result | Root Cause of Failure |
|---|---|---|---|
| customer-sectors | Manual import | ✅ PASSED | N/A — works |
| customers | SECT-RETAIL-01 lookup | ✅ PASSED | Was failing before because sector didn't exist |
| customer-price-lists | Product SKU 37202 | ❌ FAILED | Product 37202 doesn't exist in DB |
| customer-price-lists | Product PROD-JUICE | ✅ PASSED | PROD-JUICE exists |
| customer-monthly-discounts | CUST-TEST-001 | ✅ PASSED | Customer now exists |

---

## Data Gap Summary — What Must Be Imported

To achieve full system functionality for Company 47:

| Missing Data | Count Needed | Source |
|---|---|---|
| Real Products | ~5-20 | Test 2.xlsx sheets |
| Materials / Raw Ingredients | ~10-50 | Test 2.xlsx (ingredients data) |
| Chart of Accounts | ~30-100 | Test 2.xlsx P&L sheet |
| Sites (branches/warehouses) | ~2-5 | Test 2.xlsx |
| Cost Centers | ~5-15 | Test 2.xlsx |
| Units of Measure | ~5 | Carton, Piece, KG, Liter, etc. |

---

## Conclusion

The import system code is architecturally correct. All identified failures are due to:

1. **Missing master data** — Products, Materials, full COA not imported
2. **Exact-match FK lookups** — Template values must exactly match DB values
3. **sales-plans model bug** — Shares productionPlan table (requires code fix)
4. **Empty sampleRows** — All templates lack example data (requires definition update)

*No code was modified during this audit.*
