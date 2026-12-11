# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-interactions.spec.ts >> R-001 Messages movement beyond slop and window blur cancel a held press
- Location: e2e\realism-interactions.spec.ts:71:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.app-messages .message-list .context-actions')
Expected: 0
Received: 1
Timeout:  7000ms

Call log:
  - Expect "toHaveCount" locator('.app-messages .message-list .context-actions') with timeout 7000ms
  - waiting for locator('.app-messages .message-list .context-actions')
    18 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e16]: 76%
  - generic [ref=e20]:
    - button "Messages" [ref=e21] [cursor=pointer]
    - button "SH Sara Hassan Contact information" [ref=e24] [cursor=pointer]:
      - generic [ref=e25]: SH
      - generic [ref=e26]: Sara Hassan
      - generic [ref=e27]: Contact information
    - textbox "Search this conversation" [ref=e33]
    - generic [ref=e34]:
      - generic [ref=e35]:
        - generic [ref=e36]: 14/04/2025
        - generic [ref=e37]:
          - generic [ref=e38]:
            - generic [ref=e39]: يا بنتي فين الشاحن اللي كان معاكي
            - time [ref=e40]: 18:22
          - button "Message actions" [ref=e41] [cursor=pointer]: ···
      - generic [ref=e43]:
        - generic [ref=e44]:
          - generic [ref=e45]: بتاع اللابتوب مش الموبايل 😂
          - time [ref=e46]: 18:23
        - button "Message actions" [ref=e47] [cursor=pointer]: ···
      - generic [ref=e49]:
        - generic [ref=e50]:
          - generic [ref=e51]: في الشنطة الزرقا، هجيبه بكرة
          - time [ref=e52]:
            - text: 18:40
            - generic [ref=e53]: ✓✓
        - button "Message actions" [ref=e54] [cursor=pointer]: ···
      - generic [ref=e55]:
        - generic [ref=e56]: 15/04/2025
        - generic [ref=e57]:
          - generic [ref=e58]:
            - generic [ref=e59]: أنا عند الكافيه خلاص، خدي وقتك
            - time [ref=e60]: 16:41
          - button "Message actions" [ref=e61] [cursor=pointer]: ···
      - generic [ref=e63]:
        - generic [ref=e64]:
          - generic [ref=e65]: نازلة من المحطة، عشر دقايق
          - time [ref=e66]:
            - text: 16:48
            - generic [ref=e67]: ✓✓
        - button "Message actions" [ref=e68] [cursor=pointer]: ···
      - generic [ref=e70]:
        - generic [ref=e71]:
          - generic [ref=e72]: طلبتلك آيس لاتيه، نفس بتاع كل مرة
          - time [ref=e73]: 17:05
        - button "Message actions" [ref=e74] [cursor=pointer]: ···
      - generic [ref=e76]:
        - generic [ref=e77]:
          - generic [ref=e78]: وصلت البيت؟
          - time [ref=e79]:
            - text: 18:37
            - generic [ref=e80]: ✓✓
        - button "Message actions" [ref=e81] [cursor=pointer]: ···
      - generic [ref=e83]:
        - generic [ref=e84]:
          - generic [ref=e85]: لسه في الطريق 😭 الزحمة فظيعة
          - time [ref=e86]: 19:12
        - button "Message actions" [ref=e87] [cursor=pointer]: ···
      - generic [ref=e89]:
        - generic [ref=e90]:
          - generic [ref=e91]: انتي صاحية
          - time [ref=e92]: 22:43
        - button "Message actions" [ref=e93] [cursor=pointer]: ···
      - generic [ref=e95]:
        - generic [ref=e96]:
          - text: مايااا
          - time [ref=e97]: 22:44
        - button "Message actions" [ref=e98] [cursor=pointer]: ···
      - generic [ref=e100]:
        - generic [ref=e101]:
          - generic [ref=e102]: ايه ياعم 😂
          - time [ref=e103]:
            - text: 22:47
            - generic [ref=e104]: ✓✓
          - text: 😂
        - button "Message actions" [ref=e105] [cursor=pointer]: ···
      - generic [ref=e107]:
        - generic [ref=e108]:
          - generic [ref=e109]: هتنزلي بكرة؟
          - time [ref=e110]: 22:48
        - button "Message actions" [ref=e111] [cursor=pointer]: ···
      - generic [ref=e113]:
        - generic [ref=e114]:
          - generic [ref=e115]: غالبا اه بس عندي تسليم
          - time [ref=e116]:
            - text: 23:02
            - generic [ref=e117]: ✓✓
        - button "Message actions" [ref=e118] [cursor=pointer]: ···
      - generic [ref=e120]:
        - generic [ref=e121]:
          - generic [ref=e122]: طب السبت تلاتة ونص زي ما اتفقنا
          - time [ref=e123]: 23:03
        - button "Message actions" [ref=e124] [cursor=pointer]: ···
      - generic [ref=e125]:
        - generic [ref=e126]: 16/04/2025
        - generic [ref=e127]:
          - generic [ref=e128]:
            - generic [ref=e129]: صباح الخير يا نومة
            - time [ref=e130]: 09:14
          - button "Message actions" [ref=e131] [cursor=pointer]: ···
      - generic [ref=e133]:
        - generic [ref=e134]:
          - generic [ref=e135]: بصي الإيصال ده، نسينا نطلب حاجة لمريم 😂
          - button [ref=e137] [cursor=pointer]:
            - img "Cafe receipt · 15 April" [ref=e138]
          - time [ref=e139]: 09:42
        - button "Message actions" [ref=e140] [cursor=pointer]: ···
      - generic [ref=e141]:
        - generic [ref=e142]:
          - generic [ref=e143]:
            - generic [ref=e144]: هكلمك بعد ما اخلص
            - time [ref=e145]: 09:43
          - button "Message actions" [ref=e146] [cursor=pointer]: ···
        - generic [ref=e147]:
          - button "Reply" [ref=e148] [cursor=pointer]
          - button "React ♥" [ref=e149] [cursor=pointer]
          - button "Copy" [ref=e150] [cursor=pointer]
          - button "Forward" [ref=e151] [cursor=pointer]
          - button "Delete locally" [ref=e152] [cursor=pointer]
          - button "Close" [ref=e153] [cursor=pointer]
    - generic [ref=e154]:
      - button "Attach" [ref=e155] [cursor=pointer]
      - textbox "Message text" [ref=e157]:
        - /placeholder: Message
      - button "Send message" [disabled] [ref=e158]
  - navigation "Phone navigation" [ref=e162]:
    - button "Go home" [ref=e163] [cursor=pointer]
    - button "Open app switcher" [ref=e164] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e165] [cursor=pointer]
    - button "Help and game controls" [ref=e166] [cursor=pointer]
