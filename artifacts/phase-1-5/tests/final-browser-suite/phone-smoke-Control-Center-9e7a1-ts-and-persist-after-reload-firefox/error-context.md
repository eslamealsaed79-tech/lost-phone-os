# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phone-smoke.spec.ts >> Control Center settings have observable effects and persist after reload
- Location: e2e\phone-smoke.spec.ts:79:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Control Center', exact: true })

```

# Page snapshot

```yaml
- main [ref=f1e6]:
  - generic [ref=f1e7]:
    - button "Notifications" [ref=f1e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=f1e9] [cursor=pointer]:
      - generic [ref=f1e10]: ▂▄▆
      - generic [ref=f1e17]: 76%
  - generic [ref=f1e19]:
    - button "Open calendar" [ref=f1e20] [cursor=pointer]:
      - generic [ref=f1e21]: Apr Wed
      - strong [ref=f1e22]: "16"
      - generic [ref=f1e23]: Transit presentation
      - time [ref=f1e24]: "Next: Thu 11:00"
    - generic [ref=f1e25]:
      - button "Notes" [ref=f1e26] [cursor=pointer]
      - button "Files" [ref=f1e34] [cursor=pointer]
      - button "Mail" [ref=f1e42] [cursor=pointer]:
        - generic [ref=f1e43]: "2"
      - button "Midan" [ref=f1e50] [cursor=pointer]
      - button "Calendar" [ref=f1e58] [cursor=pointer]:
        - generic [ref=f1e61]:
          - generic [ref=f1e62]: QAMAR
          - generic [ref=f1e63]: "16"
      - button "Maps" [ref=f1e65] [cursor=pointer]
      - button "Settings" [ref=f1e74] [cursor=pointer]
      - button "Contacts" [ref=f1e82] [cursor=pointer]
    - button "Search" [ref=f1e90] [cursor=pointer]
    - generic [ref=f1e94]:
      - button "Home page 1" [ref=f1e95] [cursor=pointer]
      - button "Home page 2" [ref=f1e96] [cursor=pointer]
    - generic [ref=f1e97]:
      - button "Phone" [ref=f1e98] [cursor=pointer]
      - button "Messages" [ref=f1e103] [cursor=pointer]:
        - generic [ref=f1e104]: "4"
      - button "Browser" [ref=f1e110] [cursor=pointer]
      - button "Photos" [ref=f1e117] [cursor=pointer]
  - navigation "Phone navigation" [ref=f1e130]:
    - button "Go home" [ref=f1e131] [cursor=pointer]
    - button "Open app switcher" [ref=f1e132] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=f1e133] [cursor=pointer]
    - button "Help and game controls" [ref=f1e134] [cursor=pointer]
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | 
  3   | const browserErrors = new WeakMap<Page, string[]>();
  4   | test.beforeEach(({ page }) => {
  5   |   const errors: string[] = [];
  6   |   browserErrors.set(page, errors);
  7   |   page.on('pageerror', error => errors.push(error.message));
  8   | });
  9   | test.afterEach(({ page }) => {
  10  |   expect.soft(browserErrors.get(page) ?? [], 'No uncaught browser errors').toEqual([]);
  11  | });
  12  | 
  13  | async function enter(page: Page, developer = false) {
  14  |   await page.addInitScript(() => localStorage.setItem('qamar-intro', '1'));
  15  |   await page.goto(developer ? './?dev=1' : './');
  16  |   await expect(page.locator('.home-screen')).toBeVisible();
  17  | }
  18  | 
  19  | async function openApp(page: Page, name: string) {
  20  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  21  |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  22  |   await page.locator('.search-overlay input').fill(name);
  23  |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  24  | }
  25  | 
  26  | test('entry notice explains the fictional boundary', async ({ page }) => {
  27  |   await page.goto('./');
  28  |   await expect(page.locator('.intro-scrim')).toBeVisible();
  29  |   await expect(page.locator('.intro-card')).toContainText(/fictional|خيال/i);
  30  | });
  31  | 
  32  | test('sends Arabic and English messages and preserves the thread across Home and reload', async ({ page }) => {
  33  |   await enter(page);
  34  |   await openApp(page, 'Messages');
  35  |   await expect(page.locator('.conversation-row')).toHaveCount(11);
  36  |   await page.locator('.conversation-row').first().click();
  37  |   const text = 'تمام، أشوفك بكرة — project review at 6:30';
  38  |   const composer = page.locator('.compose textarea');
  39  |   await composer.fill(text);
  40  |   await composer.press('Enter');
  41  |   await expect(page.locator('.bubble').filter({ hasText: text })).toBeVisible();
  42  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  43  |   await openApp(page, 'Messages');
  44  |   await expect(page.locator('.thread')).toBeVisible();
  45  |   await page.reload();
  46  |   await expect(page.locator('.bubble').filter({ hasText: text })).toBeVisible();
  47  |   await expect(composer).toHaveValue('');
  48  | });
  49  | 
  50  | test('switches suspended apps and restores the selected conversation', async ({ page }) => {
  51  |   await enter(page);
  52  |   await openApp(page, 'Messages');
  53  |   await page.locator('.conversation-row').first().click();
  54  |   await openApp(page, 'Photos');
  55  |   await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  56  |   await expect(page.locator('.switcher-overlay')).toBeVisible();
  57  |   await page.locator('.switcher-card').filter({ hasText: 'Messages' }).getByRole('button', { name: 'Open Messages', exact: true }).click();
  58  |   await expect(page.locator('.thread')).toBeVisible();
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
  80  |   await enter(page);
  81  |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  82  |   const panel = page.locator('.control-overlay');
  83  |   await panel.getByRole('button', { name: /Wi.Fi/i }).click();
  84  |   await panel.getByRole('button', { name: /dark mode/i }).click();
  85  |   await panel.getByRole('slider', { name: 'Brightness', exact: true }).fill('0.65');
  86  |   await page.reload();
  87  |   await expect(page.locator('.device')).toHaveAttribute('data-theme', 'dark');
> 88  |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
      |                                                                           ^ Error: locator.click: Test timeout of 30000ms exceeded.
  89  |   await expect(panel.getByRole('slider', { name: 'Brightness', exact: true })).toHaveValue('0.65');
  90  |   await expect(panel.getByRole('button', { name: /Wi.Fi/i })).toHaveAttribute('aria-pressed', 'false');
  91  | });
  92  | 
  93  | test('notification deep links to a conversation and dismissal survives reload', async ({ page }) => {
  94  |   await enter(page);
  95  |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  96  |   await expect(page.locator('.notification-card').first()).toBeVisible();
  97  |   await page.locator('.notification-card').filter({ hasText: 'Sara Hassan' }).first().click();
  98  |   await expect(page.locator('.thread')).toBeVisible();
  99  |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  100 |   await page.getByRole('button', { name: 'Clear all', exact: true }).click();
  101 |   await page.getByRole('button', { name: 'Clear', exact: true }).click();
  102 |   await page.reload();
  103 |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  104 |   await expect(page.locator('.notification-card')).toHaveCount(0);
  105 | });
  106 | 
  107 | test('Do Not Disturb suppresses banners while retaining fictional message notifications', async ({ page }) => {
  108 |   await enter(page);
  109 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  110 |   await page.getByRole('button', { name: 'Do Not Disturb', exact: true }).click();
  111 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  112 |   await openApp(page, 'Messages');
  113 |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).first().click();
  114 |   await page.locator('.compose textarea').fill('صباح الخير'); await page.locator('.compose textarea').press('Enter');
  115 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  116 |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  117 |   await expect(page.locator('.notification-card').filter({ hasText: 'صباح الفل يا ميرو' })).toBeVisible({ timeout: 16000 });
  118 |   await expect(page.locator('.notification-banner')).toHaveCount(0);
  119 | });
  120 | 
  121 | test('fictional call controls preserve contact and speaker state', async ({ page }) => {
  122 |   await enter(page, true);
  123 |   const incoming = page.getByRole('button', { name: 'Incoming call', exact: true });
  124 |   if (await incoming.isVisible()) {
  125 |     test.info().annotations.push({ type: 'environment', description: 'Development-only incoming fixture: decline and answer. Public build excludes these controls.' });
  126 |     await incoming.click();
  127 |     const ringing = page.getByRole('dialog', { name: 'Incoming call', exact: true });
  128 |     await expect(ringing).toContainText('Ringing');
  129 |     await ringing.getByRole('button', { name: 'Decline', exact: true }).click();
  130 |     await expect(ringing).toHaveCount(0);
  131 |     await incoming.click();
  132 |     await ringing.getByRole('button', { name: 'Answer', exact: true }).click();
  133 |   } else {
  134 |     test.info().annotations.push({ type: 'environment', description: 'Optimized normal-player provider call. Incoming answer/cancellation also covered in maps-phone.test.tsx and targeted dev browser evidence.' });
  135 |     await openApp(page, 'Phone');
  136 |     await page.getByRole('button', { name: 'Contacts', exact: true }).click();
  137 |     await page.locator('.phone-contact-row').filter({ hasText: 'Sara Hassan' }).click();
  138 |     await page.getByRole('button', { name: 'Call', exact: true }).click();
  139 |     await expect(page.getByRole('dialog', { name: 'Call', exact: true })).toContainText('Calling');
  140 |   }
  141 |   const call = page.locator('.qamar-call');
  142 |   await expect(call).toContainText('Connected', { timeout: 12_000 });
  143 |   await expect(call.getByRole('status', { name: 'Call duration', exact: true })).toHaveText(/\d+:\d\d/);
  144 |   await expect(call).toContainText('Recording unavailable');
  145 |   // Only characters with an authored call script offer a transcript.
  146 |   if (await call.getByRole('button', { name: 'Transcript', exact: true }).count()) {
  147 |     await call.getByRole('button', { name: 'Transcript', exact: true }).click();
  148 |     await expect(call.locator('.call-transcript')).toBeVisible();
  149 |   }
  150 |   await call.getByRole('button', { name: 'Speaker', exact: true }).click();
  151 |   await expect(call.getByRole('button', { name: 'Speaker', exact: true })).toHaveAttribute('aria-pressed', 'true');
  152 |   await call.getByRole('button', { name: 'End call', exact: true }).click();
  153 |   await expect(call).toHaveCount(0);
  154 | });
  155 | 
  156 | test('pointer gestures page Home, return Home, open multitasking and pull notifications', async ({ page }) => {
  157 |   await enter(page);
  158 |   const screen = (await page.locator('.screen').boundingBox())!;
  159 |   const swipe = async (x1: number, y1: number, x2: number, y2: number, hold = false) => {
  160 |     await page.mouse.move(screen.x + x1, screen.y + y1);
  161 |     await page.mouse.down();
  162 |     await page.mouse.move(screen.x + x2, screen.y + y2, { steps: hold ? 4 : 1 });
  163 |     if (hold) await page.waitForTimeout(450); // Deliberate physical swipe-and-hold duration.
  164 |     await page.mouse.up();
  165 |   };
  166 |   await swipe(screen.width * .8, 420, screen.width * .2, 420);
  167 |   await expect(page.getByRole('button', { name: 'Home page 2', exact: true })).toHaveAttribute('aria-current', 'page');
  168 |   await openApp(page, 'Messages');
  169 |   await swipe(screen.width / 2, screen.height - 12, screen.width / 2, screen.height - 85);
  170 |   await expect(page.locator('.home-screen')).toBeVisible();
  171 |   await openApp(page, 'Messages');
  172 |   await swipe(screen.width / 2, screen.height - 12, screen.width / 2, screen.height - 100, true);
  173 |   await expect(page.locator('.switcher-overlay')).toBeVisible();
  174 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  175 |   await swipe(45, 20, 45, 110);
  176 |   await expect(page.locator('.notifications-overlay')).toBeVisible();
  177 | });
  178 | 
  179 | test('calculator handles subtraction, repeated multiplication, decimals and invalid division', async ({ page }) => {
  180 |   await enter(page);
  181 |   await openApp(page, 'Calculator');
  182 |   const keys = page.locator('.calc-keys');
  183 |   for (const key of ['8', '−', '3', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  184 |   await expect(page.locator('.calc-display b')).toHaveText('5');
  185 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  186 |   for (const key of ['2', '×', '3', '×', '4', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  187 |   await expect(page.locator('.calc-display b')).toHaveText('24');
  188 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
```