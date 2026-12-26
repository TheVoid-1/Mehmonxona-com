// Makes public/share.jpg (the picture shown when someone shares the link) from
// the page itself, and public/favicon.png from the first letter of the name.
// Needs a browser once:  npm i --no-save playwright && npx playwright install chromium
//   npm run share
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import sharp from 'sharp';
import house from '../src/house.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { port: 5199 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  await page.goto('http://localhost:5199/', { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.day-dates,.bar nav,.bar-nav,header a[href="#book"]{display:none!important}.day-copy{translate:0 -34px}' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await sharp(await page.screenshot()).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile('public/share.jpg');

  await page.setViewportSize({ width: 192, height: 192 });
  await page.evaluate((letter) => {
    const d = document.createElement('div');
    d.textContent = letter;
    d.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:#062330;color:#f2b45a;font-size:176px;line-height:1;font-weight:600;padding-bottom:10px;box-sizing:border-box';
    document.body.append(d);
  }, house.name[0]);
  await page.waitForTimeout(200);
  await sharp(await page.screenshot()).resize(192, 192).png({ palette: true }).toFile('public/favicon.png');
} finally { await browser.close(); await server.close(); }
console.log('public/share.jpg and public/favicon.png are ready');