```

# Test source

```ts
  1   | import { expect, test, type Locator, type Page } from '@playwright/test';
  2   | 
  3   | // Run against the optimized preview, with PLAYWRIGHT_BASE_URL pointing at its
  4   | // /lost-phone-os/ base. No developer bridge, save injection, or mocked playback.
  5   | // Synthetic events below are limited to cancellation/multiple-pointer contracts
  6   | // and the deterministic edge-Back stream; ordinary actions use real UI controls.
  7   | test.setTimeout(60_000);
  8   | const errors = new WeakMap<Page, string[]>();
  9   | const holdDeadline = 720; // Beyond the actual 600 ms long-press deadline.
  10  | 
  11  | test.beforeEach(({ page }) => {
  12  |   const observed: string[] = [];
  13  |   errors.set(page, observed);
  14  |   page.on('pageerror', error => observed.push(error.message));
  15  | });
  16  | test.afterEach(({ page }) => {
  17  |   expect.soft(errors.get(page) ?? [], 'No uncaught browser errors').toEqual([]);
  18  | });
  19  | 
  20  | async function enter(page: Page) {
  21  |   await page.goto('./');
  22  |   await expect(page.locator('script[src*="/@vite/client"]')).toHaveCount(0);
  23  |   await expect(page.locator('script[type="module"][src]').first()).toHaveAttribute('src', /\/assets\/[^/]+-[\w-]+\.js$/);
  24  |   expect(await page.evaluate(() => '__qamar' in window), 'Production has no developer bridge').toBe(false);
  25  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  26  |   await expect(page.locator('.home-screen')).toBeVisible();
  27  | }
  28  | 
  29  | async function openApp(page: Page, name: string) {
  30  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  31  |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  32  |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  33  |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  34  | }
  35  | 
  36  | async function conversation(page: Page) {
  37  |   await openApp(page, 'Messages');
  38  |   await page.locator('.app-messages .conversation-row').filter({ hasText: 'Sara Hassan' }).first().click();
  39  |   const bubble = page.locator('.app-messages .message-list .bubble').last();
  40  |   await bubble.scrollIntoViewIfNeeded();
  41  |   await expect(bubble).toBeVisible();
  42  |   return bubble;
  43  | }
  44  | 
  45  | const messageActions = (page: Page) => page.locator('.app-messages .message-list .context-actions');
  46  | async function center(locator: Locator) {
  47  |   const box = await locator.boundingBox();
  48  |   expect(box).not.toBeNull();
  49  |   return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
  50  | }
  51  | async function syntheticPointer(bubble: Locator, type: string, isPrimary = true) {
  52  |   await bubble.dispatchEvent(type, {
  53  |     pointerId: 71, pointerType: 'touch', isPrimary,
  54  |     button: 0, buttons: type === 'pointerdown' ? 1 : 0,
  55  |     bubbles: true, cancelable: true,
  56  |   });
  57  | }
  58  | 
  59  | for (const cancellation of ['pointercancel', 'lostpointercapture'] as const) {
  60  |   test(`R-001 Messages ${cancellation} prevents a delayed context menu`, async ({ page }) => {
  61  |     await enter(page);
  62  |     const bubble = await conversation(page);
  63  |     await syntheticPointer(bubble, 'pointerdown');
  64  |     await syntheticPointer(bubble, cancellation);
  65  |     await page.waitForTimeout(holdDeadline);
  66  |     await expect(messageActions(page)).toHaveCount(0);
  67  |     await expect(page.locator('.app-messages .thread')).toBeVisible();
  68  |   });
  69  | }
  70  | 
  71  | test('R-001 Messages movement beyond slop and window blur cancel a held press', async ({ page }) => {
  72  |   await enter(page);
  73  |   const bubble = await conversation(page);
  74  |   const point = await center(bubble);
  75  |   await page.mouse.move(point.x, point.y);
  76  |   await page.mouse.down();
  77  |   try {
  78  |     await page.mouse.move(point.x + 16, point.y, { steps: 2 });
  79  |     await page.waitForTimeout(holdDeadline);
> 80  |     await expect(messageActions(page)).toHaveCount(0);
      |                                        ^ Error: expect(locator).toHaveCount(expected) failed
  81  |   } finally { await page.mouse.up(); }
  82  | 
  83  |   await page.mouse.move(point.x, point.y);
  84  |   await page.mouse.down();
  85  |   try {
  86  |     // Browser/window ownership loss is deterministic across headless engines.
  87  |     await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  88  |     await page.waitForTimeout(holdDeadline);
  89  |     await expect(messageActions(page)).toHaveCount(0);
  90  |   } finally { await page.mouse.up(); }
  91  | });
  92  | 
  93  | test('R-001 Messages suspension prevents a late menu when the thread is reopened', async ({ page }) => {
  94  |   await enter(page);
  95  |   const bubble = await conversation(page);
  96  |   const point = await center(bubble);
  97  |   await page.mouse.move(point.x, point.y);
  98  |   await page.mouse.down();
  99  |   try {
  100 |     // Home is a real keyboard action while the pointer is still held.
  101 |     await page.keyboard.press('Home');
  102 |     await expect(page.locator('.home-screen')).toBeVisible();
  103 |     await page.waitForTimeout(holdDeadline);
  104 |     await expect(messageActions(page)).toHaveCount(0);
  105 |   } finally { await page.mouse.up(); }
  106 |   await openApp(page, 'Messages');
  107 |   await expect(page.locator('.app-messages .thread')).toBeVisible();
  108 |   await expect(messageActions(page)).toHaveCount(0);
  109 | });
  110 | 
  111 | test('R-001 Messages primary long press tolerates 2px jitter and ignores a secondary pointer', async ({ page }) => {
  112 |   await enter(page);
  113 |   const bubble = await conversation(page);
  114 |   const point = await center(bubble);
  115 |   await page.mouse.move(point.x, point.y);
  116 |   await page.mouse.down();
  117 |   try {
  118 |     await page.mouse.move(point.x + 2, point.y, { steps: 1 });
  119 |     await page.waitForTimeout(holdDeadline);
  120 |     await expect(messageActions(page)).toHaveCount(1);
  121 |     await expect(messageActions(page).getByRole('button', { name: 'Reply', exact: true })).toBeVisible();
  122 |   } finally { await page.mouse.up(); }
  123 |   await messageActions(page).getByRole('button', { name: 'Close', exact: true }).click();
  124 |   await syntheticPointer(bubble, 'pointerdown', false);
  125 |   await page.waitForTimeout(holdDeadline);
  126 |   await expect(messageActions(page)).toHaveCount(0);
  127 |   await syntheticPointer(bubble, 'pointerup', false);
  128 | });
  129 | 
  130 | async function edgeBack(page: Page) {
  131 |   await page.locator('.screen').evaluate(async screen => {
  132 |     const rect = screen.getBoundingClientRect();
  133 |     const epoch = performance.now();
  134 |     let sample = 0;
  135 |     const emit = (type: string, x: number) => {
  136 |       const event = new PointerEvent(type, {
  137 |         bubbles: true, cancelable: true, pointerId: 83, pointerType: 'touch',
  138 |         isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1,
  139 |         clientX: rect.left + x, clientY: rect.top + rect.height * .45,
  140 |       });
  141 |       Object.defineProperty(event, 'timeStamp', { value: epoch + sample++ * 16 });
  142 |       screen.dispatchEvent(event);
  143 |     };
  144 |     emit('pointerdown', 3);
  145 |     for (const x of [45, 110, rect.width * .65]) {
  146 |       await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  147 |       emit('pointermove', x);
  148 |     }
  149 |     emit('pointerup', rect.width * .65);
  150 |   });
  151 | }
  152 | 
  153 | test('R-002 Clock keyboard and edge Back dismiss the unsaved alarm editor without leaving Clock', async ({ page }) => {
  154 |   await enter(page);
  155 |   await openApp(page, 'Clock');
  156 |   const clock = page.locator('.app-clock');
  157 |   await clock.getByRole('button', { name: 'Alarms', exact: true }).click();
  158 |   const count = await clock.locator('.alarm-entry').count();
  159 |   for (const mode of ['keyboard', 'edge'] as const) {
  160 |     await clock.getByRole('button', { name: 'Add alarm', exact: true }).click();
  161 |     await clock.getByRole('textbox', { name: 'Alarm label', exact: true }).fill(`Unsaved ${mode} alarm`);
  162 |     if (mode === 'keyboard') await page.keyboard.press('Escape');
  163 |     else await edgeBack(page);
  164 |     await expect(clock).toBeVisible();
  165 |     await expect(clock.locator('.alarm-editor')).toHaveCount(0);
  166 |     await expect(page.locator('.home-screen')).toBeHidden();
  167 |     await expect(clock.locator('.alarm-entry')).toHaveCount(count);
  168 |     await expect(clock).not.toContainText(`Unsaved ${mode} alarm`);
  169 |   }
  170 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  171 |   await openApp(page, 'Clock');
  172 |   await expect(clock.locator('.alarm-editor')).toHaveCount(0);
  173 |   await expect(clock.locator('.alarm-entry')).toHaveCount(count);
  174 | });
  175 | 
  176 | test('R-004 Calculator preview shows 5 and protected Notes remain redacted', async ({ page }) => {
  177 |   await enter(page);
  178 |   await openApp(page, 'Notes');
  179 |   await page.locator('.app-notes .note-card').filter({ hasText: 'Private note' }).click();
  180 |   await expect(page.locator('.app-notes .resource-unlock')).toBeVisible();
```