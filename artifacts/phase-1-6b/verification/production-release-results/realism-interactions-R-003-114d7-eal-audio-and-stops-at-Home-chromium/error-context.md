# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-interactions.spec.ts >> R-003 Voice Memos exposes one custom transport over hidden real audio and stops at Home
- Location: e2e\realism-interactions.spec.ts:198:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.click: Test timeout of 60000ms exceeded.
Call log:
  - waiting for locator('.app-voice-memos').getByRole('button', { name: 'Pause recording', exact: true })

```

# Page snapshot

```yaml
- main [ref=e4]:
  - generic [ref=e5]:
    - button "Notifications" [ref=e6] [cursor=pointer]: 10:43
    - button "Control Center" [ref=e7] [cursor=pointer]:
      - generic [ref=e14]: 76%
  - generic [ref=e19]:
    - button "Recordings" [ref=e20] [cursor=pointer]
    - heading "English synthetic sample · Grocery ideas" [level=2] [ref=e23]
    - paragraph [ref=e24]: 15 Apr 2025
    - generic [ref=e58]: 0:00 / 0:09
    - group "Recording controls" [ref=e59]:
      - slider "Seek recording" [disabled] [ref=e60]: "0.4"
      - generic [ref=e61]:
        - button "Back 10 seconds" [disabled] [ref=e62]:
          - generic [ref=e66]: "10"
        - button "Play recording" [disabled] [ref=e67]
        - button "Forward 10 seconds" [disabled] [ref=e70]:
          - generic [ref=e74]: "10"
    - alert [ref=e75]:
      - paragraph [ref=e76]: Playback is unavailable. Try again.
      - button "Retry" [ref=e77] [cursor=pointer]
    - button "Rename" [ref=e78] [cursor=pointer]
  - navigation "Phone navigation" [ref=e79]:
    - button "Go home" [ref=e80] [cursor=pointer]
    - button "Open app switcher" [ref=e81] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e82] [cursor=pointer]
    - button "Help and game controls" [ref=e86] [cursor=pointer]
