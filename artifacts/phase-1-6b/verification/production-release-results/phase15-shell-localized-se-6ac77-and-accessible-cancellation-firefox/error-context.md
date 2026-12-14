# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-shell.spec.ts >> localized settings, Arabic direction, separate Help reset and accessible cancellation
- Location: e2e\phase15-shell.spec.ts:32:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.help-overlay')
Expected: 0
Received: 1
Timeout:  7000ms

Call log:
  - Expect "toHaveCount" locator('.help-overlay') with timeout 7000ms
  - waiting for locator('.help-overlay')
    17 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- main [ref=e4]:
  - generic [ref=e5]:
    - button "الإشعارات" [ref=e6] [cursor=pointer]
    - button "مركز التحكم" [ref=e10] [cursor=pointer]
  - generic [ref=e22]:
    - button [ref=e23] [cursor=pointer]:
      - generic [ref=e24]: أبريل الأربعاء
      - strong [ref=e25]: ١٦
      - generic [ref=e26]: Transit presentation
      - time [ref=e27]: "الموعد الجاي: الخميس ١١:٠٠ ص"
    - generic [ref=e29]:
      - generic [ref=e30]:
        - button [ref=e31] [cursor=pointer]:
          - generic [ref=e38]: الملاحظات
        - button [ref=e39] [cursor=pointer]:
          - generic [ref=e46]: الملفات
        - button [ref=e47] [cursor=pointer]:
          - generic [ref=e48]: "2"
          - generic [ref=e54]: البريد
        - button [ref=e55] [cursor=pointer]:
          - generic [ref=e62]: ميدان
        - button [ref=e63] [cursor=pointer]:
          - generic [ref=e66]:
            - generic [ref=e67]: QAMAR
            - generic [ref=e68]: "16"
          - generic [ref=e69]: التقويم
        - button [ref=e70] [cursor=pointer]:
          - generic [ref=e78]: الخرائط
        - button [ref=e79] [cursor=pointer]:
          - generic [ref=e86]: الإعدادات
        - button [ref=e87] [cursor=pointer]:
          - generic [ref=e94]: جهات الاتصال
      - button [ref=e96] [cursor=pointer]:
        - generic [ref=e113]: أدوات
    - button [ref=e114] [cursor=pointer]: بحث
    - generic [ref=e118]:
      - button [ref=e119] [cursor=pointer]
      - button [ref=e120] [cursor=pointer]
    - generic [ref=e121]:
      - button [ref=e122] [cursor=pointer]
      - button [ref=e127] [cursor=pointer]:
        - generic [ref=e128]: "4"
      - button [ref=e134] [cursor=pointer]
      - button [ref=e141] [cursor=pointer]
  - dialog "المساعدة" [ref=e154]:
    - generic [ref=e155]:
      - generic [ref=e156]:
        - heading "التحكم والمساعدة" [level=2] [ref=e161]
        - button "إغلاق" [ref=e162] [cursor=pointer]
      - paragraph [ref=e166]: قمر هاتف خيالي. الأشخاص والرسائل والمكالمات كلها محاكاة محلية. مش بنستخدم جهات اتصالك أو حساباتك أو الميكروفون أو الكاميرا أو موقعك الحقيقي. متدخلش كلمات سر حقيقية.
      - generic [ref=e167]:
        - button "تنزيل الحفظ (ممكن يكشف المحتوى)" [ref=e168] [cursor=pointer]
        - generic [ref=e173] [cursor=pointer]:
          - text: استيراد حفظ محلي
          - button "اختيار ملف حفظ" [ref=e178]
        - button "تبديل ملء الشاشة" [ref=e179] [cursor=pointer]
        - button "تدوير الواجهة · افتح قفل الاتجاه الأول" [disabled] [ref=e189]
        - button "إعادة ضبط الهاتف" [ref=e193] [cursor=pointer]
        - button "الخروج من الهاتف" [ref=e197] [cursor=pointer]
      - region "تثبيت قمر" [ref=e202]:
        - heading "قمر على شاشتك الرئيسية" [level=3] [ref=e203]
        - paragraph [ref=e204]: اختار تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية من قائمة المتصفح لو متاح. تقدر تكمّل اللعب في المتصفح كمان.
        - paragraph [ref=e205]: نزّل نسخة من الحفظ قبل التثبيت. لو جهازك فتح حفظ منفصل، استورد النسخة من التحكم والمساعدة.
        - paragraph [ref=e206]: للعب بدون إنترنت، سيب قمر مفتوح وإنت متصل لحد ما الأوفلاين والتحديثات يعرض جاهز للاستخدام بدون إنترنت.
      - paragraph [ref=e207]: جهازك بيتحكم في أشرطة النظام ولوحة المفاتيح والاتجاه. في ملء الشاشة، ساعة قمر والبطارية والاتصال بيخصوا الهاتف الخيالي. اسحب لجوه من فوق منطقة حركات النظام، أو استخدم زراير الرئيسية والتطبيقات المفتوحة في قمر.
      - generic [ref=e208]:
        - heading "الحركات ولوحة المفاتيح" [level=3] [ref=e209]
        - paragraph [ref=e210]: "للرئيسية: اسحب لفوق من آخر الشاشة أو اضغط Home. التطبيقات المفتوحة: اسحب لفوق واستنى أو اضغط النقط جنب الشريط. الإشعارات: فوق شمال أو Alt+N. مركز التحكم: فوق يمين أو Alt+C. المساعدة: Alt+H. Escape يقفل آخر شاشة مفتوحة."
        - heading "الوقت والحفظ المحلي" [level=3] [ref=e211]
        - paragraph [ref=e212]: الوقت بيتحرك طول ما الصفحة مفتوحة، حتى في الخلفية. بيقف بعد إغلاقها. المنبهات مش بتشتغل والموقع مقفول. المتصفح ممكن يمسح التخزين؛ نزّل نسخة من التعديلات المهمة.
        - paragraph [ref=e213]: "حالة الحفظ: محفوظ محليًا"
        - generic [ref=e214]:
          - heading "الأوفلاين والتحديثات" [level=3] [ref=e215]
          - status [ref=e216]: جاهز للاستخدام بدون إنترنت · 104/104
          - button "فحص / إعادة التجهيز" [ref=e217] [cursor=pointer]
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | async function enter(page: import('@playwright/test').Page) {
  4  |   await page.goto('./'); await page.getByRole('button',{name:'Enter phone',exact:true}).click();
  5  | }
  6  | async function openApp(page: import('@playwright/test').Page,name:string) {
  7  |   await page.getByRole('button',{name:'Go home',exact:true}).click();
  8  |   await page.getByRole('button',{name:'Search',exact:true}).click();
  9  |   await page.getByRole('textbox',{name:'Search phone',exact:true}).fill(name);
  10 |   await page.locator('.search-results').getByRole('button',{name,exact:true}).click();
  11 | }
  12 | test('home hierarchy, independent lock keypad, wrong PIN and preserved route',async({page})=>{
  13 |   await enter(page);
  14 |   await expect(page.locator('.home-owner')).toHaveCount(0);
  15 |   await expect(page.locator('.home-screen .app-grid .app-item')).toHaveCount(8);
  16 |   const gridLabels=await page.locator('.home-screen .app-grid .app-item').evaluateAll(els=>els.map(e=>e.getAttribute('aria-label')));
  17 |   const dockLabels=await page.locator('.dock .dock-item').evaluateAll(els=>els.map(e=>e.getAttribute('aria-label')));
  18 |   expect(gridLabels.filter(label=>dockLabels.includes(label))).toEqual([]);
  19 |   await openApp(page,'Messages');await page.locator('.conversation-row').first().click();
  20 |   const route=await page.locator('.app-messages .thread').textContent();
  21 |   await page.getByRole('button',{name:'Lock device',exact:true}).click();
  22 |   await expect(page.locator('.lock-clock')).toBeVisible();await expect(page.locator('.passcode')).toHaveCount(0);
  23 |   await page.getByRole('button',{name:'Show passcode',exact:true}).click();
  24 |   await expect(page.locator('.lock-clock')).toHaveCount(0);
  25 |   await expect(page.getByText('0426',{exact:false})).toHaveCount(0);
  26 |   for(const digit of '9999')await page.getByRole('button',{name:`Digit ${digit}`,exact:true}).click();
  27 |   await page.getByRole('button',{name:'Unlock',exact:true}).click();await expect(page.getByRole('alert')).toHaveText('Incorrect passcode');
  28 |   for(const digit of '0426')await page.getByRole('button',{name:`Digit ${digit}`,exact:true}).click();
  29 |   await page.getByRole('button',{name:'Unlock',exact:true}).click();
  30 |   await expect(page.locator('.app-messages .thread')).toHaveText(route);
  31 | });
  32 | test('localized settings, Arabic direction, separate Help reset and accessible cancellation',async({page})=>{
  33 |   await enter(page);await page.getByRole('button',{name:'Settings',exact:true}).click();
  34 |   await expect(page.locator('.app-settings').getByRole('button',{name:'Reset demo phone',exact:true})).toHaveCount(0);
  35 |   await page.getByRole('button',{name:'Language & Region English',exact:false}).click();
  36 |   await page.getByRole('button',{name:'العربية',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  37 |   await page.getByRole('button',{name:'‹ الإعدادات',exact:true}).click();
  38 |   await expect(page.getByRole('button',{name:'المظهر فاتح',exact:false})).toBeVisible();
  39 |   await page.getByRole('button',{name:'الشاشة الرئيسية',exact:true}).click();
  40 |   await page.getByRole('button',{name:'المساعدة والتحكم',exact:true}).click();
  41 |   await page.getByRole('button',{name:'إعادة ضبط الهاتف',exact:true}).click();
  42 |   await expect(page.getByRole('heading',{name:'نبدأ الهاتف من جديد؟',exact:true})).toBeVisible();
  43 |   await page.getByRole('button',{name:'إلغاء',exact:true}).click();
> 44 |   await page.keyboard.press('Escape');await expect(page.locator('.help-overlay')).toHaveCount(0);
     |                                                                                   ^ Error: expect(locator).toHaveCount(expected) failed
  45 | });
  46 | test('switcher previews preserve selected chat and photo without extra media players',async({page})=>{
  47 |   await enter(page);await openApp(page,'Messages');await page.locator('.conversation-row').first().click();
  48 |   const selectedText=await page.locator('.app-messages .bubble').last().innerText();
  49 |   await openApp(page,'Photos');await page.locator('.photo-grid button').first().click();
  50 |   await page.getByRole('button',{name:'Open app switcher',exact:true}).click();
  51 |   await expect(page.locator('.switcher-preview .preview-thread')).toBeVisible();
  52 |   await expect(page.locator('.switcher-preview .preview-full-photo')).toBeVisible();
  53 |   await expect(page.locator('.switcher-preview .preview-bubble').last()).toContainText(selectedText.split('\n')[0]);
  54 |   await expect(page.locator('.switcher-preview audio,.switcher-preview video,.switcher-preview input')).toHaveCount(0);
  55 |   await page.getByRole('button',{name:'Open Messages',exact:true}).click();await expect(page.locator('.app-messages .thread')).toBeVisible();
  56 | });
  57 | 
```