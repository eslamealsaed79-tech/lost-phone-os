# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-supplemental.spec.ts >> AC-041 Control Center pauses and resumes the actual Voice Memos player
- Location: e2e\phase15-supplemental.spec.ts:136:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false

Call Log:
- Timeout 7000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e16]: 76%
  - generic [ref=e21]:
    - button "Recordings" [ref=e22] [cursor=pointer]
    - heading "English synthetic sample · Grocery ideas" [level=2] [ref=e25]
    - paragraph [ref=e26]: 15 Apr 2025
    - generic [ref=e60]: 0:00 / 0:09
    - group "Recording controls" [ref=e61]:
      - slider "Seek recording" [ref=e62]: "0"
      - generic [ref=e63]:
        - button "Back 10 seconds" [ref=e64] [cursor=pointer]:
          - generic [ref=e68]: "10"
        - button "Play recording" [ref=e69] [cursor=pointer]
        - button "Forward 10 seconds" [ref=e72] [cursor=pointer]:
          - generic [ref=e76]: "10"
    - generic "Recording playback" [active] [ref=e77]
    - button "Rename" [ref=e78] [cursor=pointer]
  - navigation "Phone navigation" [ref=e79]:
    - button "Go home" [ref=e80] [cursor=pointer]
    - button "Open app switcher" [ref=e81] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e82] [cursor=pointer]
    - button "Help and game controls" [ref=e83] [cursor=pointer]
```

# Test source

```ts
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
  137 |   test.setTimeout(45_000);
  138 |   await enter(page);
  139 |   // Establish a completed installation before testing player controls. First-install
  140 |   // interruption and repair are covered by the separate retained offline report.
  141 |   await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10_000 });
  142 |   const cacheStatus = await page.evaluate(() => new Promise<{ ready?: boolean; completed?: number; total?: number }>((resolve, reject) => {
  143 |     const channel = new MessageChannel();
  144 |     const timer = setTimeout(() => { channel.port1.close(); reject(new Error('Cache status timeout')); }, 5000);
  145 |     channel.port1.onmessage = event => { clearTimeout(timer); channel.port1.close(); resolve(event.data); };
  146 |     navigator.serviceWorker.controller!.postMessage({ type: 'QAMAR_CACHE_STATUS' }, [channel.port2]);
  147 |   }));
  148 |   expect(cacheStatus.ready).toBe(true); expect(cacheStatus.completed).toBe(cacheStatus.total);
  149 |   await test.info().attach('installed-cache', { body: JSON.stringify(cacheStatus), contentType: 'application/json' });
  150 |   await openApp(page, 'Voice Memos');
  151 |   await page.locator('.memo-row').first().click();
  152 |   const audio = page.locator('.app-voice-memos audio');
  153 |   try {
  154 |   await expect.poll(() => audio.evaluate(element => Number.isFinite((element as HTMLAudioElement).duration) && (element as HTMLAudioElement).readyState >= 2 && !(element as HTMLAudioElement).error)).toBe(true);
  155 |   // Use the native player control to establish the actual chosen source.
  156 |   const box = (await audio.boundingBox())!;
  157 |   await page.mouse.click(box.x + 20, box.y + box.height / 2);
> 158 |   await expect.poll(() => audio.evaluate(element => !(element as HTMLAudioElement).paused)).toBe(true);
      |                                                                                             ^ Error: expect(received).toBe(expected) // Object.is equality
  159 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0.15);
  160 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).error)).toBeNull();
  161 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  162 |   await expect(page.locator('.cc-track')).toContainText('English synthetic sample');
  163 |   await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  164 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  165 |   const pausedAt = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  166 |   await page.waitForTimeout(300);
  167 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(pausedAt, 1);
  168 |   await page.getByRole('button', { name: 'Play current media', exact: true }).click();
  169 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(pausedAt + 0.15);
  170 |   expect(await page.locator('audio,video').evaluateAll(elements => elements.filter(element => !(element as HTMLMediaElement).paused).length)).toBe(1);
  171 |   await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  172 |   await page.screenshot({ path: test.info().outputPath('control-center-real-player-paused.png') });
  173 |   } finally {
  174 |     const observed = await audio.evaluate(element => {
  175 |       const media = element as HTMLAudioElement;
  176 |       return { src: media.currentSrc, currentTime: media.currentTime, duration: media.duration, paused: media.paused, ended: media.ended, readyState: media.readyState, networkState: media.networkState, error: media.error && { code: media.error.code, message: media.error.message }, controller: navigator.serviceWorker.controller?.scriptURL };
  177 |     });
  178 |     await test.info().attach('actual-player-state', { body: JSON.stringify(observed), contentType: 'application/json' });
  179 |   }
  180 | });
  181 | 
```