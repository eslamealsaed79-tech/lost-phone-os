# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-shell-completion.spec.ts >> AC-097 all supported simulated setting values and observable controls persist
- Location: e2e\phase15-shell-completion.spec.ts:104:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByRole('button', { name: 'العربية', exact: true })
Expected: "true"
Timeout: 7000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" getByRole('button', { name: 'العربية', exact: true }) with timeout 7000ms
  - waiting for getByRole('button', { name: 'العربية', exact: true })

```

```yaml
- main:
  - button "الإشعارات": ١٠:٤٢ ص
  - button "مركز التحكم": 76%
  - button "‹ الإعدادات"
  - heading "اللغة والمنطقة" [level=2]
  - button "English"
  - button "العربية ✓" [pressed]
  - paragraph: "المنطقة: مصر · التقويم: ميلادي"
  - navigation "التنقل في الهاتف":
    - button "الشاشة الرئيسية"
    - button "التطبيقات المفتوحة": •••
  - button "قفل الجهاز"
  - button "المساعدة والتحكم"
```

# Test source

```ts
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
  74  |   await expect.poll(async () => (await saved(page)).notifications.filter((item: { appId: string }) => item.appId === 'messages').length, { timeout: 20_000 }).toBeGreaterThan(1);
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
> 147 |   await expect(page.getByRole('button', { name: 'العربية', exact: true })).toHaveAttribute('aria-pressed', 'true');
      |                                                                            ^ Error: expect(locator).toHaveAttribute(expected) failed
  148 | });
  149 | 
```