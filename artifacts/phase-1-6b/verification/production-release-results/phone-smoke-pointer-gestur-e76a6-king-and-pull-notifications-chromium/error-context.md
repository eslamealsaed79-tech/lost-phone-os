# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phone-smoke.spec.ts >> pointer gestures page Home, return Home, open multitasking and pull notifications
- Location: e2e\phone-smoke.spec.ts:157:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  locator('.home-screen')
Expected: visible
Received: hidden
Timeout:  7000ms

Call log:
  - Expect "toBeVisible" locator('.home-screen') with timeout 7000ms
  - waiting for locator('.home-screen')
    17 × locator resolved to <section hidden="" class="home-screen">…</section>
       - unexpected value "hidden"

```

```yaml
- main:
  - button "Notifications"
  - button "Control Center"
  - dialog "Open Apps":
    - heading "Open Apps" [level=2]
    - button "Close"
    - text: Messages
    - button "Dismiss Messages"
    - button "Open Messages": Sara Hassan هكلمك بعد ما اخلص Omar Khaled داخل سكشن، مش هعرف أرد قبل الضهر Mariam Adel بصي على الجراف الأخير وقوليلي واضح ولا لأ Youssef Nabil أول ما أخلص هجيبهولك، شكرا بجد Salma Fathy متفقة، هثبت الأزرق Mama حاضر والله، عملت توست
