import * as XLSX from 'xlsx';

async function main() {
  const targetDir = '/Users/abdelrhmannounir/.gemini/antigravity-ide/brain/d9ae8d17-65ca-492e-a0e8-88ec0a00a55f/browser';

  // 1. Customer Sectors Template
  const sectorsWb = XLSX.utils.book_new();
  const sectorsWs = XLSX.utils.aoa_to_sheet([
    ['Sector Code', 'Sector Name', 'Description', 'Is Active'],
    ['IMP-SECTOR-001', 'Imported Sector 001', 'Description for testing', 'TRUE']
  ]);
  XLSX.utils.book_append_sheet(sectorsWb, sectorsWs, 'Customer Sectors');
  XLSX.writeFile(sectorsWb, `${targetDir}/customer-sectors.xlsx`);

  // 2. Customers Template
  const customersWb = XLSX.utils.book_new();
  const customersWs = XLSX.utils.aoa_to_sheet([
    ['Customer Code', 'Customer Number', 'Customer Name', 'Customer Type', 'Sector Code', 'Region', 'Phone', 'Email', 'Credit Limit', 'Payment Terms', 'Is Active'],
    ['IMP-CUSTOMER-001', 'NUM-001', 'Imported Customer 001', 'wholesale', 'IMP-SECTOR-001', 'Cairo', '01011112222', 'imp@customer.com', '50000', '30', 'TRUE']
  ]);
  XLSX.utils.book_append_sheet(customersWb, customersWs, 'Customers');
  XLSX.writeFile(customersWb, `${targetDir}/customers.xlsx`);

  // 3. Customer Price Lists Template
  const pricesWb = XLSX.utils.book_new();
  const pricesWs = XLSX.utils.aoa_to_sheet([
    ['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code',
      'January Price', 'February Price', 'March Price', 'April Price',
      'May Price', 'June Price', 'July Price', 'August Price',
      'September Price', 'October Price', 'November Price', 'December Price'],
    ['Imported Price List 2026', 'IMP-CUSTOMER-001', 'PROD-JUICE', 2026, 'USD',
      10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120]
  ]);
  XLSX.utils.book_append_sheet(pricesWb, pricesWs, 'Customer Price Lists');
  XLSX.writeFile(pricesWb, `${targetDir}/customer-price-lists.xlsx`);

  // 4. Customer Monthly Discounts Template
  const custDiscountsWb = XLSX.utils.book_new();
  const custDiscountsWs = XLSX.utils.aoa_to_sheet([
    ['Customer Code', 'Fiscal Year', 'Period Month', 'Discount Pct'],
    ['IMP-CUSTOMER-001', 2026, 5, 5]
  ]);
  XLSX.utils.book_append_sheet(custDiscountsWb, custDiscountsWs, 'Customer Monthly Discounts');
  XLSX.writeFile(custDiscountsWb, `${targetDir}/customer-monthly-discounts.xlsx`);

  // 5. Sector Monthly Discounts Template
  const sectDiscountsWb = XLSX.utils.book_new();
  const sectDiscountsWs = XLSX.utils.aoa_to_sheet([
    ['Sector Code', 'Fiscal Year', 'Period Month', 'Discount Pct'],
    ['IMP-SECTOR-001', 2026, 5, 2]
  ]);
  XLSX.utils.book_append_sheet(sectDiscountsWb, sectDiscountsWs, 'Sector Monthly Discounts');
  XLSX.writeFile(sectDiscountsWb, `${targetDir}/sector-monthly-discounts.xlsx`);

  console.log('5 separate files created successfully in allowed directory!');
}

main().catch(console.error);
