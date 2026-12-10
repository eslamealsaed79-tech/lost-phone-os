# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-supplemental.spec.ts >> AC-034 ordinary edge scrolling preserves the current app and detail route
- Location: e2e\phase15-supplemental.spec.ts:49:1

# Error details

```
Error: mouse.wheel: Mouse wheel is not supported in mobile WebKit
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
            - text: يا بنتي فين الشاحن اللي كان معاكي
            - time [ref=e39]: 18:22
          - button "Message actions" [ref=e40] [cursor=pointer]: ···
      - generic [ref=e42]:
        - generic [ref=e43]:
          - text: بتاع اللابتوب مش الموبايل 😂
          - time [ref=e44]: 18:23
        - button "Message actions" [ref=e45] [cursor=pointer]: ···
      - generic [ref=e47]:
        - generic [ref=e48]:
          - text: في الشنطة الزرقا، هجيبه بكرة
          - time [ref=e49]:
            - text: 18:40
            - generic [ref=e50]: ✓✓
        - button "Message actions" [ref=e51] [cursor=pointer]: ···
      - generic [ref=e52]:
        - generic [ref=e53]: 15/04/2025
        - generic [ref=e54]:
          - generic [ref=e55]:
            - text: أنا عند الكافيه خلاص، خدي وقتك
            - time [ref=e56]: 16:41
          - button "Message actions" [ref=e57] [cursor=pointer]: ···
      - generic [ref=e59]:
        - generic [ref=e60]:
          - text: نازلة من المحطة، عشر دقايق
          - time [ref=e61]:
            - text: 16:48
            - generic [ref=e62]: ✓✓
        - button "Message actions" [ref=e63] [cursor=pointer]: ···
      - generic [ref=e65]:
        - generic [ref=e66]:
          - text: طلبتلك آيس لاتيه، نفس بتاع كل مرة
          - time [ref=e67]: 17:05
        - button "Message actions" [ref=e68] [cursor=pointer]: ···
      - generic [ref=e70]:
        - generic [ref=e71]:
          - text: وصلت البيت؟
          - time [ref=e72]:
            - text: 18:37
            - generic [ref=e73]: ✓✓
        - button "Message actions" [ref=e74] [cursor=pointer]: ···
      - generic [ref=e76]:
        - generic [ref=e77]:
          - text: لسه في الطريق 😭 الزحمة فظيعة
          - time [ref=e78]: 19:12
        - button "Message actions" [ref=e79] [cursor=pointer]: ···
      - generic [ref=e81]:
        - generic [ref=e82]:
          - text: انتي صاحية
          - time [ref=e83]: 22:43
        - button "Message actions" [ref=e84] [cursor=pointer]: ···
      - generic [ref=e86]:
        - generic [ref=e87]:
          - text: مايااا
          - time [ref=e88]: 22:44
        - button "Message actions" [ref=e89] [cursor=pointer]: ···
      - generic [ref=e91]:
        - generic [ref=e92]:
          - text: ايه ياعم 😂
          - time [ref=e93]:
            - text: 22:47
            - generic [ref=e94]: ✓✓
          - text: 😂
        - button "Message actions" [ref=e95] [cursor=pointer]: ···
      - generic [ref=e97]:
        - generic [ref=e98]:
          - text: هتنزلي بكرة؟
          - time [ref=e99]: 22:48
        - button "Message actions" [ref=e100] [cursor=pointer]: ···
      - generic [ref=e102]:
        - generic [ref=e103]:
          - text: غالبا اه بس عندي تسليم
          - time [ref=e104]:
            - text: 23:02
            - generic [ref=e105]: ✓✓
        - button "Message actions" [ref=e106] [cursor=pointer]: ···
      - generic [ref=e108]:
        - generic [ref=e109]:
          - text: طب السبت تلاتة ونص زي ما اتفقنا
          - time [ref=e110]: 23:03
        - button "Message actions" [ref=e111] [cursor=pointer]: ···
      - generic [ref=e112]:
        - generic [ref=e113]: 16/04/2025
        - generic [ref=e114]:
          - generic [ref=e115]:
            - text: صباح الخير يا نومة
            - time [ref=e116]: 09:14
          - button "Message actions" [ref=e117] [cursor=pointer]: ···
      - generic [ref=e119]:
        - generic [ref=e120]:
          - text: بصي الإيصال ده، نسينا نطلب حاجة لمريم 😂
          - button [ref=e122] [cursor=pointer]:
            - img "Cafe receipt · 15 April" [ref=e123]
          - time [ref=e124]: 09:42
        - button "Message actions" [ref=e125] [cursor=pointer]: ···
      - generic [ref=e127]:
        - generic [ref=e128]:
          - text: هكلمك بعد ما اخلص
          - time [ref=e129]: 09:43
        - button "Message actions" [ref=e130] [cursor=pointer]: ···
    - generic [ref=e131]:
      - button "Attach" [ref=e132] [cursor=pointer]
      - textbox "Message text" [ref=e134]:
        - /placeholder: Message
      - button "Send message" [disabled] [ref=e135]
  - navigation "Phone navigation" [ref=e139]:
    - button "Go home" [ref=e140] [cursor=pointer]
    - button "Open app switcher" [ref=e141] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e142] [cursor=pointer]
    - button "Help and game controls" [ref=e143] [cursor=pointer]
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | 
  3   | // Supplemental acceptance gaps only; all mutations use the normal optimized UI.
  4   | // Saved state is observed read-only to establish event ordering and cancellation.
  5   | const errors = new WeakMap<Page, string[]>();
  6   | test.beforeEach(({ page }) => {
  7   |   const observed: string[] = []; errors.set(page, observed);
  8   |   page.on('pageerror', error => observed.push(error.message));
  9   | });
  10  | test.afterEach(({ page }) => { expect(errors.get(page)).toEqual([]); });
  11  | async function enter(page: Page) {
  12  |   await page.goto('./');
  13  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  14  | }
  15  | async function openApp(page: Page, name: string) {
  16  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  17  |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  18  |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  19  |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  20  | }
  21  | async function saved(page: Page) {
  22  |   return page.evaluate(() => JSON.parse(localStorage.getItem('qamar-runtime-v2') ?? '{}'));
  23  | }
  24  | 
  25  | test('AC-027 selected wallpaper and theme persist with legible Home controls', async ({ page }) => {
  26  |   await enter(page); await openApp(page, 'Settings');
  27  |   await page.locator('.app-settings').getByRole('button', { name: 'Wallpaper', exact: true }).click();
  28  |   const option = page.getByRole('button', { name: 'Set wallpaper photo-4', exact: true });
  29  |   await option.click(); await expect(option).toHaveAttribute('aria-pressed', 'true');
  30  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  31  |   await expect(page.locator('.home-screen')).toHaveAttribute('style', /photo-04\.jpg/);
  32  |   await expect(page.locator('.home-screen .app-grid')).toBeInViewport();
  33  |   await page.screenshot({ path: test.info().outputPath('wallpaper-light.png') });
  34  |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  35  |   await page.getByRole('button', { name: 'Dark mode', exact: true }).click();
  36  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  37  |   await page.reload();
  38  |   await expect(page.locator('.device')).toHaveAttribute('data-theme', 'dark');
  39  |   await expect(page.locator('.home-screen')).toHaveAttribute('style', /photo-04\.jpg/);
  40  |   await expect(page.locator('.home-screen .app-grid')).toBeInViewport();
  41  |   const label = page.locator('.home-screen .app-item span').last();
  42  |   const ink = await label.evaluate(element => ({ color: getComputedStyle(element).color, shadow: getComputedStyle(element).textShadow }));
  43  |   expect(ink.color).toBe('rgb(255, 255, 255)'); expect(ink.shadow).not.toBe('none');
  44  |   await page.screenshot({ path: test.info().outputPath('wallpaper-dark-restored.png') });
  45  |   await openApp(page, 'Settings');
  46  |   await expect(page.getByRole('button', { name: 'Set wallpaper photo-4', exact: true })).toHaveAttribute('aria-pressed', 'true');
  47  | });
  48  | 
  49  | test('AC-034 ordinary edge scrolling preserves the current app and detail route', async ({ page }) => {
  50  |   await enter(page); await openApp(page, 'Messages');
  51  |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  52  |   const messages = page.locator('.app-messages .message-list');
  53  |   const box = (await messages.boundingBox())!;
  54  |   const before = await messages.evaluate(element => element.scrollTop);
  55  |   await page.mouse.move(box.x + 10, box.y + box.height - 12);
> 56  |   await page.mouse.wheel(0, -470);
      |                    ^ Error: mouse.wheel: Mouse wheel is not supported in mobile WebKit
  57  |   await expect.poll(() => messages.evaluate(element => element.scrollTop)).toBeLessThan(before - 30);
  58  |   await expect(page.locator('.app-messages .thread')).toBeVisible();
  59  |   // A vertical pointer stroke near the left edge must not become horizontal Back.
  60  |   await page.mouse.move(box.x + 9, box.y + 80); await page.mouse.down();
  61  |   await page.mouse.move(box.x + 11, box.y + 220, { steps: 8 }); await page.mouse.up();
  62  |   await expect(page.locator('.app-messages .thread')).toBeVisible();
  63  |   await expect(page.locator('.home-screen')).toBeHidden();
  64  |   await expect(page.locator('.switcher-overlay,.notifications-overlay,.control-overlay')).toHaveCount(0);
  65  |   // Wheel scrolling just above the Home gesture strip retains the route as well.
  66  |   const screen = (await page.locator('.screen').boundingBox())!;
  67  |   await page.mouse.move(screen.x + screen.width / 2, screen.y + screen.height - 44);
  68  |   await page.mouse.wheel(0, 280);
  69  |   await expect(page.locator('.app-messages .thread')).toBeVisible();
  70  |   await page.screenshot({ path: test.info().outputPath('edge-scroll-route.png') });
  71  | });
  72  | 
  73  | test('AC-036 dismiss clears app route and reset clears stale cards and pending timer', async ({ page }) => {
  74  |   test.setTimeout(40_000);
  75  |   await enter(page); await openApp(page, 'Messages');
  76  |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  77  |   await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  78  |   await page.getByRole('button', { name: 'Dismiss Messages', exact: true }).click();
  79  |   await expect(page.getByRole('button', { name: 'Open Messages', exact: true })).toHaveCount(0);
  80  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  81  |   await openApp(page, 'Messages');
  82  |   await expect(page.locator('.app-messages .conversation-row').first()).toBeVisible();
  83  |   await expect(page.locator('.app-messages .thread')).toHaveCount(0);
  84  |   await openApp(page, 'Clock');
  85  |   await page.locator('.app-clock').getByRole('button', { name: 'Timer', exact: true }).click();
  86  |   await page.getByRole('spinbutton', { name: 'Timer minutes', exact: true }).fill('0.2');
  87  |   await page.getByRole('button', { name: 'Start timer', exact: true }).click();
  88  |   await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  89  |   const before = await saved(page); expect(before.jobs.some((job: { kind: string }) => job.kind.includes('timer'))).toBe(true);
  90  |   await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  91  |   await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  92  |   await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  93  |   await expect(page.locator('.home-screen')).toBeVisible();
  94  |   await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  95  |   await expect(page.locator('.switcher-card')).toHaveCount(0);
  96  |   await expect(page.locator('.switcher-overlay')).toContainText('No recent apps');
  97  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  98  |   await page.waitForTimeout(12_500); // Beyond the canceled timer's actual due time.
  99  |   const after = await saved(page);
  100 |   expect(after.sessionId).not.toBe(before.sessionId);
  101 |   expect(after.jobs.some((job: { kind: string }) => job.kind.includes('timer'))).toBe(false);
  102 |   expect(after.journal.some((event: { type: string }) => event.type === 'TIMER_DUE')).toBe(false);
  103 |   await expect(page.locator('.notification-banner,.clock-alert')).toHaveCount(0);
  104 | });
  105 | 
  106 | test('AC-037 locked notification defers its exact deep link until unlock and emits once', async ({ page }) => {
  107 |   await enter(page); await openApp(page, 'Notes');
  108 |   await page.locator('.note-card').first().click();
  109 |   await page.getByRole('button', { name: 'Lock device', exact: true }).click();
  110 |   const notification = page.locator('.lock-notification').filter({ hasText: 'Messages' });
  111 |   await expect(notification).toContainText('Notification');
  112 |   await expect(notification).not.toContainText('الإيصال');
  113 |   await notification.click();
  114 |   await expect(page.locator('.passcode')).toBeVisible();
  115 |   await expect(page.locator('.device-workspace')).toHaveAttribute('aria-hidden', 'true');
  116 |   const before = await saved(page);
  117 |   expect(before.current).toBe('notes');
  118 |   expect(before.journal.filter((event: { type: string }) => event.type === 'NOTIFICATION_OPENED')).toHaveLength(0);
  119 |   for (const digit of '0426') await page.getByRole('button', { name: `Digit ${digit}`, exact: true }).click();
  120 |   await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  121 |   await expect(page.locator('.app-messages .thread-profile')).toContainText('Sara Hassan');
  122 |   await expect.poll(async () => (await saved(page)).journal.filter((event: { type: string }) => event.type === 'NOTIFICATION_OPENED').length).toBe(1);
  123 |   const after = await saved(page);
  124 |   const open = after.journal.find((event: { type: string }) => event.type === 'NOTIFICATION_OPENED');
  125 |   expect(open.payload.notificationId).toBe('notification-1');
  126 |   expect(after.appState.messages.selected).toBe('conv-sara');
  127 |   expect(after.notifications.find((item: { id: string }) => item.id === 'notification-1').read).toBe(true);
  128 |   await page.screenshot({ path: test.info().outputPath('unlocked-notification-route.png') });
  129 | });
  130 | 
  131 | test('AC-041 Control Center pauses and resumes the actual Voice Memos player', async ({ page }) => {
  132 |   await enter(page); await openApp(page, 'Voice Memos');
  133 |   await page.locator('.memo-row').first().click();
  134 |   const audio = page.locator('.app-voice-memos audio');
  135 |   // Use the native player control to establish the actual chosen source.
  136 |   const box = (await audio.boundingBox())!;
  137 |   await page.mouse.click(box.x + 20, box.y + box.height / 2);
  138 |   await expect.poll(() => audio.evaluate(element => !(element as HTMLAudioElement).paused)).toBe(true);
  139 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0.15);
  140 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  141 |   await expect(page.locator('.cc-track')).toContainText('English synthetic sample');
  142 |   await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  143 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  144 |   const pausedAt = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  145 |   await page.waitForTimeout(300);
  146 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(pausedAt, 1);
  147 |   await page.getByRole('button', { name: 'Play current media', exact: true }).click();
  148 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(pausedAt + 0.15);
  149 |   expect(await page.locator('audio,video').evaluateAll(elements => elements.filter(element => !(element as HTMLMediaElement).paused).length)).toBe(1);
  150 |   await page.getByRole('button', { name: 'Pause current media', exact: true }).click();
  151 |   await page.screenshot({ path: test.info().outputPath('control-center-real-player-paused.png') });
  152 | });
  153 | 
```