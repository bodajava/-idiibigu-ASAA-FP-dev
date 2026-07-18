import * as XLSX from 'xlsx';
import * as path from 'path';
import * as fs from 'fs';

const targetDir = path.resolve(process.cwd(), 'backend/static-templates');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

function generateTemplate(filename: string, sheetName: string, headers: string[], rows: any[][]) {
  const wb = XLSX.utils.book_new();
  const data = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(data);

  // Set column widths for readability
  ws['!cols'] = headers.map(h => ({ wch: Math.max(h.length + 4, 15) }));

  // Autofilter range
  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');
  ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { c: 0, r: 0 }, e: { c: headers.length - 1, r: 0 } }) };

  // Freeze top row
  ws['!views'] = [
    {
      state: 'frozen',
      ySplit: 1,
      topLeftCell: 'A2',
      activePane: 'bottomLeft',
    }
  ];

  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const filePath = path.join(targetDir, filename);
  XLSX.writeFile(wb, filePath);
  console.log(`Successfully generated template: ${filename}`);
}

// 1. Customer Sectors
generateTemplate(
  'customer-sectors_template.xlsx',
  'customer-sectors',
  ['Sector Code', 'Sector Name', 'Description', 'Is Active'],
  [
    ['SECT-LOCAL-01', 'Local Market', 'Local sales customers', 'true'],
    ['SECT-EXPORT-02', 'Export Market', 'Export sales customers', 'true'],
  ]
);

// 2. Customers
generateTemplate(
  'customers_template.xlsx',
  'customers',
  [
    'Customer Code',
    'Customer Number',
    'Customer Name',
    'Customer Type',
    'Sector Code',
    'Region',
    'Phone',
    'Email',
    'Credit Limit',
    'Payment Terms',
    'Is Active',
  ],
  [
    ['CUST-TEST-001', '10001', 'Bawadi Local Test Customer', 'retail', 'SECT-LOCAL-01', 'Cairo', '01000000001', 'bawadi.local@example.com', 50000, 30, 'true'],
    ['CUST-TEST-002', '10002', 'Harvest Export Test Customer', 'wholesale', 'SECT-EXPORT-02', 'Export', '01000000002', 'harvest.export@example.com', 250000, 60, 'true'],
  ]
);

// 3. Customer Price Lists
generateTemplate(
  'customer-price-lists_template.xlsx',
  'customer-price-lists',
  [
    'Name',
    'Customer Code',
    'Product SKU',
    'Fiscal Year',
    'Currency Code',
    'January Price',
    'February Price',
    'March Price',
    'April Price',
    'May Price',
    'June Price',
    'July Price',
    'August Price',
    'September Price',
    'October Price',
    'November Price',
    'December Price',
  ],
  [
    [
      'CUST-TEST-001 Product 30003 Prices 2026',
      'CUST-TEST-001',
      '30003',
      2026,
      'EGP',
      1166.6678743099972,
      1166.4037541969024,
      1169.5281163707975,
      1168.516003849438,
      1170.112861100743,
      1166.4044961408372,
      1166.9485005485353,
      1166.3566063301707,
      1167.204773569955,
      1167.2195449138296,
      1170.0059633930503,
      1168.8449647317177
    ],
  ]
);

// 4. Customer Monthly Discounts
generateTemplate(
  'customer-monthly-discounts_template.xlsx',
  'customer-monthly-discounts',
  ['Customer Code', 'Fiscal Year', 'Period Month', 'Discount Pct'],
  [
    ['CUST-TEST-001', 2026, 1, 5],
    ['CUST-TEST-001', 2026, 2, 5],
    ['CUST-TEST-001', 2026, 3, 6],
    ['CUST-TEST-001', 2026, 4, 6],
    ['CUST-TEST-001', 2026, 5, 7],
    ['CUST-TEST-001', 2026, 6, 7],
    ['CUST-TEST-001', 2026, 7, 8],
    ['CUST-TEST-001', 2026, 8, 8],
    ['CUST-TEST-001', 2026, 9, 9],
    ['CUST-TEST-001', 2026, 10, 9],
    ['CUST-TEST-001', 2026, 11, 10],
    ['CUST-TEST-001', 2026, 12, 10],
  ]
);

// 5. Sector Monthly Discounts
generateTemplate(
  'sector-monthly-discounts_template.xlsx',
  'sector-monthly-discounts',
  ['Sector Code', 'Fiscal Year', 'Period Month', 'Discount Pct'],
  [
    ['SECT-LOCAL-01', 2026, 1, 2],
    ['SECT-LOCAL-01', 2026, 2, 2],
    ['SECT-LOCAL-01', 2026, 3, 3],
    ['SECT-LOCAL-01', 2026, 4, 3],
    ['SECT-LOCAL-01', 2026, 5, 4],
    ['SECT-LOCAL-01', 2026, 6, 4],
    ['SECT-EXPORT-02', 2026, 1, 5],
    ['SECT-EXPORT-02', 2026, 2, 5],
  ]
);

// 6. Budget Lines
generateTemplate(
  'budget-lines_template.xlsx',
  'Budget Lines',
  [
    'Budget Cycle',
    'Fiscal Year',
    'Account',
    'Site',
    'Cost Center',
    'Product',
    'Material',
    'Customer',
    'Month',
    'Quantity',
    'Unit Price',
    'Amount',
    'Notes',
  ],
  [
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 1, 12413.964179938177, 0, 0, 'Jan-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 2, 6983.058907924102, 0, 0, 'Feb-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 3, 6568.436837876484, 0, 0, 'Mar-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 4, 8495.826938016893, 0, 0, 'Apr-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 5, 7142.588016874073, 0, 0, 'May-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 6, 10902.361262516188, 0, 0, 'Jun-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 7, 12209.602026386916, 0, 0, 'Jul-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 8, 13655.599938318073, 0, 0, 'Aug-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 9, 12617.852988594188, 0, 0, 'Sep-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 10, 11861.765966453704, 0, 0, 'Oct-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 11, 12501.695721804303, 0, 0, 'Nov-26 Sales'],
    ['FY2026 Sales Budget', 2026, '4000', 'Bawadi', 'CC-SALES-01', '30003', '', 'CUST-TEST-001', 12, 12867.732218139694, 0, 0, 'Dec-26 Sales'],
  ]
);

// 7. Products
generateTemplate(
  'products_template.xlsx',
  'products',
  [
    'SKU',
    'Product Name',
    'Product Type',
    'Category Name',
    'Unit Symbol',
    'Standard Cost',
    'Selling Price',
    'Is Active',
  ],
  [
    ['30003', 'Halva 130 Gm * 48 Elbawadi', 'finished_good', '', 'PCS', 500.0, 1166.67, 'true'],
  ]
);
