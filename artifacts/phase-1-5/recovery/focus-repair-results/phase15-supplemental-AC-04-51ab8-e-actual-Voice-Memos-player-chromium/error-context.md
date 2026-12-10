# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-supplemental.spec.ts >> AC-041 Control Center pauses and resumes the actual Voice Memos player
- Location: e2e\phase15-supplemental.spec.ts:136:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Pause current media', exact: true })

```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e16]: 76%
  - generic [ref=e21]:
    - button [ref=e22] [cursor=pointer]: Recordings
    - heading [level=2] [ref=e25]: English synthetic sample · Grocery ideas
    - paragraph [ref=e26]: 15 Apr 2025
    - generic [ref=e60]: 0:00 / 0:09
    - alert [ref=e62]:
      - paragraph [ref=e63]: Playback is unavailable. Try again.
      - button [ref=e64] [cursor=pointer]: Retry
    - button [ref=e65] [cursor=pointer]: Rename
  - dialog "Control Center" [ref=e66]:
    - generic [ref=e67]:
      - heading "Control Center" [level=2] [ref=e68]
      - button "Close" [active] [ref=e69] [cursor=pointer]
    - generic [ref=e73]:
      - generic [ref=e74]:
        - generic [ref=e75]:
          - button "Wi-Fi" [pressed] [ref=e76] [cursor=pointer]
          - button "Bluetooth" [pressed] [ref=e82] [cursor=pointer]
          - button "Airplane mode" [ref=e86] [cursor=pointer]
          - button "Rotation lock" [pressed] [ref=e90] [cursor=pointer]
        - generic [ref=e95]:
          - strong [ref=e99]: English synthetic sample · Grocery ideas
          - generic [ref=e100]: 0:00 / 0:10
          - button "Play current media" [ref=e101] [cursor=pointer]
          - alert [ref=e104]: Playback failed. Tap play to retry.
        - button "Do Not Disturb" [ref=e105] [cursor=pointer]:
          - generic [ref=e108]: Focus
          - generic [ref=e109]: "Off"
        - button "Flashlight" [ref=e110] [cursor=pointer]:
          - generic [ref=e114]: "Off"
      - generic [ref=e115]:
        - generic [ref=e116]:
          - slider "Brightness" [ref=e123]: "0.92"
          - status [ref=e124]: 92%
        - generic [ref=e125]:
          - slider "Volume" [ref=e130]: "0.65"
          - status [ref=e131]: 65%
      - generic [ref=e132]:
        - button "Dark mode" [ref=e133] [cursor=pointer]
        - button "Lock device" [ref=e136] [cursor=pointer]
        - button "Calculator" [ref=e140] [cursor=pointer]
        - button "Voice Memos" [ref=e143] [cursor=pointer]
```

# Test source

