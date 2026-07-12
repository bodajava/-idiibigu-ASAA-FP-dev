# Project Documentation: idiibi FP&A Platform (ASAA)

Welcome to the comprehensive technical documentation for the idiibi Financial Planning & Analysis (FP&A) platform. This document serves as the canonical source of truth for understanding the application structure, business logic, database schema, APIs, security, and developer guidelines.

---

## 1. System Overview & Architecture

The idiibi FP&A platform is an enterprise-grade web application built to automate budgeting, forecasting, and costing operations. It provides a multi-tenant SaaS workspace with granular access controls, automated Excel import/export pipelines, robust validation engines, and audit log tracking.

### Core Stack
- **Backend**: NestJS (v10+), TypeScript, and Prisma ORM.
- **Frontend**: Next.js (v15/16), React 19, Tailwind CSS, TanStack React Query, and Lucide Icons.
- **Database**: MySQL/MariaDB (v10.11+) optimized for relational integrity.
- **Launcher / Desktop client**: Electron shell wrapping the application for native OS integration and license management.

---

## 2. Directory Structure

```
ASAA_FP&A/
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
│   └── test/                 # E2E test suites (isolated Jest specs)
├── frontend/                 # Next.js Single Page App (SPA)
│   ├── src/
│   │   ├── app/              # Next.js App Router pages
│   │   ├── components/       # Reusable UI components (Sidebar, Modals, Forms)
│   │   ├── hooks/            # TanStack Query & custom React hooks
│   │   └── lib/              # Translation utilities (Arabic/English support)
├── launcher/                 # Electron Desktop wrapper & License Administrator
└── backups/                  # Compressed transaction-safe MariaDB database dumps
```

---

## 3. Database Schema Documentation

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

## 4. Key Business Logic Rules

### 4.1 Pricing Precedence Rules
When calculating net prices or product revenues, the system follows a strict hierarchical evaluation order to resolve prices and discounts:

```
[Customer Price List Line (Specific Month)]  <-- Highest Precedence (1)
           │
           ├── (If Not Found) ──> [Product Standard Price] (2)
           │
           └── [Calculate Discounts]
                     │
                     ├── Customer Monthly Discount (Month-specific) (3)
                     │
                     └── (If Not Found) ──> Customer Sector Monthly Discount (4)
```

1. **Unit Price Resolution**:
   - Check if a `CustomerPriceList` exists for the customer in the active `fiscalYear`.
   - If found, locate the `CustomerPriceListLine` for the target `productId`.
   - Look for a `CustomerMonthlyPrice` for the target `periodMonth`.
   - If all of the above are found, use this month-specific unit price.
   - **Fallback**: If no price list or line exists, fall back to the standard `price` defined on the `Product` entity.

2. **Discount Resolution**:
   - Resolve the **Customer Discount**: Look up `CustomerMonthlyDiscount` matching `customerId` and `periodMonth`.
   - If no customer-specific discount exists, resolve the **Sector Discount**: Look up `SectorMonthlyDiscount` matching the customer's `CustomerSector` (`sectorId`) and `periodMonth`.
   - Apply the resolved discount percentage directly to the resolved unit price: `Net Price = Unit Price * (1 - Discount%)`.

---

### 4.2 Fiscal Period Lock Rules
To maintain audit integrity and close fiscal periods, the platform checks lock states for all write operations (creates, updates, deletes, imports, recalculations):

- **Canonical Locks (`FiscalPeriodLock`)**: Defined per `companyId`, `fiscalYear`, and optionally `periodMonth`. If `isLocked` is true, the period is considered closed.
- **Legacy Cycle Locks (`BudgetCycle`/`ForecastCycle` status)**: If a budget or forecast cycle has its status updated to `'locked'`, the entire fiscal year for that company is locked.
- **Role Permissions & Override**:
  - Regular users are strictly blocked with a `423 Locked` error (`HttpStatus.LOCKED`).
  - System administrators or users with `admin` roles can bypass locks, but **only if** they provide an explicit justification reason in the request headers (`x-override-reason`).
  - Every administrative override is logged inside the `AuditLog` table for compliance tracking.

---

## 5. Excel Import/Export Pipeline

The import pipeline uses a 2-stage verification system to guarantee database safety and consistency:

1. **Stage 1: Preview & Validate (`POST /api/imports/preview`)**
   - Parses the uploaded file (Excel `.xlsx` or CSV `.csv`).
   - Resolves foreign key references (e.g. mapping `productSku` string to database `productId` or resolving names to IDs).
   - Enforces cell-level validations (e.g. month string conversion `Jan` -> `1`, number parsing, required checks).
   - Checks if any row belongs to a locked period.
   - Returns a `PreviewResponse` containing validation warnings, errors, and valid rows.

2. **Stage 2: Commit (`POST /api/imports/commit`)**
   - Performs a secondary validation validation pass.
   - Dispatches rows to the respective domain-level upsert service inside a database transaction (`Prisma.$transaction`).
   - If the same row is committed without changes, it is reported as `skippedRows`.
   - Returns exact counts: `insertedRows`, `updatedRows`, `skippedRows`, and `failedRows`.

---

## 6. Security & Roles Model

The platform uses a role-based access control (RBAC) model:
- **Authentication**: JWT token-based authentication via the `Authorization` header.
- **Tenant Isolation**: Handled via `x-tenant-id` header to isolate SaaS accounts.
- **Company Isolation**: Enforced via `x-company-id` header. All database queries verify ownership of resource IDs relative to the header's company ID.
- **Guards**: `JwtAuthGuard` checks token authenticity, and `RolesGuard` parses permissions to authorize requests.

---

## 7. Developer & Test Guidelines

### Concurrency & Jest Open Handles
Running Jest E2E tests concurrently can cause database deadlock issues or exhaust pool connections. Follow these guidelines:
1. Always run E2E tests sequentially using the `--runInBand` flag:
   `npm run reset:business-data && npm run seed && npx jest --config ./test/jest-e2e.json --runInBand`
2. If tests timeout or fail with `Too many connections`, check for hanging Node/Jest processes and terminate them:
   `ps aux | grep jest` then `kill -9 <PIDs>`
3. Ensure all tests close their application instances using `afterAll(async () => { await app.close(); })`.
