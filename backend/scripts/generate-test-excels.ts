import * as XLSX from 'xlsx';

async function main() {
  const allowedDir = '/Users/abdelrhmannounir/.gemini/antigravity-ide/brain/d9ae8d17-65ca-492e-a0e8-88ec0a00a55f/browser';

  // 1. Discount File
  const discountWb = XLSX.utils.book_new();
  const discountWs = XLSX.utils.aoa_to_sheet([
    ['Customer Code', 'Fiscal Year', 'Period Month', 'Discount Pct'],
    ['CUST-UPLOAD-TEST-001', 2026, 5, 5]
  ]);
  XLSX.utils.book_append_sheet(discountWb, discountWs, 'Customer Monthly Discounts');
  XLSX.writeFile(discountWb, `${allowedDir}/test-discount.xlsx`);

  // 2. Price List File
  const priceListWb = XLSX.utils.book_new();
  const priceListWs = XLSX.utils.aoa_to_sheet([
    ['Name', 'Customer Code', 'Product SKU', 'Fiscal Year', 'Currency Code',
      'January Price', 'February Price', 'March Price', 'April Price',
      'May Price', 'June Price', 'July Price', 'August Price',
      'September Price', 'October Price', 'November Price', 'December Price'],
    ['Excel Price List 2026', 'CUST-UPLOAD-TEST-001', 'PROD-JUICE', 2026, 'USD',
      10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120]
  ]);
  XLSX.utils.book_append_sheet(priceListWb, priceListWs, 'Customer Price Lists');
  XLSX.writeFile(priceListWb, `${allowedDir}/test-price-list.xlsx`);

  console.log('Test Excel files generated in allowed directory successfully!');
}

main().catch(console.error);
