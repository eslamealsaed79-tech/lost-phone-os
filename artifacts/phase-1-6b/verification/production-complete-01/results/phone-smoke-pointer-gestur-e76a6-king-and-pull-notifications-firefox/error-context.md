# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phone-smoke.spec.ts >> pointer gestures page Home, return Home, open multitasking and pull notifications
- Location: e2e\phone-smoke.spec.ts:157:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('.screen')
Expected: "0"
Received: ""
Timeout:  7000ms

Call log:
  - Expect "toHaveAttribute" locator('.screen') with timeout 7000ms
  - waiting for locator('.screen')
    17 × locator resolved to <main dir="ltr" data-input-modality="pointer" class="screen wallpaper-active ">…</main>
       - unexpected value "null"

```

```yaml
- main:
  - button "Notifications"
  - button "Control Center"
  - button "Open calendar"
  - button "Notes"
  - button "Files"
  - button "Mail": 2 Mail
  - button "Midan"
  - button "Calendar"
  - button "Maps"
  - button "Settings"
  - button "Contacts"
  - button "Search"
  - button "Home page 1"
  - button "Home page 2"
  - button "Phone"
  - button "Messages": "4"
  - button "Browser"
  - button "Photos"
  - navigation "Phone navigation"
  - button "Lock device"
  - button "Help and game controls"
