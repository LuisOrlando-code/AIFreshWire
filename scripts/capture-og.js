/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp'); // for optimization

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2, // 2x for sharp text
  });
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto('https://www.aifreshwire.com/', { waitUntil: 'networkidle' });
  
  // Wait an extra 2 seconds for any animations/feeds to settle
  await page.waitForTimeout(2000);
  
  const rawPath = path.join(__dirname, '../public/og/raw-screenshot.png');
  const finalPath1 = path.join(__dirname, '../public/og/ai-fresh-wire-homepage.png');
  const finalPath2 = path.join(__dirname, '../public/og/default.png');

  console.log('Taking screenshot...');
  await page.screenshot({ path: rawPath, type: 'png' });
  
  await browser.close();

  // Resize back to 1200x630, sharpen slightly, optimize PNG
  console.log('Optimizing screenshot...');
  await sharp(rawPath)
    .resize(1200, 630)
    .sharpen()
    .png({ quality: 80, compressionLevel: 9 })
    .toFile(finalPath1);

  fs.copyFileSync(finalPath1, finalPath2);
  
  // Cleanup raw
  fs.unlinkSync(rawPath);

  console.log('Screenshots captured and optimized.');
})();
