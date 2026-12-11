# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-shell-completion.spec.ts >> AC-039 grouped individual dismissal and clear preserve unread message badges
- Location: e2e\phase15-shell-completion.spec.ts:67:1

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 1
Received:   1

Call Log:
- Timeout 20000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e16]: 76%
  - generic [ref=e18]:
    - button "Open calendar" [ref=e19] [cursor=pointer]:
      - generic [ref=e20]: Apr Wed
      - strong [ref=e21]: "16"
      - generic [ref=e22]: Transit presentation
      - time [ref=e23]: "Next: Thu 11:00"
    - generic [ref=e24]:
      - button "Notes" [ref=e25] [cursor=pointer]
      - button "Files" [ref=e32] [cursor=pointer]
      - button "Mail" [ref=e39] [cursor=pointer]:
        - generic [ref=e40]: "2"
      - button "Midan" [ref=e47] [cursor=pointer]
      - button "Calendar" [ref=e55] [cursor=pointer]:
        - generic [ref=e58]:
          - generic [ref=e59]: QAMAR
          - generic [ref=e60]: "16"
      - button "Maps" [ref=e62] [cursor=pointer]
      - button "Settings" [ref=e71] [cursor=pointer]
      - button "Contacts" [ref=e79] [cursor=pointer]
    - button "Search" [ref=e86] [cursor=pointer]
    - generic [ref=e90]:
      - button "Home page 1" [ref=e91] [cursor=pointer]
      - button "Home page 2" [ref=e92] [cursor=pointer]
    - generic [ref=e93]:
      - button "Phone" [ref=e94] [cursor=pointer]
      - button "Messages" [ref=e99] [cursor=pointer]:
        - generic [ref=e100]: "2"
      - button "Browser" [ref=e106] [cursor=pointer]
      - button "Photos" [ref=e113] [cursor=pointer]
  - navigation "Phone navigation" [ref=e126]:
    - button "Go home" [active] [ref=e127] [cursor=pointer]
    - button "Open app switcher" [ref=e128] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e129] [cursor=pointer]
    - button "Help and game controls" [ref=e130] [cursor=pointer]
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | 
  3   | async function enter(page: Page) {
  4   |   await page.goto('./');
  5   |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  6   | }
  7   | async function open(page: Page, name: string) {
  8   |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  9   |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  10  |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  11  |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  12  | }
  13  | const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('qamar-runtime-v2')!));
  14  | 
  15  | test('AC-026 every installed app launches from search and every Utilities item launches', async ({ page }) => {
  16  |   test.setTimeout(60_000);
  17  |   await enter(page);
  18  |   const apps = (await saved(page)).content.apps as { id: string; label: { en: string } }[];
  19  |   expect(apps).toHaveLength(15);
  20  |   for (const app of apps) {
  21  |     await open(page, app.label.en);
  22  |     await expect(page.locator(`.app-${app.id}`)).toBeVisible();
  23  |     await expect(page.locator(`.app-${app.id} .app-content`)).not.toHaveText('Opening…');
  24  |   }
  25  |   for (const name of ['Calculator', 'Clock', 'Voice Memos']) {
  26  |     await page.getByRole('button', { name: 'Go home', exact: true }).click();
  27  |     await page.getByRole('button', { name: 'Home page 2', exact: true }).click();
  28  |     await page.getByRole('button', { name: 'Utilities', exact: true }).click();
  29  |     await expect(page.getByRole('dialog', { name: 'App folder', exact: true })).toBeVisible();
  30  |     await page.locator('.folder-sheet').getByRole('button', { name, exact: true }).click();
  31  |     await expect(page.locator('.app-view:not([hidden])')).toBeVisible();
  32  |     await expect(page.locator('.folder-sheet')).toHaveCount(0);
  33  |     expect((await saved(page)).current).toBe(apps.find(app => app.label.en === name)!.id);
  34  |   }
  35  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  36  |   await page.getByRole('button', { name: 'Home page 1', exact: true }).click();
  37  |   await expect(page.locator('.home-screen .app-grid .app-item')).toHaveCount(8);
  38  | });
  39  | 
  40  | test('AC-031 relocking a protected note removes its body from background and switcher', async ({ page }) => {
  41  |   await enter(page); await open(page, 'Notes');
  42  |   await page.locator('.note-card').filter({ hasText: 'Private note' }).first().click();
  43  |   await page.getByRole('textbox', { name: 'Note passcode', exact: true }).fill('0426');
  44  |   await page.getByRole('button', { name: 'Unlock note', exact: true }).click();
  45  |   const privateBody = await page.getByRole('textbox', { name: 'Note body', exact: true }).inputValue();
  46  |   expect(privateBody.length).toBeGreaterThan(0);
  47  |   await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  48  |   await expect(page.locator('.switcher-preview .preview-note')).toHaveText(privateBody);
  49  |   await page.getByRole('button', { name: 'Open Notes', exact: true }).click();
  50  |   await page.getByRole('button', { name: 'Lock device', exact: true }).click();
  51  |   await expect(page.locator('.lock-screen')).toBeVisible();
  52  |   await expect(page.getByRole('textbox', { name: 'Note body', exact: true })).toHaveCount(0);
  53  |   await page.keyboard.press('Alt+Tab');
  54  |   await expect(page.locator('.switcher-overlay')).toHaveCount(0);
  55  |   await expect(page.locator('.app-view:visible')).toHaveCount(0);
  56  |   await page.screenshot({ path: test.info().outputPath('protected-note-locked.png') });
  57  |   await page.getByRole('button', { name: 'Show passcode', exact: true }).click();
  58  |   for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  59  |   await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  60  |   await expect(page.getByRole('button', { name: 'Unlock note', exact: true })).toBeVisible();
  61  |   await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  62  |   await expect(page.locator('.preview-redacted')).toHaveText('Private note · Locked');
  63  |   await expect(page.locator('.switcher-preview .preview-note')).toHaveCount(0);
  64  |   await page.screenshot({ path: test.info().outputPath('protected-note-redacted-switcher.png') });
  65  | });
  66  | 
  67  | test('AC-039 grouped individual dismissal and clear preserve unread message badges', async ({ page }) => {
  68  |   test.setTimeout(45_000);
  69  |   await enter(page); await open(page, 'Messages');
  70  |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  71  |   await page.locator('.compose textarea').fill('Notification grouping review');
  72  |   await page.locator('.compose textarea').press('Enter');
  73  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
> 74  |   await expect.poll(async () => (await saved(page)).notifications.filter((item: { appId: string }) => item.appId === 'messages').length, { timeout: 20_000 }).toBeGreaterThan(1);
      |                                                                                                                                                               ^ Error: expect(received).toBeGreaterThan(expected)
  75  |   const before = await saved(page);
  76  |   const badge = await page.locator('.dock .app-badge').innerText();
  77  |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  78  |   const group = page.locator('.notification-group').filter({ has: page.getByRole('heading', { name: 'Messages', exact: true }) });
  79  |   const count = await group.locator('.notification-with-dismiss').count();
  80  |   expect(count).toBeGreaterThan(1);
  81  |   await group.locator('.notification-with-dismiss').first().getByRole('button', { name: /^Dismiss / }).click();
  82  |   await expect(group.locator('.notification-with-dismiss')).toHaveCount(count - 1);
  83  |   const after = await saved(page);
  84  |   const removed = before.notifications.filter((item: { id: string }) => !after.notifications.some((next: { id: string }) => next.id === item.id));
  85  |   expect(removed).toHaveLength(1);
  86  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  87  |   await page.reload();
  88  |   await expect(page.locator('.dock .app-badge')).toHaveText(badge);
  89  |   expect((await saved(page)).notifications.some((item: { id: string }) => item.id === removed[0].id)).toBe(false);
  90  |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  91  |   await page.getByRole('button', { name: 'Clear all', exact: true }).click();
  92  |   await page.getByRole('button', { name: 'Clear', exact: true }).click();
  93  |   await expect(page.locator('.notification-group')).toHaveCount(0);
  94  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  95  |   await page.reload();
  96  |   await expect(page.locator('.dock .app-badge')).toHaveText(badge);
  97  |   expect((await saved(page)).notifications).toEqual([]);
  98  |   await open(page, 'Messages');
  99  |   await expect(page.locator('.thread')).toBeVisible();
  100 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  101 |   await expect.poll(async () => Number(await page.locator('.dock .app-badge').textContent().catch(() => '0'))).toBeLessThan(Number(badge));
  102 | });
  103 | 
  104 | test('AC-097 all supported simulated setting values and observable controls persist', async ({ page }) => {
  105 |   await enter(page); await open(page, 'Settings');
  106 |   for (const name of ['Wi-Fi', 'Bluetooth', 'Airplane mode', 'Do Not Disturb', 'Rotation lock']) {
  107 |     const control = page.getByRole('switch', { name, exact: true });
  108 |     const before = await control.getAttribute('aria-checked');
  109 |     await control.click(); await expect(control).toHaveAttribute('aria-checked', before === 'true' ? 'false' : 'true');
  110 |   }
  111 |   await page.getByRole('slider', { name: 'Display brightness', exact: true }).fill('0.73');
  112 |   await page.getByRole('slider', { name: 'Sound volume', exact: true }).fill('0.42');
  113 |   await expect(page.locator('.screen')).toHaveAttribute('style', /brightness\(0\.73\)/);
  114 |   await page.getByRole('button', { name: 'Appearance Light', exact: true }).click();
  115 |   await page.getByRole('button', { name: 'Dark', exact: true }).click();
  116 |   await page.locator('.app-settings .inline-back').click();
  117 |   await page.getByRole('button', { name: 'Wallpaper', exact: true }).click();
  118 |   await page.getByRole('button', { name: 'Set wallpaper photo-4', exact: true }).click();
  119 |   await page.locator('.app-settings .inline-back').click();
  120 |   await page.getByRole('button', { name: 'Notification previews', exact: true }).click();
  121 |   await page.getByRole('button', { name: 'Never', exact: true }).click();
  122 |   await page.locator('.app-settings .inline-back').click();
  123 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  124 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  125 |   await page.getByRole('button', { name: 'Flashlight', exact: true }).click();
  126 |   await expect(page.locator('.screen')).toHaveClass(/flashlight-on/);
  127 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  128 |   const before = await saved(page);
  129 |   await page.reload();
  130 |   const after = await saved(page);
  131 |   expect(after.settings).toEqual(before.settings);
  132 |   expect(after.appState.settings.notificationPreview).toBe('never');
  133 |   await expect(page.locator('.device')).toHaveAttribute('data-theme', 'dark');
  134 |   await expect(page.locator('.home-screen')).toHaveAttribute('style', /photo-04\.jpg/);
  135 |   await expect(page.locator('.screen')).toHaveClass(/flashlight-on/);
  136 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  137 |   for (const [name, key] of [['Wi-Fi', 'wifi'], ['Bluetooth', 'bluetooth'], ['Airplane mode', 'airplaneMode'], ['Do Not Disturb', 'doNotDisturb'], ['Rotation lock', 'rotationLock'], ['Flashlight', 'flashlight']] as const) await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', String(before.settings[key]));
  138 |   await expect(page.getByRole('slider', { name: 'Brightness', exact: true })).toHaveValue('0.73');
  139 |   await expect(page.getByRole('slider', { name: 'Volume', exact: true })).toHaveValue('0.42');
  140 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  141 |   await open(page, 'Settings');
  142 |   await page.getByRole('button', { name: 'Language & Region English', exact: true }).click();
  143 |   await page.getByRole('button', { name: 'العربية', exact: true }).click();
  144 |   await page.reload();
  145 |   await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  146 |   await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  147 |   await expect(page.getByRole('button', { name: 'العربية', exact: true })).toHaveAttribute('aria-pressed', 'true');
  148 | });
  149 | 
```