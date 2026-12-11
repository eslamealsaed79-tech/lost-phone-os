# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-interactions.spec.ts >> R-003 Voice Memos exposes one custom transport over hidden real audio and stops at Home
- Location: e2e\realism-interactions.spec.ts:195:1

# Error details

```
Error: expect(locator).toBeHidden() failed

Locator:  locator('.app-voice-memos').locator('audio')
Expected: hidden
Received: visible
Timeout:  7000ms

Call log:
  - Expect "toBeHidden" locator('.app-voice-memos').locator('audio') with timeout 7000ms
  - waiting for locator('.app-voice-memos').locator('audio')
    17 × locator resolved to <audio controls="" preload="metadata" class="sample-audio" aria-label="Recording playback" src="/lost-phone-os/assets/audio/memo-1.wav"></audio>
       - unexpected value "visible"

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
    - generic "Recording playback" [ref=e77]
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
  164 |     await expect(clock).toBeVisible();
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
> 203 |   await expect(audio).toBeHidden();
      |                       ^ Error: expect(locator).toBeHidden() failed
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