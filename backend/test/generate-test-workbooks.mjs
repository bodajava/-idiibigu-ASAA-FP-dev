/**
 * Phase I — Test Workbook Generator
 *
 * Generates one XLSX per import-enabled module with dependency-ordered prefixes
 * (01_import_companies.xlsx, 02_import_sites.xlsx, …) containing mutually linked
 * FK test data.
 *
 * Usage:  node test/generate-test-workbooks.mjs
 * Output: backend/test/workbooks/*.xlsx
 */

import * as XLSX from 'xlsx';
import { mkdirSync, writeFileSync } from 'fs';

// ─── Module definitions (mirrors import-definitions.ts) ─────────────

const MODULES = [
  {
    rank: 1, name: 'companies', prefix: '01',
    headers: ['Company Name', 'Legal Name', 'Industry Type', 'Currency Code', 'Tax Number', 'Fiscal Year Start Month'],
    rows: [
      ['TestCo', 'TestCo Ltd', 'Manufacturing', 'USD', 'TX-12345', '1'],
      ['TestCo2', 'TestCo2 Inc', 'Retail', 'EUR', 'TX-67890', '4'],
    ],
  },
  {
    rank: 2, name: 'sites', prefix: '02',
    headers: ['Site Name', 'Type', 'Region', 'Address', 'Status'],
    rows: [
      ['Factory A', 'Plant', 'North', '123 Industrial Ave', 'Active'],
      ['Factory B', 'Plant', 'South', '456 Commerce St', 'Active'],
      ['Warehouse 1', 'Warehouse', 'Central', '789 Logistics Dr', 'Active'],
    ],
  },
  {
    rank: 3, name: 'units', prefix: '03',
    headers: ['Unit Name', 'Symbol'],
    rows: [
      ['Kilogram', 'kg'],
      ['Piece', 'pcs'],
      ['Litre', 'L'],
    ],
  },
  {
    rank: 4, name: 'accounts', prefix: '04',
    headers: ['Account Code', 'Account Name', 'Type', 'Parent Code', 'Is Active'],
    rows: [
      ['1000-001', 'Revenue - Product A', 'Revenue', '', 'Yes'],
      ['2000-001', 'COGS - Materials', 'Expense', '', 'Yes'],
      ['3000-001', 'Salaries', 'Expense', '', 'Yes'],
      ['4000-001', 'Rent', 'Expense', '', 'Yes'],
    ],
  },
  {
    rank: 5, name: 'cost-centers', prefix: '05',
    headers: ['Cost Center Code', 'Cost Center Name', 'Type', 'Site Name', 'Parent Code'],
    rows: [
      ['CC-101', 'Production Dept', 'Production', 'Factory A', ''],
      ['CC-102', 'Warehouse Ops', 'Logistics', 'Warehouse 1', ''],
      ['CC-103', 'Sales Dept', 'Sales', 'Factory B', ''],
    ],
  },
  {
    rank: 6, name: 'product-categories', prefix: '06',
    headers: ['Category Name', 'Parent Category'],
    rows: [
      ['Raw Materials', ''],
      ['Finished Goods', 'Raw Materials'],
      ['Packaging', 'Raw Materials'],
    ],
  },
  {
    rank: 7, name: 'customer-sectors', prefix: '07',
    headers: ['Sector Code', 'Sector Name', 'Description', 'Is Active'],
    rows: [
      ['SEC-RETAIL', 'Retail', 'Retail businesses', 'Yes'],
      ['SEC-WHOLESALE', 'Wholesale', 'Wholesale distributors', 'Yes'],
    ],
  },
  {
    rank: 8, name: 'customers', prefix: '08',
    headers: ['Customer Code', 'Customer Number', 'Customer Name', 'Customer Type', 'Sector Code', 'Region', 'Phone', 'Email', 'Credit Limit', 'Payment Terms', 'Is Active'],
    rows: [
      ['CUST-001', 'CN-0001', 'Acme Corp', 'Corporate', 'SEC-RETAIL', 'North', '+1-555-0100', 'acme@example.com', '50000', 'Net 30', 'Yes'],
      ['CUST-002', 'CN-0002', 'Global Wholesale', 'Distributor', 'SEC-WHOLESALE', 'South', '+1-555-0200', 'global@example.com', '100000', 'Net 60', 'Yes'],
    ],
  },
  {
    rank: 9, name: 'customer-price-lists', prefix: '09',
    headers: ['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code', 'January Price', 'February Price', 'March Price', 'April Price', 'May Price', 'June Price', 'July Price', 'August Price', 'September Price', 'October Price', 'November Price', 'December Price'],
    rows: [
      ['Acme Price List 2026', 'CUST-001', 'SKU-001', '2026', 'USD', '100', '100', '105', '105', '110', '110', '115', '115', '120', '120', '125', '125'],
    ],
  },
  {
    rank: 10, name: 'customer-monthly-discounts', prefix: '10',
    headers: ['Customer Code', 'Fiscal Year', 'Period Month', 'Discount Pct', 'Fixed Discount Amount', 'Notes'],
    rows: [
      ['CUST-001', '2026', '3', '5', '0', 'Q1 volume discount'],
      ['CUST-002', '2026', '6', '10', '500', 'Mid-year promo'],
    ],
  },
  {
    rank: 11, name: 'sector-monthly-discounts', prefix: '11',
    headers: ['Sector Code', 'Fiscal Year', 'Period Month', 'Discount Pct', 'Fixed Discount Amount', 'Notes'],
    rows: [
      ['SEC-RETAIL', '2026', '1', '3', '0', 'New year retail discount'],
      ['SEC-WHOLESALE', '2026', '7', '7', '1000', 'H2 wholesale rebate'],
    ],
  },
  {
    rank: 12, name: 'suppliers', prefix: '12',
    headers: ['Supplier Name', 'Phone', 'Email'],
    rows: [
      ['Raw Materials Inc', '+1-555-1000', 'orders@rawmaterials.com'],
      ['Packaging Pro', '+1-555-2000', 'sales@packagingpro.com'],
    ],
  },
  {
    rank: 13, name: 'materials', prefix: '13',
    headers: ['Material Code', 'Material Name', 'Material Type', 'Unit Symbol', 'Purchase Price', 'Supplier Name', 'Safety Stock Qty', 'Is Active'],
    rows: [
      ['MAT-001', 'Steel Sheet', 'Raw Material', 'kg', '2.50', 'Raw Materials Inc', '500', 'Yes'],
      ['MAT-002', 'Plastic Granules', 'Raw Material', 'kg', '1.20', 'Raw Materials Inc', '1000', 'Yes'],
      ['MAT-003', 'Corrugated Box', 'Packaging', 'pcs', '0.80', 'Packaging Pro', '2000', 'Yes'],
      ['MAT-004', 'Adhesive Label', 'Packaging', 'pcs', '0.15', 'Packaging Pro', '5000', 'Yes'],
    ],
  },
  {
    rank: 14, name: 'products', prefix: '14',
    headers: ['SKU', 'Product Name', 'Product Type', 'Category Name', 'Unit Symbol', 'Standard Cost', 'Selling Price', 'Is Active'],
    rows: [
      ['SKU-001', 'Widget A', 'Finished Good', 'Finished Goods', 'pcs', '8.50', '15.00', 'Yes'],
      ['SKU-002', 'Widget B', 'Finished Good', 'Finished Goods', 'pcs', '12.00', '22.00', 'Yes'],
      ['SKU-003', 'Component X', 'Semi-Finished', 'Raw Materials', 'kg', '3.00', '5.50', 'Yes'],
    ],
  },
  {
    rank: 15, name: 'bom-recipes', prefix: '15',
    headers: ['Product SKU', 'Version', 'Output Qty', 'Wastage %', 'Labor Cost', 'Overhead Cost', 'Material Code', 'Qty Per Output', 'BOM Line Wastage %'],
    rows: [
      ['SKU-001', '1.0', '1', '2', '3.00', '1.50', 'MAT-001', '0.5', '1'],
      ['SKU-001', '1.0', '1', '2', '3.00', '1.50', 'MAT-004', '0.1', '0'],
      ['SKU-002', '1.0', '1', '3', '4.00', '2.00', 'MAT-002', '0.8', '2'],
    ],
  },
  {
    rank: 16, name: 'exchange-rates', prefix: '16',
    headers: ['From Currency', 'To Currency', 'Rate', 'Rate Date', 'Source'],
    rows: [
      ['USD', 'EUR', '0.92', '2026-01-01', 'ECB'],
      ['USD', 'GBP', '0.79', '2026-01-01', 'ECB'],
      ['EUR', 'USD', '1.09', '2026-01-01', 'ECB'],
    ],
  },
  {
    rank: 17, name: 'kpi-targets', prefix: '17',
    headers: ['KPI Name', 'KPI Category', 'Fiscal Year', 'Period Month', 'Target Value', 'Unit', 'Site Name'],
    rows: [
      ['Production Volume', 'Operations', '2026', '1', '10000', 'pcs', 'Factory A'],
      ['Production Volume', 'Operations', '2026', '2', '12000', 'pcs', 'Factory A'],
      ['Quality Rate', 'Quality', '2026', '1', '98.5', '%', 'Factory A'],
      ['On-Time Delivery', 'Logistics', '2026', '1', '95', '%', 'Warehouse 1'],
    ],
  },
  {
    rank: 18, name: 'raw-material-prices', prefix: '18',
    headers: ['Material Code', 'Price', 'Effective Date', 'Source'],
    rows: [
      ['MAT-001', '2.50', '2026-01-01', 'Supplier Quote'],
      ['MAT-002', '1.20', '2026-01-15', 'Market Index'],
      ['MAT-003', '0.80', '2026-02-01', 'Contract'],
    ],
  },
  {
    rank: 19, name: 'production-plans', prefix: '19',
    headers: ['Product SKU', 'Site Name', 'Fiscal Year', 'Period Month', 'Planned Qty', 'Actual Qty', 'Estimated Cost', 'Actual Cost', 'Plan Source'],
    rows: [
      ['SKU-001', 'Factory A', '2026', '1', '5000', '4800', '42500', '40800', 'ERP'],
      ['SKU-002', 'Factory A', '2026', '1', '3000', '3100', '36000', '37200', 'ERP'],
      ['SKU-001', 'Factory A', '2026', '2', '5500', '', '46750', '', 'ERP'],
    ],
  },
  {
    rank: 20, name: 'production-allocations', prefix: '20',
    headers: ['Site Name', 'Period', 'Allocated Amount', 'Cost Category', 'Allocation Method', 'Product SKU', 'Description'],
    rows: [
      ['Factory A', '2026-01', '50000', 'Overhead', 'Labor Hours', 'SKU-001', 'Jan overhead allocation'],
      ['Factory A', '2026-01', '30000', 'Overhead', 'Labor Hours', 'SKU-002', 'Jan overhead allocation'],
    ],
  },
  {
    rank: 21, name: 'yield-waste', prefix: '21',
    headers: ['Product SKU', 'Wastage %'],
    rows: [
      ['SKU-001', '2.5'],
      ['SKU-002', '3.0'],
    ],
  },
  {
    rank: 22, name: 'budget-lines', prefix: '22',
    headers: ['Budget Cycle', 'Fiscal Year', 'Account', 'Site', 'Cost Center', 'Product', 'Material', 'Customer', 'Month', 'Quantity', 'Unit Price', 'Amount', 'Notes'],
    rows: [
      ['FY2026 Budget', '2026', '2000-001', 'Factory A', 'CC-101', 'SKU-001', 'MAT-001', '', '1', '5000', '2.50', '12500', 'Raw materials Jan'],
      ['FY2026 Budget', '2026', '2000-001', 'Factory A', 'CC-101', 'SKU-001', 'MAT-004', '', '1', '5000', '0.15', '750', 'Labels Jan'],
      ['FY2026 Budget', '2026', '3000-001', 'Factory A', 'CC-101', '', '', '', '1', '1', '50000', '50000', 'Salaries Jan'],
      ['FY2026 Budget', '2026', '4000-001', 'Warehouse 1', 'CC-102', '', '', '', '1', '1', '10000', '10000', 'Rent Jan'],
    ],
  },
  {
    rank: 23, name: 'forecast-lines', prefix: '23',
    headers: ['Forecast Cycle', 'Fiscal Year', 'Account', 'Site', 'Cost Center', 'Product', 'Material', 'Customer', 'Month', 'Quantity', 'Unit Price', 'Amount', 'Driver Type', 'Notes'],
    rows: [
      ['FY2026 Forecast', '2026', '1000-001', 'Factory A', 'CC-103', 'SKU-001', '', 'CUST-001', '1', '3000', '15.00', '45000', 'Volume', 'Jan revenue forecast'],
      ['FY2026 Forecast', '2026', '1000-001', 'Factory B', 'CC-103', 'SKU-002', '', 'CUST-002', '1', '1500', '22.00', '33000', 'Volume', 'Jan revenue forecast'],
      ['FY2026 Forecast', '2026', '2000-001', 'Factory A', 'CC-101', 'SKU-001', 'MAT-001', '', '1', '5000', '2.50', '12500', 'Driver', 'COGS forecast Jan'],
    ],
  },
  {
    rank: 24, name: 'actual-lines', prefix: '24',
    headers: ['Account', 'Site', 'Cost Center', 'Product', 'Material', 'Customer', 'Transaction Date', 'Quantity', 'Unit Price', 'Amount', 'Reference No'],
    rows: [
      ['1000-001', 'Factory A', 'CC-103', 'SKU-001', '', 'CUST-001', '2026-01-15', '2800', '15.00', '42000', 'INV-001'],
      ['2000-001', 'Factory A', 'CC-101', 'SKU-001', 'MAT-001', '', '2026-01-10', '4800', '2.50', '12000', 'PO-001'],
      ['3000-001', 'Factory A', 'CC-101', '', '', '', '2026-01-31', '1', '50000', '50000', 'PR-001'],
    ],
  },
  {
    rank: 25, name: 'promotions', prefix: '25',
    headers: ['Promotion Name', 'Description', 'Product SKU', 'Customer Code', 'Discount %', 'Discount Amount', 'Start Date', 'End Date', 'Budget Amount', 'Actual Cost', 'Incremental Revenue', 'ROI', 'Is Active'],
    rows: [
      ['Spring Sale 2026', 'Spring promotional discount', 'SKU-001', 'CUST-001', '10', '0', '2026-03-01', '2026-03-31', '5000', '0', '0', '0', 'Yes'],
      ['Loyalty Rebate', 'H2 loyalty program', 'SKU-002', 'CUST-002', '0', '1000', '2026-07-01', '2026-12-31', '12000', '0', '0', '0', 'Yes'],
    ],
  },
  {
    rank: 26, name: 'headcount-plans', prefix: '26',
    headers: ['Budget Cycle', 'Site Name', 'Cost Center', 'Job Title', 'Department', 'Employment Type', 'Period Month', 'Headcount', 'Basic Salary', 'Allowances', 'Social Insurance', 'Total Cost', 'Notes'],
    rows: [
      ['FY2026 Budget', 'Factory A', 'CC-101', 'Production Operator', 'Production', 'Full-Time', '1', '20', '3000', '500', '450', '3950', 'Line 1 operators'],
      ['FY2026 Budget', 'Factory A', 'CC-101', 'Shift Supervisor', 'Production', 'Full-Time', '1', '4', '4500', '800', '675', '5975', 'Shift leads'],
      ['FY2026 Budget', 'Warehouse 1', 'CC-102', 'Warehouse Clerk', 'Logistics', 'Full-Time', '1', '6', '2500', '400', '375', '3275', 'Warehouse staff'],
    ],
  },
  {
    rank: 27, name: 'notification-rules', prefix: '27',
    headers: ['Rule Name', 'Trigger Type', 'Threshold Value', 'Account Code', 'Site Name', 'Notification Channel', 'Is Active'],
    rows: [
      ['Budget Exceeded Alert', 'Actual vs Budget', '110', '2000-001', 'Factory A', 'Email', 'Yes'],
      ['Low Inventory Warning', 'Stock Level', '100', '', 'Warehouse 1', 'Email', 'Yes'],
      ['Revenue Drop Alert', 'Actual vs Budget', '85', '1000-001', 'Factory B', 'Email', 'Yes'],
    ],
  },
  {
    rank: 28, name: 'sales-plans', prefix: '28',
    headers: ['Product SKU', 'Site Name', 'Fiscal Year', 'Period Month', 'Planned Sales Qty', 'Actual Sales Qty'],
    rows: [
      ['SKU-001', 'Factory A', '2026', '1', '3000', '2800'],
      ['SKU-002', 'Factory B', '2026', '1', '1500', '1550'],
      ['SKU-001', 'Factory A', '2026', '2', '3200', ''],
      ['SKU-003', 'Factory A', '2026', '1', '2000', '1800'],
    ],
  },
];

// ─── Generate ─────────────────────────────────────────────────────

const OUT = 'test/workbooks';
mkdirSync(OUT, { recursive: true });

let generated = 0;
for (const mod of MODULES) {
  const ws = XLSX.utils.aoa_to_sheet([mod.headers, ...mod.rows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, mod.name);
  const filename = `${OUT}/${mod.prefix}_import_${mod.name}.xlsx`;
  XLSX.writeFile(wb, filename);
  generated++;
  console.log(`  [${mod.prefix}/28] ${filename}  (${mod.rows.length} rows)`);
}

console.log(`\n✓ ${generated} workbooks generated in ${OUT}/`);