```ts
  47  | });
  48  | 
  49  | // Wheel is a desktop fallback; mobile WebKit does not expose mouse.wheel.
  50  | // Actual phone touch scrolling remains a separate physical-device requirement.
  51  | test.describe('desktop pointer scrolling', () => {
  52  | test.use({ isMobile: false });
  53  | test('AC-034 ordinary edge scrolling preserves the current app and detail route', async ({ page }) => {
  54  |   await enter(page); await openApp(page, 'Messages');
  55  |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  56  |   const messages = page.locator('.app-messages .message-list');
  57  |   const box = (await messages.boundingBox())!;
  58  |   const before = await messages.evaluate(element => element.scrollTop);
  59  |   await page.mouse.move(box.x + 10, box.y + box.height - 12);
  60  |   await page.mouse.wheel(0, -470);
  61  |   await expect.poll(() => messages.evaluate(element => element.scrollTop)).toBeLessThan(before - 30);
  62  |   await expect(page.locator('.app-messages .thread')).toBeVisible();
  63  |   // A vertical pointer stroke near the left edge must not become horizontal Back.
  64  |   await page.mouse.move(box.x + 9, box.y + 80); await page.mouse.down();
  65  |   await page.mouse.move(box.x + 11, box.y + 220, { steps: 8 }); await page.mouse.up();
  66  |   await expect(page.locator('.app-messages .thread')).toBeVisible();
  67  |   await expect(page.locator('.home-screen')).toBeHidden();
  68  |   await expect(page.locator('.switcher-overlay,.notifications-overlay,.control-overlay')).toHaveCount(0);
  69  |   // Wheel scrolling just above the Home gesture strip retains the route as well.
  70  |   const screen = (await page.locator('.screen').boundingBox())!;
  71  |   await page.mouse.move(screen.x + screen.width / 2, screen.y + screen.height - 44);
  72  |   await page.mouse.wheel(0, 280);
  73  |   await expect(page.locator('.app-messages .thread')).toBeVisible();
  74  |   await page.screenshot({ path: test.info().outputPath('edge-scroll-route.png') });
  75  | });
  76  | });
  77  | 
  78  | test('AC-036 dismiss clears app route and reset clears stale cards and pending timer', async ({ page }) => {
  79  |   test.setTimeout(40_000);
  80  |   await enter(page); await openApp(page, 'Messages');
  81  |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  82  |   await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  83  |   await page.getByRole('button', { name: 'Dismiss Messages', exact: true }).click();
  84  |   await expect(page.getByRole('button', { name: 'Open Messages', exact: true })).toHaveCount(0);
  85  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  86  |   await openApp(page, 'Messages');
  87  |   await expect(page.locator('.app-messages .conversation-row').first()).toBeVisible();
  88  |   await expect(page.locator('.app-messages .thread')).toHaveCount(0);
  89  |   await openApp(page, 'Clock');
  90  |   await page.locator('.app-clock').getByRole('button', { name: 'Timer', exact: true }).click();
  91  |   await page.getByRole('spinbutton', { name: 'Timer minutes', exact: true }).fill('0.2');
  92  |   await page.getByRole('button', { name: 'Start timer', exact: true }).click();
  93  |   await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  94  |   const before = await saved(page); expect(before.jobs.some((job: { kind: string }) => job.kind.includes('timer'))).toBe(true);
  95  |   await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  96  |   await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  97  |   await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  98  |   await expect(page.locator('.home-screen')).toBeVisible();
  99  |   await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  100 |   await expect(page.locator('.switcher-card')).toHaveCount(0);
  101 |   await expect(page.locator('.switcher-overlay')).toContainText('No recent apps');
  102 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  103 |   await page.waitForTimeout(12_500); // Beyond the canceled timer's actual due time.
  104 |   const after = await saved(page);
  105 |   expect(after.sessionId).not.toBe(before.sessionId);
  106 |   expect(after.jobs.some((job: { kind: string }) => job.kind.includes('timer'))).toBe(false);
  107 |   expect(after.journal.some((event: { type: string }) => event.type === 'TIMER_DUE')).toBe(false);
  108 |   await expect(page.locator('.notification-banner,.clock-alert')).toHaveCount(0);
  109 | });
  110 | 
  111 | test('AC-037 locked notification defers its exact deep link until unlock and emits once', async ({ page }) => {
  112 |   await enter(page); await openApp(page, 'Notes');
  113 |   await page.locator('.note-card').first().click();
  114 |   await page.getByRole('button', { name: 'Lock device', exact: true }).click();
  115 |   const notification = page.locator('.lock-notification').filter({ hasText: 'Messages' });
  116 |   await expect(notification).toContainText('Notification');
  117 |   await expect(notification).not.toContainText('الإيصال');
  118 |   await notification.click();
  119 |   await expect(page.locator('.passcode')).toBeVisible();
  120 |   await expect(page.locator('.device-workspace')).toHaveAttribute('aria-hidden', 'true');
  121 |   const before = await saved(page);
  122 |   expect(before.current).toBe('notes');
  123 |   expect(before.journal.filter((event: { type: string }) => event.type === 'NOTIFICATION_OPENED')).toHaveLength(0);
  124 |   for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  125 |   await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  126 |   await expect(page.locator('.app-messages .thread-profile')).toContainText('Sara Hassan');
  127 |   await expect.poll(async () => (await saved(page)).journal.filter((event: { type: string }) => event.type === 'NOTIFICATION_OPENED').length).toBe(1);
  128 |   const after = await saved(page);
  129 |   const open = after.journal.find((event: { type: string }) => event.type === 'NOTIFICATION_OPENED');
  130 |   expect(open.payload.notificationId).toBe('notification-1');
  131 |   expect(after.appState.messages.selected).toBe('conv-sara');
  132 |   expect(after.notifications.find((item: { id: string }) => item.id === 'notification-1').read).toBe(true);
  133 |   await page.screenshot({ path: test.info().outputPath('unlocked-notification-route.png') });
  134 | });
  135 | 
  136 | test('AC-041 Control Center pauses and resumes the actual Voice Memos player', async ({ page }) => {
  137 |   await enter(page); await openApp(page, 'Voice Memos');
  138 |   await page.locator('.memo-row').first().click();
  139 |   const audio = page.locator('.app-voice-memos audio');
  140 |   // Use the native player control to establish the actual chosen source.
  141 |   const box = (await audio.boundingBox())!;
  142 |   await page.mouse.click(box.x + 20, box.y + box.height / 2);
  143 |   await expect.poll(() => audio.evaluate(element => !(element as HTMLAudioElement).paused)).toBe(true);
  144 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0.15);
  145 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  146 |   await expect(page.locator('.cc-track')).toContainText('English synthetic sample');
> 147 |   await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
      |                                                                                ^ Error: locator.click: Test timeout of 30000ms exceeded.
  148 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  149 |   const pausedAt = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  150 |   await page.waitForTimeout(300);
  151 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(pausedAt, 1);
  152 |   await page.getByRole('button', { name: 'Play current media', exact: true }).click();
  153 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(pausedAt + 0.15);
  154 |   expect(await page.locator('audio,video').evaluateAll(elements => elements.filter(element => !(element as HTMLMediaElement).paused).length)).toBe(1);
  155 |   await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  156 |   await page.screenshot({ path: test.info().outputPath('control-center-real-player-paused.png') });
  157 | });
  158 | 
```