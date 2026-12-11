# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-shell-completion.spec.ts >> AC-039 grouped individual dismissal and clear preserve unread message badges
- Location: e2e\phase15-shell-completion.spec.ts:69:1

# Error details

```
Error: expect(received).toBeLessThan(expected)

Expected: < 4
Received:   4

Call Log:
- Timeout 7000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- main [ref=f2e6]:
  - generic [ref=f2e7]:
    - button "Notifications" [ref=f2e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=f2e9] [cursor=pointer]:
      - generic [ref=f2e16]: 76%
  - generic [ref=f2e18]:
    - button "Open calendar" [ref=f2e19] [cursor=pointer]:
      - generic [ref=f2e20]: Apr Wed
      - strong [ref=f2e21]: "16"
      - generic [ref=f2e22]: Transit presentation
      - time [ref=f2e23]: "Next: Thu 11:00"
    - generic [ref=f2e24]:
      - button "Notes" [ref=f2e25] [cursor=pointer]
      - button "Files" [ref=f2e32] [cursor=pointer]
      - button "Mail" [ref=f2e39] [cursor=pointer]:
        - generic [ref=f2e40]: "2"
      - button "Midan" [ref=f2e47] [cursor=pointer]
      - button "Calendar" [ref=f2e55] [cursor=pointer]:
        - generic [ref=f2e58]:
          - generic [ref=f2e59]: QAMAR
          - generic [ref=f2e60]: "16"
      - button "Maps" [ref=f2e62] [cursor=pointer]
      - button "Settings" [ref=f2e71] [cursor=pointer]
      - button "Contacts" [ref=f2e79] [cursor=pointer]
    - button "Search" [ref=f2e86] [cursor=pointer]
    - generic [ref=f2e90]:
      - button "Home page 1" [ref=f2e91] [cursor=pointer]
      - button "Home page 2" [ref=f2e92] [cursor=pointer]
    - generic [ref=f2e93]:
      - button "Phone" [ref=f2e94] [cursor=pointer]
      - button "Messages" [ref=f2e99] [cursor=pointer]:
        - generic [ref=f2e100]: "4"
      - button "Browser" [ref=f2e106] [cursor=pointer]
      - button "Photos" [ref=f2e113] [cursor=pointer]
  - navigation "Phone navigation" [ref=f2e126]:
    - button "Go home" [active] [ref=f2e127] [cursor=pointer]
    - button "Open app switcher" [ref=f2e128] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=f2e129] [cursor=pointer]
    - button "Help and game controls" [ref=f2e130] [cursor=pointer]
```

# Test source

