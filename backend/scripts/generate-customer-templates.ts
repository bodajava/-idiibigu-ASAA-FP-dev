import * as XLSX from 'xlsx';
import * as path from 'path';
import * as fs from 'fs';

const targetDir = path.resolve(__dirname, '../static-templates');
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
    ['SECT-RETAIL-01', 'Retail Sector', 'Retail and supermarket customers', 'true'],
    ['SECT-WHOLE-02', 'Wholesale Sector', 'Wholesale and bulk-buying customers', 'true'],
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
    ['CUST-TEST-001', '10001', 'Nile Retail Test', 'retail', 'SECT-RETAIL-01', 'Cairo', '01000000001', 'nile.test@example.com', 50000, 30, 'true'],
    ['CUST-TEST-002', '10002', 'Delta Wholesale Test', 'wholesale', 'SECT-WHOLE-02', 'Mansoura', '01000000002', 'delta.test@example.com', 250000, 60, 'true'],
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
    ['CUST-TEST-001 Prices 2026', 'CUST-TEST-001', 'PROD-JUICE', 2026, 'EGP', 905, 905, 905, 905, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000],
  ]
);

// 4. Customer Monthly Discounts
generateTemplate(
  'customer-monthly-discounts_template.xlsx',
  'customer-monthly-discounts',
  ['Customer Code', 'Fiscal Year', 'Period Month', 'Discount Pct'],
  [
    ['CUST-TEST-001', 2026, 5, 5],
    ['CUST-TEST-001', 2026, 6, 10],
  ]
);

// 5. Sector Monthly Discounts
generateTemplate(
  'sector-monthly-discounts_template.xlsx',
  'sector-monthly-discounts',
  ['Sector Code', 'Fiscal Year', 'Period Month', 'Discount Pct'],
  [
    ['SECT-RETAIL-01', 2026, 5, 2],
    ['SECT-RETAIL-01', 2026, 6, 4],
    ['SECT-WHOLE-02', 2026, 5, 8],
    ['SECT-WHOLE-02', 2026, 6, 10],
  ]
);
