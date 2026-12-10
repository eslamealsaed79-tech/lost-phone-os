import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const browser = await chromium.launch();
const output = new URL('../after/', import.meta.url);
await fs.mkdir(output, { recursive: true });
const measurements = [];
for (const [locale,theme,width,height] of [['en','light',390,844],['ar','dark',390,844],['en','light',320,568]]) {
  if (process.argv.includes('--remaining') && locale==='en' && width===390) continue;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('qamar-intro','1'));
  await page.goto('http://127.0.0.1:4181/lost-phone-os/');
  await page.getByRole('button',{name:'Go home',exact:true}).waitFor();
  const open = async name => {
    await page.getByRole('button',{name:locale==='ar'?'الشاشة الرئيسية':'Go home',exact:true}).click();
    await page.getByRole('button',{name:locale==='ar'?'بحث':'Search',exact:true}).click();
    await page.locator('.search-overlay input').fill(name);
    await page.locator('.search-results').getByRole('button',{name,exact:true}).click();
  };
  if (locale==='ar') {
    await page.getByRole('button',{name:'Search',exact:true}).click();
    await page.locator('.search-overlay input').fill('Settings');
    await page.locator('.search-results').getByRole('button',{name:'Settings',exact:true}).click();
    await page.getByRole('button',{name:'Language & Region',exact:false}).click();
    await page.getByRole('button',{name:'العربية',exact:false}).click();
  }
  if (theme==='dark') {
    await page.getByRole('button',{name:'مركز التحكم',exact:true}).click();
    await page.getByRole('button',{name:'المظهر الداكن',exact:true}).click();
    await page.getByRole('button',{name:'إغلاق',exact:true}).click();
  }
  const capture = async name => {
    await page.locator(['map','place','route'].includes(name)?'.qamar-maps':name==='call'?'.qamar-call':'.qamar-phone').waitFor();
    await page.screenshot({ animations:'disabled', path:new URL(`maps-phone-${name}-${locale}-${theme}-${width}.png`,output).pathname.replace(/^\/([A-Z]:)/,'$1') });
    measurements.push({name,locale,theme,width,height,...await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,screen:document.querySelector('.screen')?.getBoundingClientRect().toJSON()}))});
  };
  await open(locale==='ar'?'الخرائط':'Maps'); await capture('map');
  await page.locator('.district-pin').first().click(); await capture('place');
  await page.locator('.route-choice').first().click(); await capture('route');
  await open(locale==='ar'?'الهاتف':'Phone'); await capture('phone');
  await page.getByRole('button',{name:locale==='ar'?'الأرقام':'Keypad',exact:true}).click(); await capture('keypad');
  await page.getByRole('button',{name:locale==='ar'?'الأسماء':'Contacts',exact:true}).click();
  await page.locator('.phone-contact-row').filter({hasText:locale==='ar'?'سارة حسن':'Sara Hassan'}).click(); await capture('contact');
  await page.getByRole('button',{name:locale==='ar'?'اتصال':'Call',exact:true}).click();
  await page.locator('.qamar-call').getByText(locale==='ar'?'متصلة':'Connected',{exact:true}).waitFor({timeout:12000}); await capture('call');
  await context.close();
}
await fs.writeFile(new URL('maps-phone-capture.json',import.meta.url),JSON.stringify(measurements,null,2));
await browser.close();
