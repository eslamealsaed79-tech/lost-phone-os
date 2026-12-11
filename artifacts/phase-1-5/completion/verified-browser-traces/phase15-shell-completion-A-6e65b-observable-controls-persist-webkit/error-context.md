# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-shell-completion.spec.ts >> AC-097 all supported simulated setting values and observable controls persist
- Location: e2e\phase15-shell-completion.spec.ts:108:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('.home-screen')
Expected pattern: /photo-04\.jpg/
Error: Test timeout of 30000ms exceeded.

Call log:
  - Expect "toHaveAttribute" locator('.home-screen') with timeout 7000ms
  - waiting for locator('.home-screen')
  - Test timeout of 30000ms exceeded.

```

# Page snapshot

```yaml
- main [ref=f1e6]:
  - generic [ref=f1e7]:
    - button "Notifications" [ref=f1e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=f1e9] [cursor=pointer]:
      - generic [ref=f1e14]: 76%
  - generic [ref=f1e16]:
    - button "Open calendar" [ref=f1e17] [cursor=pointer]:
      - generic [ref=f1e18]: Apr Wed
      - strong [ref=f1e19]: "16"
      - generic [ref=f1e20]: Transit presentation
      - time [ref=f1e21]: "Next: Thu 11:00"
    - generic [ref=f1e22]:
      - button "Notes" [ref=f1e23] [cursor=pointer]
      - button "Files" [ref=f1e30] [cursor=pointer]
      - button "Mail" [ref=f1e37] [cursor=pointer]:
        - generic [ref=f1e38]: "2"
      - button "Midan" [ref=f1e45] [cursor=pointer]
      - button "Calendar" [ref=f1e53] [cursor=pointer]:
        - generic [ref=f1e56]:
          - generic [ref=f1e57]: QAMAR
          - generic [ref=f1e58]: "16"
      - button "Maps" [ref=f1e60] [cursor=pointer]
      - button "Settings" [ref=f1e69] [cursor=pointer]
      - button "Contacts" [ref=f1e77] [cursor=pointer]
    - button "Search" [ref=f1e84] [cursor=pointer]
    - generic [ref=f1e88]:
      - button "Home page 1" [ref=f1e89] [cursor=pointer]
      - button "Home page 2" [ref=f1e90] [cursor=pointer]
    - generic [ref=f1e91]:
      - button "Phone" [ref=f1e92] [cursor=pointer]
      - button "Messages" [ref=f1e97] [cursor=pointer]:
        - generic [ref=f1e98]: "4"
      - button "Browser" [ref=f1e104] [cursor=pointer]
      - button "Photos" [ref=f1e111] [cursor=pointer]
  - navigation "Phone navigation" [ref=f1e124]:
    - button "Go home" [ref=f1e125] [cursor=pointer]
    - button "Open app switcher" [ref=f1e126] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=f1e127] [cursor=pointer]
    - button "Help and game controls" [ref=f1e128] [cursor=pointer]
```

# Test source

```ts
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
  102 |   await page.locator('.app-messages .bubble').last().scrollIntoViewIfNeeded();
  103 |   await expect.poll(async () => (await saved(page)).content.conversations.find((item: { id: string }) => item.id === 'conv-sara').unreadCount).toBe(0);
  104 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  105 |   await expect.poll(async () => Number(await page.locator('.dock .app-badge').textContent().catch(() => '0'))).toBeLessThan(Number(badge));
  106 | });
  107 | 
  108 | test('AC-097 all supported simulated setting values and observable controls persist', async ({ page }) => {
  109 |   await enter(page); await open(page, 'Settings');
  110 |   for (const name of ['Wi-Fi', 'Bluetooth', 'Airplane mode', 'Do Not Disturb', 'Rotation lock']) {
  111 |     const control = page.getByRole('switch', { name, exact: true });
  112 |     const before = await control.getAttribute('aria-checked');
  113 |     await control.click(); await expect(control).toHaveAttribute('aria-checked', before === 'true' ? 'false' : 'true');
  114 |   }
  115 |   const brightness = page.getByRole('slider', { name: 'Display brightness', exact: true });
  116 |   await brightness.focus(); await brightness.press('End');
  117 |   for (let step = 0; step < 27; step++) await brightness.press('ArrowLeft');
  118 |   const volume = page.getByRole('slider', { name: 'Sound volume', exact: true });
  119 |   await volume.focus(); await volume.press('Home');
  120 |   for (let step = 0; step < 42; step++) await volume.press('ArrowRight');
  121 |   await expect(page.locator('.screen')).toHaveAttribute('style', /brightness\(0\.73\)/);
  122 |   await page.getByRole('button', { name: 'Appearance Light', exact: true }).click();
  123 |   await page.getByRole('button', { name: 'Dark', exact: true }).click();
  124 |   await page.locator('.app-settings .inline-back').click();
  125 |   await page.getByRole('button', { name: 'Wallpaper', exact: true }).click();
  126 |   await page.getByRole('button', { name: 'Set wallpaper photo-4', exact: true }).click();
  127 |   await page.locator('.app-settings .inline-back').click();
  128 |   await page.getByRole('button', { name: 'Notification previews', exact: true }).click();
  129 |   await page.getByRole('button', { name: 'Never', exact: true }).click();
  130 |   await page.locator('.app-settings .inline-back').click();
  131 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  132 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  133 |   await page.getByRole('button', { name: 'Flashlight', exact: true }).click();
  134 |   await expect(page.locator('.screen')).toHaveClass(/flashlight-on/);
  135 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  136 |   const before = await saved(page);
  137 |   await page.reload();
  138 |   const after = await saved(page);
  139 |   expect(after.settings).toEqual(before.settings);
  140 |   expect(after.appState.settings.notificationPreview).toBe('never');
  141 |   await expect(page.locator('.device')).toHaveAttribute('data-theme', 'dark');
> 142 |   await expect(page.locator('.home-screen')).toHaveAttribute('style', /photo-04\.jpg/);
      |                                              ^ Error: expect(locator).toHaveAttribute(expected) failed
  143 |   await expect(page.locator('.screen')).toHaveClass(/flashlight-on/);
  144 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  145 |   for (const [name, key] of [['Wi-Fi', 'wifi'], ['Bluetooth', 'bluetooth'], ['Airplane mode', 'airplaneMode'], ['Do Not Disturb', 'doNotDisturb'], ['Rotation lock', 'rotationLock'], ['Flashlight', 'flashlight']] as const) await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', String(before.settings[key]));
  146 |   await expect(page.getByRole('slider', { name: 'Brightness', exact: true })).toHaveValue('0.73');
  147 |   await expect(page.getByRole('slider', { name: 'Volume', exact: true })).toHaveValue('0.42');
  148 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  149 |   await open(page, 'Settings');
  150 |   await page.getByRole('button', { name: 'Language & Region English', exact: true }).click();
  151 |   await page.getByRole('button', { name: 'العربية', exact: true }).click();
  152 |   await page.reload();
  153 |   await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  154 |   await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  155 |   await expect(page.getByRole('button', { name: /^العربية/ })).toHaveAttribute('aria-pressed', 'true');
  156 | });
  157 | 
```