```ts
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
  55  |   await expect(page.locator('.device-workspace')).toHaveAttribute('aria-hidden', 'true');
  56  |   await expect(page.locator('.device-workspace')).toHaveAttribute('inert', '');
  57  |   await expect(page.locator('.app-notes .note-editor')).toHaveCount(0);
  58  |   await page.screenshot({ path: test.info().outputPath('protected-note-locked.png') });
  59  |   await page.getByRole('button', { name: 'Show passcode', exact: true }).click();
  60  |   for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  61  |   await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  62  |   await expect(page.getByRole('button', { name: 'Unlock note', exact: true })).toBeVisible();
  63  |   await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  64  |   await expect(page.locator('.preview-redacted')).toHaveText('Private note · Locked');
  65  |   await expect(page.locator('.switcher-preview .preview-note')).toHaveCount(0);
  66  |   await page.screenshot({ path: test.info().outputPath('protected-note-redacted-switcher.png') });
  67  | });
  68  | 
  69  | test('AC-039 grouped individual dismissal and clear preserve unread message badges', async ({ page }) => {
  70  |   test.setTimeout(45_000);
  71  |   await enter(page); await open(page, 'Messages');
  72  |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  73  |   await page.locator('.compose textarea').fill('hello notification grouping review');
  74  |   await page.locator('.compose textarea').press('Enter');
  75  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  76  |   await expect.poll(async () => (await saved(page)).notifications.filter((item: { appId: string }) => item.appId === 'messages').length, { timeout: 20_000 }).toBe(3);
  77  |   const before = await saved(page);
  78  |   const badge = await page.locator('.dock .app-badge').innerText();
  79  |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  80  |   const group = page.locator('.notification-group').filter({ has: page.getByRole('heading', { name: 'Messages', exact: true }) });
  81  |   const count = await group.locator('.notification-with-dismiss').count();
  82  |   expect(count).toBeGreaterThan(1);
  83  |   await group.locator('.notification-with-dismiss').first().getByRole('button', { name: /^Dismiss / }).click();
  84  |   await expect(group.locator('.notification-with-dismiss')).toHaveCount(count - 1);
  85  |   const after = await saved(page);
  86  |   const removed = before.notifications.filter((item: { id: string }) => !after.notifications.some((next: { id: string }) => next.id === item.id));
  87  |   expect(removed).toHaveLength(1);
  88  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  89  |   await page.reload();
  90  |   await expect(page.locator('.dock .app-badge')).toHaveText(badge);
  91  |   expect((await saved(page)).notifications.some((item: { id: string }) => item.id === removed[0].id)).toBe(false);
  92  |   await page.getByRole('button', { name: 'Notifications', exact: true }).click();
  93  |   await page.getByRole('button', { name: 'Clear all', exact: true }).click();
  94  |   await page.getByRole('button', { name: 'Clear', exact: true }).click();
  95  |   await expect(page.locator('.notification-group')).toHaveCount(0);
  96  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  97  |   await page.reload();
  98  |   await expect(page.locator('.dock .app-badge')).toHaveText(badge);
  99  |   expect((await saved(page)).notifications).toEqual([]);
  100 |   await open(page, 'Messages');
  101 |   await expect(page.locator('.thread')).toBeVisible();
  102 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
> 103 |   await expect.poll(async () => Number(await page.locator('.dock .app-badge').textContent().catch(() => '0'))).toBeLessThan(Number(badge));
      |                                                                                                                ^ Error: expect(received).toBeLessThan(expected)
  104 | });
  105 | 
  106 | test('AC-097 all supported simulated setting values and observable controls persist', async ({ page }) => {
  107 |   await enter(page); await open(page, 'Settings');
  108 |   for (const name of ['Wi-Fi', 'Bluetooth', 'Airplane mode', 'Do Not Disturb', 'Rotation lock']) {
  109 |     const control = page.getByRole('switch', { name, exact: true });
  110 |     const before = await control.getAttribute('aria-checked');
  111 |     await control.click(); await expect(control).toHaveAttribute('aria-checked', before === 'true' ? 'false' : 'true');
  112 |   }
  113 |   const brightness = page.getByRole('slider', { name: 'Display brightness', exact: true });
  114 |   await brightness.focus(); await brightness.press('End');
  115 |   for (let step = 0; step < 27; step++) await brightness.press('ArrowLeft');
  116 |   const volume = page.getByRole('slider', { name: 'Sound volume', exact: true });
  117 |   await volume.focus(); await volume.press('Home');
  118 |   for (let step = 0; step < 42; step++) await volume.press('ArrowRight');
  119 |   await expect(page.locator('.screen')).toHaveAttribute('style', /brightness\(0\.73\)/);
  120 |   await page.getByRole('button', { name: 'Appearance Light', exact: true }).click();
  121 |   await page.getByRole('button', { name: 'Dark', exact: true }).click();
  122 |   await page.locator('.app-settings .inline-back').click();
  123 |   await page.getByRole('button', { name: 'Wallpaper', exact: true }).click();
  124 |   await page.getByRole('button', { name: 'Set wallpaper photo-4', exact: true }).click();
  125 |   await page.locator('.app-settings .inline-back').click();
  126 |   await page.getByRole('button', { name: 'Notification previews', exact: true }).click();
  127 |   await page.getByRole('button', { name: 'Never', exact: true }).click();
  128 |   await page.locator('.app-settings .inline-back').click();
  129 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  130 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  131 |   await page.getByRole('button', { name: 'Flashlight', exact: true }).click();
  132 |   await expect(page.locator('.screen')).toHaveClass(/flashlight-on/);
  133 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  134 |   const before = await saved(page);
  135 |   await page.reload();
  136 |   const after = await saved(page);
  137 |   expect(after.settings).toEqual(before.settings);
  138 |   expect(after.appState.settings.notificationPreview).toBe('never');
  139 |   await expect(page.locator('.device')).toHaveAttribute('data-theme', 'dark');
  140 |   await expect(page.locator('.home-screen')).toHaveAttribute('style', /photo-04\.jpg/);
  141 |   await expect(page.locator('.screen')).toHaveClass(/flashlight-on/);
  142 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  143 |   for (const [name, key] of [['Wi-Fi', 'wifi'], ['Bluetooth', 'bluetooth'], ['Airplane mode', 'airplaneMode'], ['Do Not Disturb', 'doNotDisturb'], ['Rotation lock', 'rotationLock'], ['Flashlight', 'flashlight']] as const) await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', String(before.settings[key]));
  144 |   await expect(page.getByRole('slider', { name: 'Brightness', exact: true })).toHaveValue('0.73');
  145 |   await expect(page.getByRole('slider', { name: 'Volume', exact: true })).toHaveValue('0.42');
  146 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  147 |   await open(page, 'Settings');
  148 |   await page.getByRole('button', { name: 'Language & Region English', exact: true }).click();
  149 |   await page.getByRole('button', { name: 'العربية', exact: true }).click();
  150 |   await page.reload();
  151 |   await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  152 |   await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  153 |   await expect(page.getByRole('button', { name: /^العربية/ })).toHaveAttribute('aria-pressed', 'true');
  154 | });
  155 | 
```