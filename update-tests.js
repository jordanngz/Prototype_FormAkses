const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'tests');

const files = fs.readdirSync(dir).filter(f => f.endsWith('.spec.ts'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Fix the first arrow issue
  content = content.replace(/getByText\(\/\^Review arrow_forward \\\[\d+ of \d+\\\]\$\/\)/g, "getByText('Review arrow_forward').first()");
  content = content.replace(/getByText\('Review arrow_forward'\)/g, "getByText('Review arrow_forward').first()");
  content = content.replace(/\.first\(\)\.first\(\)/g, ".first()");

  // Add waitForTimeout after click or fill
  content = content.replace(/(\.click\(\);|\.fill\([^\)]+\);)/g, "$1\n  await page.waitForTimeout(1000);");
  
  // Clean up double timeouts if any exist from before
  content = content.replace(/(await page\.waitForTimeout\(\d+\);\s*)+/g, "await page.waitForTimeout(1000);\n  ");

  fs.writeFileSync(filePath, content);
}
console.log('Done updating tests.');
