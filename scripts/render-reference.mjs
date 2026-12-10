import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1450, height: 1000 } });
  await page.goto(pathToFileURL(process.argv[2]).href);
  await page.screenshot({ path: process.argv[3], fullPage: true });
} finally { await browser.close(); }