```

# Test source

```ts
  59  | });
  60  | 
  61  | test('rejects an incorrect fictional passcode and unlocks without losing app state', async ({ page }) => {
  62  |   await enter(page);
  63  |   await openApp(page, 'Messages');
  64  |   await page.locator('.conversation-row').first().click();
  65  |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  66  |   await page.getByRole('button', { name: 'Lock device', exact: true }).click();
  67  |   await expect(page.locator('.lock-screen')).toBeVisible();
  68  |   await expect(page.locator('.device-workspace')).toHaveAttribute('aria-hidden', 'true');
  69  |   await page.getByRole('button', { name: 'Show passcode', exact: true }).click();
  70  |   for (const digit of '1111') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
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
> 159 |   const settle = () => expect(page.locator('.screen')).toHaveAttribute('data-motion-count', '0');
      |                                                        ^ Error: expect(locator).toHaveAttribute(expected) failed
  160 |   const swipe = async (x1: number, y1: number, x2: number, y2: number, hold = false) => {
  161 |     await page.mouse.move(x1, y1);
  162 |     await page.mouse.down();
  163 |     // A quick Home swipe needs real samples: a single mouse move can spend
  164 |     // >420ms in a busy browser and be interpreted as the deliberate held swipe.
  165 |     await page.mouse.move(x2, y2, { steps: 4 });
  166 |     if (hold) await page.waitForTimeout(450); // Deliberate physical swipe-and-hold duration.
  167 |     await page.mouse.up();
  168 |   };
  169 |   await settle();
  170 |   const screen = (await page.locator('.screen').boundingBox())!;
  171 |   await swipe(screen.x + screen.width * .8, screen.y + screen.height * .5, screen.x + screen.width * .2, screen.y + screen.height * .5);
  172 |   await expect(page.getByRole('button', { name: 'Home page 2', exact: true })).toHaveAttribute('aria-current', 'page');
  173 |   const homeSwipe = async (hold = false) => {
  174 |     await settle();
  175 |     const bar = (await page.locator('.home-indicator').boundingBox())!;
  176 |     await swipe(bar.x + bar.width / 2, bar.y + bar.height / 2, bar.x + bar.width / 2, bar.y - 210, hold);
  177 |   };
  178 |   await openApp(page, 'Messages');
  179 |   await homeSwipe();
  180 |   await expect(page.locator('.home-screen')).toBeVisible();
  181 |   await openApp(page, 'Messages');
  182 |   await homeSwipe(true);
  183 |   await expect(page.locator('.switcher-overlay')).toBeVisible();
  184 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  185 |   await settle();
  186 |   const status = (await page.locator('.status-bar').boundingBox())!;
  187 |   const currentScreen = (await page.locator('.screen').boundingBox())!;
  188 |   await swipe(status.x + 45, status.y + status.height / 2, status.x + 45, currentScreen.y + currentScreen.height * .45);
  189 |   await expect(page.locator('.notifications-overlay')).toBeVisible();
  190 | });
  191 | 
  192 | test('calculator handles subtraction, repeated multiplication, decimals and invalid division', async ({ page }) => {
  193 |   await enter(page);
  194 |   await openApp(page, 'Calculator');
  195 |   const keys = page.locator('.calc-keys');
  196 |   for (const key of ['8', '−', '3', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  197 |   await expect(page.locator('.calc-display b')).toHaveText('5');
  198 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  199 |   for (const key of ['2', '×', '3', '×', '4', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  200 |   await expect(page.locator('.calc-display b')).toHaveText('24');
  201 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  202 |   for (const key of ['0', '.', '1', '+', '0', '.', '2', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  203 |   await expect(page.locator('.calc-display b')).toHaveText('0.3');
  204 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  205 |   for (const key of ['8', '÷', '0', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  206 |   await expect(page.locator('.calc-display b')).toHaveText('Error');
  207 | });
  208 | 
  209 | test('edits a note and preserves its text after reload', async ({ page }) => {
  210 |   await enter(page);
  211 |   await openApp(page, 'Notes');
  212 |   await page.locator('.note-card').first().click();
  213 |   await page.locator('.note-editor textarea').fill('قائمة الأسبوع\nCoffee beans\nلبن وعيش بلدي');
  214 |   await page.reload();
  215 |   await expect(page.locator('.note-editor textarea')).toHaveValue('قائمة الأسبوع\nCoffee beans\nلبن وعيش بلدي');
  216 | });
  217 | 
  218 | test('reset requires confirmation and restores the initial device', async ({ page }) => {
  219 |   await enter(page); await openApp(page, 'Settings');
  220 |   await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  221 |   await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  222 |   await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  223 |   await expect(page.locator('.game-confirm')).toHaveCount(0);
  224 |   await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  225 |   await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  226 |   await expect(page.locator('.home-screen')).toBeVisible();
  227 |   await page.reload(); await expect(page.locator('.home-screen')).toBeVisible();
  228 | });
  229 | 
  230 | test('language changes preserve natural Arabic and mixed content directions', async ({ page }) => {
  231 |   await enter(page); await openApp(page, 'Settings');
  232 |   await page.getByRole('button', { name: /Language.*Region/i }).click();
  233 |   await page.getByRole('button', { name: 'العربية', exact: true }).click();
  234 |   await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  235 |   await page.getByRole('button', { name: 'الشاشة الرئيسية', exact: true }).click();
  236 |   await page.getByRole('button', { name: 'بحث', exact: true }).click();
  237 |   await page.getByRole('textbox', { name: 'بحث في الهاتف', exact: true }).fill('الرسائل');
  238 |   await page.locator('.search-results').getByRole('button', { name: 'الرسائل', exact: true }).click();
  239 |   await page.locator('.conversation-row').first().click();
  240 |   await expect(page.locator('.bubble').first()).toHaveAttribute('dir', 'auto');
  241 |   await expect(page.locator('.bubble').first()).toContainText(/[\u0600-\u06ff]/u);
  242 | });
  243 | 
  244 | test('photo viewer zoom, metadata, favorites, deletion and restore persist', async ({ page }) => {
  245 |   await enter(page);
  246 |   await openApp(page, 'Photos');
  247 |   await expect(page.locator('.photo-grid button').first()).toBeVisible();
  248 |   // Capture additions extend the enhanced library without changing this deletion/restore contract.
  249 |   const initialCount = await page.locator('.photo-grid button').count();
  250 |   expect(initialCount).toBeGreaterThanOrEqual(33);
  251 |   await page.locator('.photo-grid button').first().click();
  252 |   await expect(page.locator('.photo-viewer img')).toBeVisible();
  253 |   await page.getByRole('button', { name: 'Zoom photo', exact: true }).click();
  254 |   await expect(page.locator('.photo-pan img')).toHaveAttribute('style', /scale\(2\)/);
  255 |   await page.getByRole('button', { name: 'Photo information', exact: true }).click();
  256 |   await expect(page.locator('.photo-info')).toBeVisible();
  257 |   await page.getByRole('button', { name: 'Favorite photo', exact: true }).click();
  258 |   const favorite = await page.getByRole('button', { name: 'Favorite photo', exact: true }).getAttribute('aria-pressed');
  259 |   await page.reload();
```