```

# Test source

```ts
  71  |   await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  72  |   await expect(page.locator('.pass-error')).toBeVisible();
  73  |   for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  74  |   await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  75  |   await expect(page.locator('.lock-screen')).toHaveCount(0);
  76  |   await expect(page.locator('.thread')).toBeVisible();
  77  | });
  78  | 
  79  | test('Control Center settings have observable effects and persist after reload', async ({ page }) => {
  80  |   test.setTimeout(45_000); // Production reload plus multiple settings under the concurrent Windows QA session.
  81  |   await enter(page);
  82  |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  83  |   const panel = page.locator('.control-overlay');
  84  |   await panel.getByRole('button', { name: /Wi.Fi/i }).click();
  85  |   await panel.getByRole('button', { name: /dark mode/i }).click();
  86  |   await panel.getByRole('slider', { name: 'Brightness', exact: true }).fill('0.65');
  87  |   await page.reload();
  88  |   await expect(page.locator('.device')).toHaveAttribute('data-theme', 'dark');
  89  |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  90  |   await expect(panel.getByRole('slider', { name: 'Brightness', exact: true })).toHaveValue('0.65');
  91  |   await expect(panel.getByRole('button', { name: /Wi.Fi/i })).toHaveAttribute('aria-pressed', 'false');
  92  | });
  93  | 
  94  | test('notification deep links to a conversation and dismissal survives reload', async ({ page }) => {
  95  |   await enter(page);
  96  |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  97  |   await expect(page.locator('.notification-card').first()).toBeVisible();
  98  |   await page.locator('.notification-card').filter({ hasText: 'Sara Hassan' }).first().click();
  99  |   await expect(page.locator('.thread')).toBeVisible();
  100 |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  101 |   await page.getByRole('button', { name: 'Clear all', exact: true }).click();
  102 |   await page.getByRole('button', { name: 'Clear', exact: true }).click();
  103 |   await page.reload();
  104 |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  105 |   await expect(page.locator('.notification-card')).toHaveCount(0);
  106 | });
  107 | 
  108 | test('Do Not Disturb suppresses banners while retaining fictional message notifications', async ({ page }) => {
  109 |   await enter(page);
  110 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  111 |   await page.getByRole('button', { name: 'Do Not Disturb', exact: true }).click();
  112 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  113 |   await openApp(page, 'Messages');
  114 |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).first().click();
  115 |   await page.locator('.compose textarea').fill('صباح الخير'); await page.locator('.compose textarea').press('Enter');
  116 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  117 |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  118 |   await expect(page.locator('.notification-card').filter({ hasText: 'صباح الفل يا ميرو' })).toBeVisible({ timeout: 16000 });
  119 |   await expect(page.locator('.notification-banner')).toHaveCount(0);
  120 | });
  121 | 
  122 | test('fictional call controls preserve contact and speaker state', async ({ page }) => {
  123 |   await enter(page, true);
  124 |   const incoming = page.getByRole('button', { name: 'Incoming call', exact: true });
  125 |   if (await incoming.isVisible()) {
  126 |     test.info().annotations.push({ type: 'environment', description: 'Development-only incoming fixture: decline and answer. Public build excludes these controls.' });
  127 |     await incoming.click();
  128 |     const ringing = page.getByRole('dialog', { name: 'Incoming call', exact: true });
  129 |     await expect(ringing).toContainText('Ringing');
  130 |     await ringing.getByRole('button', { name: 'Decline', exact: true }).click();
  131 |     await expect(ringing).toHaveCount(0);
  132 |     await incoming.click();
  133 |     await ringing.getByRole('button', { name: 'Answer', exact: true }).click();
  134 |   } else {
  135 |     test.info().annotations.push({ type: 'environment', description: 'Optimized normal-player provider call. Incoming answer/cancellation also covered in maps-phone.test.tsx and targeted dev browser evidence.' });
  136 |     await openApp(page, 'Phone');
  137 |     await page.getByRole('button', { name: 'Contacts', exact: true }).click();
  138 |     await page.locator('.phone-contact-row').filter({ hasText: 'Sara Hassan' }).click();
  139 |     await page.getByRole('button', { name: 'Call', exact: true }).click();
  140 |     await expect(page.getByRole('dialog', { name: 'Call', exact: true })).toContainText('Calling');
  141 |   }
  142 |   const call = page.locator('.qamar-call');
  143 |   await expect(call).toContainText('Connected', { timeout: 12_000 });
  144 |   await expect(call.getByRole('status', { name: 'Call duration', exact: true })).toHaveText(/\d+:\d\d/);
  145 |   await expect(call).toContainText('Recording unavailable');
  146 |   // Only characters with an authored call script offer a transcript.
  147 |   if (await call.getByRole('button', { name: 'Transcript', exact: true }).count()) {
  148 |     await call.getByRole('button', { name: 'Transcript', exact: true }).click();
  149 |     await expect(call.locator('.call-transcript')).toBeVisible();
  150 |   }
  151 |   await call.getByRole('button', { name: 'Speaker', exact: true }).click();
  152 |   await expect(call.getByRole('button', { name: 'Speaker', exact: true })).toHaveAttribute('aria-pressed', 'true');
  153 |   await call.getByRole('button', { name: 'End call', exact: true }).click();
  154 |   await expect(call).toHaveCount(0);
  155 | });
  156 | 
  157 | test('pointer gestures page Home, return Home, open multitasking and pull notifications', async ({ page }) => {
  158 |   await enter(page);
  159 |   const screen = (await page.locator('.screen').boundingBox())!;
  160 |   const swipe = async (x1: number, y1: number, x2: number, y2: number, hold = false) => {
  161 |     await page.mouse.move(screen.x + x1, screen.y + y1);
  162 |     await page.mouse.down();
  163 |     await page.mouse.move(screen.x + x2, screen.y + y2, { steps: hold ? 4 : 1 });
  164 |     if (hold) await page.waitForTimeout(450); // Deliberate physical swipe-and-hold duration.
  165 |     await page.mouse.up();
  166 |   };
  167 |   await swipe(screen.width * .8, 420, screen.width * .2, 420);
  168 |   await expect(page.getByRole('button', { name: 'Home page 2', exact: true })).toHaveAttribute('aria-current', 'page');
  169 |   await openApp(page, 'Messages');
  170 |   await swipe(screen.width / 2, screen.height - 12, screen.width / 2, screen.height - 210);
> 171 |   await expect(page.locator('.home-screen')).toBeVisible();
      |                                              ^ Error: expect(locator).toBeVisible() failed
  172 |   await openApp(page, 'Messages');
  173 |   await swipe(screen.width / 2, screen.height - 12, screen.width / 2, screen.height - 210, true);
  174 |   await expect(page.locator('.switcher-overlay')).toBeVisible();
  175 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  176 |   await swipe(45, 20, 45, screen.height * .45);
  177 |   await expect(page.locator('.notifications-overlay')).toBeVisible();
  178 | });
  179 | 
  180 | test('calculator handles subtraction, repeated multiplication, decimals and invalid division', async ({ page }) => {
  181 |   await enter(page);
  182 |   await openApp(page, 'Calculator');
  183 |   const keys = page.locator('.calc-keys');
  184 |   for (const key of ['8', '−', '3', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  185 |   await expect(page.locator('.calc-display b')).toHaveText('5');
  186 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  187 |   for (const key of ['2', '×', '3', '×', '4', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  188 |   await expect(page.locator('.calc-display b')).toHaveText('24');
  189 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  190 |   for (const key of ['0', '.', '1', '+', '0', '.', '2', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  191 |   await expect(page.locator('.calc-display b')).toHaveText('0.3');
  192 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  193 |   for (const key of ['8', '÷', '0', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  194 |   await expect(page.locator('.calc-display b')).toHaveText('Error');
  195 | });
  196 | 
  197 | test('edits a note and preserves its text after reload', async ({ page }) => {
  198 |   await enter(page);
  199 |   await openApp(page, 'Notes');
  200 |   await page.locator('.note-card').first().click();
  201 |   await page.locator('.note-editor textarea').fill('قائمة الأسبوع\nCoffee beans\nلبن وعيش بلدي');
  202 |   await page.reload();
  203 |   await expect(page.locator('.note-editor textarea')).toHaveValue('قائمة الأسبوع\nCoffee beans\nلبن وعيش بلدي');
  204 | });
  205 | 
  206 | test('reset requires confirmation and restores the initial device', async ({ page }) => {
  207 |   await enter(page); await openApp(page, 'Settings');
  208 |   await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  209 |   await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  210 |   await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  211 |   await expect(page.locator('.game-confirm')).toHaveCount(0);
  212 |   await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  213 |   await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  214 |   await expect(page.locator('.home-screen')).toBeVisible();
  215 |   await page.reload(); await expect(page.locator('.home-screen')).toBeVisible();
  216 | });
  217 | 
  218 | test('language changes preserve natural Arabic and mixed content directions', async ({ page }) => {
  219 |   await enter(page); await openApp(page, 'Settings');
  220 |   await page.getByRole('button', { name: /Language.*Region/i }).click();
  221 |   await page.getByRole('button', { name: 'العربية', exact: true }).click();
  222 |   await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  223 |   await page.getByRole('button', { name: 'الشاشة الرئيسية', exact: true }).click();
  224 |   await page.getByRole('button', { name: 'بحث', exact: true }).click();
  225 |   await page.getByRole('textbox', { name: 'بحث في الهاتف', exact: true }).fill('الرسائل');
  226 |   await page.locator('.search-results').getByRole('button', { name: 'الرسائل', exact: true }).click();
  227 |   await page.locator('.conversation-row').first().click();
  228 |   await expect(page.locator('.bubble').first()).toHaveAttribute('dir', 'auto');
  229 |   await expect(page.locator('.bubble').first()).toContainText(/[\u0600-\u06ff]/u);
  230 | });
  231 | 
  232 | test('photo viewer zoom, metadata, favorites, deletion and restore persist', async ({ page }) => {
  233 |   await enter(page);
  234 |   await openApp(page, 'Photos');
  235 |   await expect(page.locator('.photo-grid button').first()).toBeVisible();
  236 |   // Capture additions extend the enhanced library without changing this deletion/restore contract.
  237 |   const initialCount = await page.locator('.photo-grid button').count();
  238 |   expect(initialCount).toBeGreaterThanOrEqual(33);
  239 |   await page.locator('.photo-grid button').first().click();
  240 |   await expect(page.locator('.photo-viewer img')).toBeVisible();
  241 |   await page.getByRole('button', { name: 'Zoom photo', exact: true }).click();
  242 |   await expect(page.locator('.photo-pan img')).toHaveAttribute('style', /scale\(2\)/);
  243 |   await page.getByRole('button', { name: 'Photo information', exact: true }).click();
  244 |   await expect(page.locator('.photo-info')).toBeVisible();
  245 |   await page.getByRole('button', { name: 'Favorite photo', exact: true }).click();
  246 |   const favorite = await page.getByRole('button', { name: 'Favorite photo', exact: true }).getAttribute('aria-pressed');
  247 |   await page.reload();
  248 |   await expect(page.getByRole('button', { name: 'Favorite photo', exact: true })).toHaveAttribute('aria-pressed', favorite!);
  249 |   await page.getByRole('button', { name: 'Delete photo', exact: true }).click();
  250 |   await expect(page.locator('.photo-grid button')).toHaveCount(initialCount - 1);
  251 |   await page.getByRole('button', { name: 'Albums', exact: true }).click();
  252 |   await page.getByRole('button', { name: /Recently deleted/ }).click();
  253 |   await page.locator('.photo-grid button').first().click();
  254 |   await page.getByRole('button', { name: 'Restore photo', exact: true }).click();
  255 |   await expect(page.locator('.photo-grid button')).toHaveCount(0);
  256 | });
  257 | 
  258 | test('locked files reject a wrong passcode and recheck session access after reload', async ({ page }) => {
  259 |   await enter(page);
  260 |   await openApp(page, 'Files');
  261 |   await page.locator('.file-row').filter({ hasText: 'On My Phone' }).click();
  262 |   await page.locator('.file-row').filter({ hasText: 'Locked' }).first().click();
  263 |   await page.getByLabel('File passcode', { exact: true }).fill('0000');
  264 |   await page.getByRole('button', { name: 'Unlock file', exact: true }).click();
  265 |   await expect(page.getByRole('alert')).toContainText('Incorrect passcode');
  266 |   await page.getByLabel('File passcode', { exact: true }).fill('0426');
  267 |   await page.getByRole('button', { name: 'Unlock file', exact: true }).click();
  268 |   await expect(page.locator('.unlock-form')).toHaveCount(0);
  269 |   await page.reload();
  270 |   await expect(page.locator('.unlock-form')).toBeVisible();
  271 |   await page.getByLabel('File passcode', { exact: true }).fill('0426');
```