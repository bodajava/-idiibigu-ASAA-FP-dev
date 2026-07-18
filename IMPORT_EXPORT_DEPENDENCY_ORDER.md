# Import Dependency Order

28 modules registered in `backend/src/imports/import-definitions.ts`, ordered by `importOrder` (1–28). Dependencies are verified against the static `dependencies[]` array on each definition.

| # | Module | Depends On | Description |
|---|--------|------------|-------------|
| 1 | companies | — | Company master data |
| 2 | sites | companies | Factories, warehouses, branches, and offices |
| 3 | units | companies | Units of measurement |
| 4 | accounts | companies | Chart of accounts |
| 5 | cost-centers | companies, sites | Cost centers and departments |
| 6 | product-categories | companies | Product category hierarchy |
| 7 | customer-sectors | companies | Customer sector/industry classifications |
| 8 | customers | companies, customer-sectors | Customer master data |
| 9 | customer-price-lists | companies, customers, products | Customer-specific price lists with monthly pricing |
| 10 | customer-monthly-discounts | companies, customers | Monthly discount configurations per customer |
| 11 | sector-monthly-discounts | companies, customer-sectors | Monthly discount configurations per customer sector |
| 12 | suppliers | companies | Supplier and vendor master data |
| 13 | materials | companies, units, suppliers | Raw material and packaging master data |
| 14 | products | companies, product-categories, units | Finished goods, semi-finished, and service products |
| 15 | bom-recipes | companies, products, materials | Bill of materials recipe definitions |
| 16 | exchange-rates | companies | Currency exchange rate data |
| 17 | kpi-targets | companies, sites | KPI target and goal definitions |
| 18 | raw-material-prices | companies, materials | Raw material purchase price history |
| 19 | production-plans | companies, products, sites | Production planning and actual vs planned data |
| 20 | production-allocations | companies, sites | Production cost allocation data |
| 21 | yield-waste | companies, products, bom-recipes | Yield and waste factor adjustments |
| 22 | budget-lines | companies, accounts, sites, cost-centers, products, materials, customers | Budget line item data |
| 23 | forecast-lines | companies, accounts, sites, cost-centers, products, materials, customers | Forecast line item data |
| 24 | actual-lines | companies, accounts, sites, cost-centers, products, materials, customers | Actual financial transaction lines |
| 25 | promotions | companies, products, customers | Sales promotion and campaign data |
| 26 | headcount-plans | companies, budget-lines?, sites, cost-centers | Headcount and HR planning data |
| 27 | notification-rules | companies, accounts, sites | Alert and notification rule definitions |
| 28 | sales-plans | companies, products, sites | Sales planning by product and period |

## Topological Sort

There are **two** dependency systems in the codebase:

1. **Static** (`import-definitions.ts`): `dependencies[]` array + `importOrder` field manually assigned by developers. `getDependencyOrdered()` returns definitions sorted by `importOrder` — no runtime topological sort is performed.

2. **Dynamic** (`excel-analyzer.service.ts`): `dependsOn[]` derived from detected foreign key relationships in uploaded workbook sheets. A DFS-based topological sort (`topologicalSort()`) computes the import order dynamically, including reverse-dependency tracking (`dependedOnBy`) and self-loop detection.

Both systems produce the same ordering (1–28 above), confirming manual ordering is correct.

## Notes

- Mutually recursive or circular dependencies are not present in this graph.
- `headcount-plans` lists `budget-lines?` as a dependency (with question mark), indicating conditional dependence.
- The 5 leaf modules (no dependents) that can be imported last: budget-lines, forecast-lines, actual-lines, promotions, headcount-plans, sales-plans, notification-rules.