```

# Test source

```ts
  117 |   const point = await center(bubble);
  118 |   await page.mouse.move(point.x, point.y);
  119 |   await page.mouse.down();
  120 |   try {
  121 |     await page.mouse.move(point.x + 2, point.y, { steps: 1 });
  122 |     await page.waitForTimeout(holdDeadline);
  123 |     await expect(messageActions(page)).toHaveCount(1);
  124 |     await expect(messageActions(page).getByRole('button', { name: 'Reply', exact: true })).toBeVisible();
  125 |   } finally { await page.mouse.up(); }
  126 |   await messageActions(page).getByRole('button', { name: 'Close', exact: true }).click();
  127 |   await syntheticPointer(bubble, 'pointerdown', false);
  128 |   await page.waitForTimeout(holdDeadline);
  129 |   await expect(messageActions(page)).toHaveCount(0);
  130 |   await syntheticPointer(bubble, 'pointerup', false);
  131 | });
  132 | 
  133 | async function edgeBack(page: Page) {
  134 |   await page.locator('.screen').evaluate(async screen => {
  135 |     const rect = screen.getBoundingClientRect();
  136 |     const epoch = performance.now();
  137 |     let sample = 0;
  138 |     const emit = (type: string, x: number) => {
  139 |       const event = new PointerEvent(type, {
  140 |         bubbles: true, cancelable: true, pointerId: 83, pointerType: 'touch',
  141 |         isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1,
  142 |         clientX: rect.left + x, clientY: rect.top + rect.height * .45,
  143 |       });
  144 |       Object.defineProperty(event, 'timeStamp', { value: epoch + sample++ * 16 });
  145 |       screen.dispatchEvent(event);
  146 |     };
  147 |     emit('pointerdown', 3);
  148 |     for (const x of [45, 110, rect.width * .65]) {
  149 |       await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  150 |       emit('pointermove', x);
  151 |     }
  152 |     emit('pointerup', rect.width * .65);
  153 |   });
  154 | }
  155 | 
  156 | test('R-002 Clock keyboard and edge Back dismiss the unsaved alarm editor without leaving Clock', async ({ page }) => {
  157 |   await enter(page);
  158 |   await openApp(page, 'Clock');
  159 |   const clock = page.locator('.app-clock');
  160 |   await clock.getByRole('button', { name: 'Alarms', exact: true }).click();
  161 |   const count = await clock.locator('.alarm-entry').count();
  162 |   for (const mode of ['keyboard', 'edge'] as const) {
  163 |     await clock.getByRole('button', { name: 'Add alarm', exact: true }).click();
  164 |     await clock.getByRole('textbox', { name: 'Alarm label', exact: true }).fill(`Unsaved ${mode} alarm`);
  165 |     if (mode === 'keyboard') await page.keyboard.press('Escape');
  166 |     else await edgeBack(page);
  167 |     await expect(clock).toBeVisible();
  168 |     await expect(clock.locator('.alarm-editor')).toHaveCount(0);
  169 |     await expect(page.locator('.home-screen')).toBeHidden();
  170 |     await expect(clock.locator('.alarm-entry')).toHaveCount(count);
  171 |     await expect(clock).not.toContainText(`Unsaved ${mode} alarm`);
  172 |   }
  173 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  174 |   await openApp(page, 'Clock');
  175 |   await expect(clock.locator('.alarm-editor')).toHaveCount(0);
  176 |   await expect(clock.locator('.alarm-entry')).toHaveCount(count);
  177 | });
  178 | 
  179 | test('R-004 Calculator preview shows 5 and protected Notes remain redacted', async ({ page }) => {
  180 |   await enter(page);
  181 |   await openApp(page, 'Notes');
  182 |   await page.locator('.app-notes .note-card').filter({ hasText: 'Private note' }).click();
  183 |   await expect(page.locator('.app-notes .resource-unlock')).toBeVisible();
  184 |   await openApp(page, 'Calculator');
  185 |   const calculator = page.locator('.app-calculator');
  186 |   for (const name of ['2', '+', '3', '=']) await calculator.getByRole('button', { name, exact: true }).click();
  187 |   await expect(calculator.locator('.calc-display b')).toHaveText('5');
  188 |   await page.getByRole('button', { name: 'Open app switcher', exact: true }).click();
  189 |   const preview = page.locator('.switcher-card[data-app-id="calculator"] .preview-result');
  190 |   await expect(preview).toHaveText('5');
  191 |   const privatePreview = page.locator('.switcher-card[data-app-id="notes"]');
  192 |   await expect(privatePreview).toContainText('Private note · Locked');
  193 |   await expect(privatePreview).not.toContainText(/Ideas for Mum|Flowers|chocolate cake|handwritten card|Ask Baba/);
  194 |   await page.locator('.switcher-overlay').getByRole('button', { name: 'Open Calculator', exact: true }).click();
  195 |   await expect(calculator.locator('.calc-display b')).toHaveText('5');
  196 | });
  197 | 
  198 | test('R-003 Voice Memos exposes one custom transport over hidden real audio and stops at Home', async ({ page }) => {
  199 |   await enter(page);
  200 |   await openApp(page, 'Voice Memos');
  201 |   const voice = page.locator('.app-voice-memos');
  202 |   // This is the accurately labeled inherited sample, not a claimed character asset.
  203 |   await voice.locator('.memo-row').filter({ hasText: 'English synthetic sample · Grocery ideas' }).click();
  204 |   const audio = voice.locator('audio');
  205 |   await expect(audio).toHaveCount(1);
  206 |   await expect(audio).toBeHidden();
  207 |   await expect(audio).not.toHaveAttribute('controls');
  208 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).controls)).toBe(false);
  209 |   await expect(voice.getByRole('group', { name: 'Recording controls', exact: true })).toHaveCount(1);
  210 |   const play = voice.getByRole('button', { name: 'Play recording', exact: true });
  211 |   await expect(play).toBeEnabled();
  212 |   const duration = await audio.evaluate(element => (element as HTMLAudioElement).duration);
  213 |   expect(duration).toBeGreaterThan(0);
  214 |   expect(Number.isFinite(duration)).toBe(true);
  215 |   await play.click();
  216 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(.2);
> 217 |   await voice.getByRole('button', { name: 'Pause recording', exact: true }).click();
      |                                                                             ^ Error: locator.click: Test timeout of 60000ms exceeded.
  218 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  219 |   const pausedAt = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  220 |   await page.waitForTimeout(250);
  221 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(pausedAt, 1);
  222 | 
  223 |   const seek = voice.getByRole('slider', { name: 'Seek recording', exact: true });
  224 |   await seek.focus();
  225 |   await page.keyboard.press('End');
  226 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(duration - .3);
  227 |   await voice.getByRole('button', { name: 'Back 10 seconds', exact: true }).click();
  228 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeLessThan(.05);
  229 |   await play.click();
  230 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(.2);
  231 |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  232 |   await expect(page.locator('.home-screen')).toBeVisible();
  233 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  234 |   const stoppedAt = await audio.evaluate(element => (element as HTMLAudioElement).currentTime);
  235 |   await page.waitForTimeout(250);
  236 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(stoppedAt, 1);
  237 |   await openApp(page, 'Voice Memos');
  238 |   await expect(play).toBeEnabled();
  239 |   await expect(audio).toHaveCount(1);
  240 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).error?.code ?? null)).toBeNull();
  241 |   expect(await audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeCloseTo(stoppedAt, 1);
  242 |   await play.click();
  243 |   await expect.poll(() => audio.evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(stoppedAt + .1);
  244 |   await voice.getByRole('button', { name: 'Pause recording', exact: true }).click();
  245 | });
  246 | 
```