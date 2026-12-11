# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-interactions.spec.ts >> R-002 Clock keyboard and edge Back dismiss the unsaved alarm editor without leaving Clock
- Location: e2e\realism-interactions.spec.ts:153:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  locator('.app-clock')
Expected: visible
Received: hidden
Timeout:  7000ms

Call log:
  - Expect "toBeVisible" locator('.app-clock') with timeout 7000ms
  - waiting for locator('.app-clock')
    17 × locator resolved to <section inert="" dir="ltr" hidden="" aria-hidden="true" class="app-view app-clock ">…</section>
       - unexpected value "hidden"

```

```yaml
- main:
  - button "Notifications": 10:42
  - button "Control Center": 76%
  - button "Open calendar":
    - text: Apr Wed
    - strong: "16"
    - text: Transit presentation
    - time: "Next: Thu 11:00"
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
  - navigation "Phone navigation":
    - button "Go home"
    - button "Open app switcher": •••
  - button "Lock device"
  - button "Help and game controls"
```

# Test source

```ts
  64  |     await syntheticPointer(bubble, cancellation);
  65  |     await page.waitForTimeout(holdDeadline);
  66  |     await expect(messageActions(page)).toHaveCount(0);
  67  |     await expect(page.locator('.app-messages .thread')).toBeVisible();
  68  |   });
  69  | }
  70  | 
  71  | test('R-001 Messages movement beyond slop and window blur cancel a held press', async ({ page }) => {
  72  |   await enter(page);
  73  |   const bubble = await conversation(page);
  74  |   const point = await center(bubble);
  75  |   await page.mouse.move(point.x, point.y);
  76  |   await page.mouse.down();
  77  |   try {
  78  |     await page.mouse.move(point.x + 16, point.y, { steps: 2 });
  79  |     await page.waitForTimeout(holdDeadline);
  80  |     await expect(messageActions(page)).toHaveCount(0);
  81  |   } finally { await page.mouse.up(); }
  82  | 
  83  |   await page.mouse.move(point.x, point.y);
  84  |   await page.mouse.down();
  85  |   try {
  86  |     // Browser/window ownership loss is deterministic across headless engines.
  87  |     await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  88  |     await page.waitForTimeout(holdDeadline);
  89  |     await expect(messageActions(page)).toHaveCount(0);
  90  |   } finally { await page.mouse.up(); }
  91  | });
  92  | 
  93  | test('R-001 Messages suspension prevents a late menu when the thread is reopened', async ({ page }) => {
  94  |   await enter(page);
  95  |   const bubble = await conversation(page);
  96  |   const point = await center(bubble);
  97  |   await page.mouse.move(point.x, point.y);
  98  |   await page.mouse.down();
  99  |   try {
  100 |     // Home is a real keyboard action while the pointer is still held.
  101 |     await page.keyboard.press('Home');
  102 |     await expect(page.locator('.home-screen')).toBeVisible();
  103 |     await page.waitForTimeout(holdDeadline);
  104 |     await expect(messageActions(page)).toHaveCount(0);
  105 |   } finally { await page.mouse.up(); }
  106 |   await openApp(page, 'Messages');
  107 |   await expect(page.locator('.app-messages .thread')).toBeVisible();
  108 |   await expect(messageActions(page)).toHaveCount(0);
  109 | });
  110 | 
  111 | test('R-001 Messages primary long press tolerates 2px jitter and ignores a secondary pointer', async ({ page }) => {
  112 |   await enter(page);
  113 |   const bubble = await conversation(page);
  114 |   const point = await center(bubble);
  115 |   await page.mouse.move(point.x, point.y);
  116 |   await page.mouse.down();
  117 |   try {
  118 |     await page.mouse.move(point.x + 2, point.y, { steps: 1 });
  119 |     await page.waitForTimeout(holdDeadline);
  120 |     await expect(messageActions(page)).toHaveCount(1);
  121 |     await expect(messageActions(page).getByRole('button', { name: 'Reply', exact: true })).toBeVisible();
  122 |   } finally { await page.mouse.up(); }
  123 |   await messageActions(page).getByRole('button', { name: 'Close', exact: true }).click();
  124 |   await syntheticPointer(bubble, 'pointerdown', false);
  125 |   await page.waitForTimeout(holdDeadline);
  126 |   await expect(messageActions(page)).toHaveCount(0);
  127 |   await syntheticPointer(bubble, 'pointerup', false);
  128 | });
  129 | 
  130 | async function edgeBack(page: Page) {
  131 |   await page.locator('.screen').evaluate(async screen => {
  132 |     const rect = screen.getBoundingClientRect();
  133 |     const epoch = performance.now();
  134 |     let sample = 0;
  135 |     const emit = (type: string, x: number) => {
  136 |       const event = new PointerEvent(type, {
  137 |         bubbles: true, cancelable: true, pointerId: 83, pointerType: 'touch',
  138 |         isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1,
  139 |         clientX: rect.left + x, clientY: rect.top + rect.height * .45,
  140 |       });
  141 |       Object.defineProperty(event, 'timeStamp', { value: epoch + sample++ * 16 });
  142 |       screen.dispatchEvent(event);
  143 |     };
  144 |     emit('pointerdown', 3);
  145 |     for (const x of [45, 110, rect.width * .65]) {
  146 |       await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  147 |       emit('pointermove', x);
  148 |     }
  149 |     emit('pointerup', rect.width * .65);
  150 |   });
  151 | }
  152 | 
  153 | test('R-002 Clock keyboard and edge Back dismiss the unsaved alarm editor without leaving Clock', async ({ page }) => {
  154 |   await enter(page);
  155 |   await openApp(page, 'Clock');
  156 |   const clock = page.locator('.app-clock');
  157 |   await clock.getByRole('button', { name: 'Alarms', exact: true }).click();
  158 |   const count = await clock.locator('.alarm-entry').count();
  159 |   for (const mode of ['keyboard', 'edge'] as const) {
  160 |     await clock.getByRole('button', { name: 'Add alarm', exact: true }).click();
  161 |     await clock.getByRole('textbox', { name: 'Alarm label', exact: true }).fill(`Unsaved ${mode} alarm`);
  162 |     if (mode === 'keyboard') await page.keyboard.press('Escape');
  163 |     else await edgeBack(page);
> 164 |     await expect(clock).toBeVisible();
      |                         ^ Error: expect(locator).toBeVisible() failed
  165 |     await expect(clock.locator('.alarm-editor')).toHaveCount(0);
  166 |     await expect(page.locator('.home-screen')).toBeHidden();
  167 |     await expect(clock.locator('.alarm-entry')).toHaveCount(count);
  168 |     await expect(clock).not.toContainText(`Unsaved ${mode} alarm`);
  169 |   }
  170 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  171 |   await openApp(page, 'Clock');
  172 |   await expect(clock.locator('.alarm-editor')).toHaveCount(0);
  173 |   await expect(clock.locator('.alarm-entry')).toHaveCount(count);
  174 | });
  175 | 
  176 | test('R-004 Calculator preview shows 5 and protected Notes remain redacted', async ({ page }) => {
  177 |   await enter(page);
  178 |   await openApp(page, 'Notes');
  179 |   await page.locator('.app-notes .note-card').filter({ hasText: 'Private note' }).click();
  180 |   await expect(page.locator('.app-notes .resource-unlock')).toBeVisible();
  181 |   await openApp(page, 'Calculator');
  182 |   const calculator = page.locator('.app-calculator');
  183 |   for (const name of ['2', '+', '3', '=']) await calculator.getByRole('button', { name, exact: true }).click();
  184 |   await expect(calculator.locator('.calc-display b')).toHaveText('5');
  185 |   await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  186 |   const preview = page.locator('.switcher-card[data-app-id="calculator"] .preview-result');
  187 |   await expect(preview).toHaveText('5');
  188 |   const privatePreview = page.locator('.switcher-card[data-app-id="notes"]');
  189 |   await expect(privatePreview).toContainText('Private note · Locked');
  190 |   await expect(privatePreview).not.toContainText(/Ideas for Mum|Flowers|chocolate cake|handwritten card|Ask Baba/);
  191 |   await page.locator('.switcher-overlay').getByRole('button', { name: 'Open Calculator', exact: true }).click();
  192 |   await expect(calculator.locator('.calc-display b')).toHaveText('5');
  193 | });
  194 | 
  195 | test('R-003 Voice Memos exposes one custom transport over hidden real audio and stops at Home', async ({ page }) => {
  196 |   await enter(page);
  197 |   await openApp(page, 'Voice Memos');
  198 |   const voice = page.locator('.app-voice-memos');
  199 |   // This is the accurately labeled inherited sample, not a claimed character asset.
  200 |   await voice.locator('.memo-row').filter({ hasText: 'English synthetic sample · Grocery ideas' }).click();
  201 |   const audio = voice.locator('audio');
  202 |   await expect(audio).toHaveCount(1);
  203 |   await expect(audio).toBeHidden();
  204 |   await expect(audio).not.toHaveAttribute('controls');
  205 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).controls)).toBe(false);
  206 |   await expect(voice.getByRole('group', { name: 'Recording controls', exact: true })).toHaveCount(1);
  207 |   const play = voice.getByRole('button', { name: 'Play recording', exact: true });
  208 |   await expect(play).toBeEnabled();
  209 |   const duration = await audio.evaluate(element => (element as HTMLAudioElement).duration);
  210 |   expect(duration).toBeGreaterThan(0);
  211 |   expect(Number.isFinite(duration)).toBe(true);
  212 |   await play.click();
  213 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(.2);
  214 |   await voice.getByRole('button', { name: 'Pause recording', exact: true }).click();
  215 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  216 |   const pausedAt = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  217 |   await page.waitForTimeout(250);
  218 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(pausedAt, 1);
  219 | 
  220 |   const seek = voice.getByRole('slider', { name: 'Seek recording', exact: true });
  221 |   await seek.focus();
  222 |   await page.keyboard.press('End');
  223 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(duration - .3);
  224 |   await voice.getByRole('button', { name: 'Back 10 seconds', exact: true }).click();
  225 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBe(0);
  226 |   await play.click();
  227 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(.2);
  228 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  229 |   await expect(page.locator('.home-screen')).toBeVisible();
  230 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  231 |   const stoppedAt = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  232 |   await page.waitForTimeout(250);
  233 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(stoppedAt, 1);
  234 |   await openApp(page, 'Voice Memos');
  235 |   await expect(play).toBeEnabled();
  236 |   await expect(audio).toHaveCount(1);
  237 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(stoppedAt, 1);
  238 | });
  239 | 
```