import { expect, test } from '@playwright/test';
import { enterBrowserMode } from './browser-mode';

async function enter(page: import('@playwright/test').Page) {
  await page.goto('./'); await page.getByRole('button',{name:'Enter phone',exact:true}).click();
  await enterBrowserMode(page);
}
async function openApp(page: import('@playwright/test').Page,name:string) {
  await page.getByRole('button',{name:'Go home',exact:true}).click();
  await page.getByRole('button',{name:'Search',exact:true}).click();
  await page.getByRole('textbox',{name:'Search phone',exact:true}).fill(name);
  await page.locator('.search-results').getByRole('button',{name,exact:true}).click();
}
test('home hierarchy, independent lock keypad, wrong PIN and preserved route',async({page})=>{
  await enter(page);
  await expect(page.locator('.home-owner')).toHaveCount(0);
  await expect(page.locator('.home-screen .app-grid .app-item')).toHaveCount(8);
  const gridLabels=await page.locator('.home-screen .app-grid .app-item').evaluateAll(els=>els.map(e=>e.getAttribute('aria-label')));
  const dockLabels=await page.locator('.dock .dock-item').evaluateAll(els=>els.map(e=>e.getAttribute('aria-label')));
  expect(gridLabels.filter(label=>dockLabels.includes(label))).toEqual([]);
  await openApp(page,'Messages');await page.locator('.conversation-row').first().click();
  const route=await page.locator('.app-messages .thread').textContent();
  await page.getByRole('button',{name:'Lock device',exact:true}).click();
  await expect(page.locator('.lock-clock')).toBeVisible();await expect(page.locator('.passcode')).toHaveCount(0);
  await page.getByRole('button',{name:'Show passcode',exact:true}).click();
  await expect(page.locator('.lock-clock')).toHaveCount(0);
  await expect(page.getByText('0426',{exact:false})).toHaveCount(0);
  for(const digit of '9999')await page.getByRole('button',{name:`Digit ${digit}`,exact:true}).click();
  await page.getByRole('button',{name:'Unlock',exact:true}).click();await expect(page.getByRole('alert')).toHaveText('Incorrect passcode');
  for(const digit of '0426')await page.getByRole('button',{name:`Digit ${digit}`,exact:true}).click();
  await page.getByRole('button',{name:'Unlock',exact:true}).click();
  await expect(page.locator('.app-messages .thread')).toHaveText(route);
});
test('localized settings, Arabic direction, separate Help reset and accessible cancellation',async({page})=>{
  await enter(page);await page.getByRole('button',{name:'Settings',exact:true}).click();
  await expect(page.locator('.app-settings').getByRole('button',{name:'Reset demo phone',exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Language & Region English',exact:false}).click();
  await page.getByRole('button',{name:'العربية',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  await page.getByRole('button',{name:'‹ الإعدادات',exact:true}).click();
  await expect(page.getByRole('button',{name:'المظهر فاتح',exact:false})).toBeVisible();
  await page.getByRole('button',{name:'الشاشة الرئيسية',exact:true}).click();
  await page.getByRole('button',{name:'المساعدة والتحكم',exact:true}).click();
  await page.getByRole('button',{name:'إعادة ضبط الهاتف',exact:true}).click();
  await expect(page.getByRole('heading',{name:'نبدأ الهاتف من جديد؟',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'إلغاء',exact:true}).click();
  await page.keyboard.press('Escape');await expect(page.locator('.help-overlay')).toHaveCount(0);
});
test('switcher previews preserve selected chat and photo without extra media players',async({page})=>{
  await enter(page);await openApp(page,'Messages');await page.locator('.conversation-row').first().click();
  const selectedText=await page.locator('.app-messages .bubble').last().innerText();
  await openApp(page,'Photos');await page.locator('.photo-grid button').first().click();
  await page.getByRole('button',{name:'Open app switcher',exact:true}).click();
  await expect(page.locator('.switcher-preview .preview-thread')).toBeVisible();
  await expect(page.locator('.switcher-preview .preview-full-photo')).toBeVisible();
  await expect(page.locator('.switcher-preview .preview-bubble').last()).toContainText(selectedText.split('\n')[0]);
  await expect(page.locator('.switcher-preview audio,.switcher-preview video,.switcher-preview input')).toHaveCount(0);
  await page.getByRole('button',{name:'Open Messages',exact:true}).click();await expect(page.locator('.app-messages .thread')).toBeVisible();
});
