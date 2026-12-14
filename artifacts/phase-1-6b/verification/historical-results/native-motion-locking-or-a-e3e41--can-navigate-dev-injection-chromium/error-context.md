# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: native-motion.spec.ts >> locking or an incoming call during a held gesture cancels it before release can navigate @dev-injection
- Location: e2e\native-motion.spec.ts:280:1

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4188/lost-phone-os/?dev=1
Call log:
  - navigating to "http://127.0.0.1:4188/lost-phone-os/?dev=1", waiting until "load"

```

```
Error: No uncaught browser errors

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "Failed to read the 'localStorage' property from 'Window': Access is denied for this document.",
+ ]
```

# Test source

```ts
  1   | import { expect, test, type Locator, type Page } from '@playwright/test';
  2   | 
  3   | // These tests exercise the shell's real input handlers. Synthetic pointer streams
  4   | // give cancellation and velocity deterministic coverage on all three engines;
  5   | // the scrolling case uses the browser's native wheel path instead.
  6   | test.setTimeout(90_000);
  7   | 
  8   | const browserErrors = new WeakMap<Page, string[]>();
  9   | test.beforeEach(({ page }) => {
  10  |   const errors: string[] = [];
  11  |   browserErrors.set(page, errors);
  12  |   page.on('pageerror', error => errors.push(error.message));
  13  | });
  14  | test.afterEach(({ page }) => {
> 15  |   expect.soft(browserErrors.get(page) ?? [], 'No uncaught browser errors').toEqual([]);
      |                                                                            ^ Error: No uncaught browser errors
  16  | });
  17  | 
  18  | const save = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('qamar-runtime-v2')!) as {
  19  |   current: string | null;
  20  |   recent: string[];
  21  |   appState: Record<string, Record<string, unknown>>;
  22  |   content: { apps: { id: string; label: { en: string } }[] };
  23  | });
  24  | 
  25  | async function enter(page: Page) {
  26  |   await page.addInitScript(() => localStorage.setItem('qamar-intro', '1'));
  27  |   await page.goto('./?dev=1');
  28  |   await expect(page.locator('.home-screen')).toBeVisible();
  29  | }
  30  | 
  31  | async function openApp(page: Page, name: string) {
  32  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  33  |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  34  |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  35  |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  36  | }
  37  | 
  38  | type Point = { x: number; y: number };
  39  | async function stream(page: Page, points: Point[], cancel = false, clickSelector?: string, sampleMs?: number) {
  40  |   return page.locator('.screen').evaluate(async (screen, input) => {
  41  |     const rect = screen.getBoundingClientRect();
  42  |     const target = input.clickSelector ? screen.querySelector(input.clickSelector)! : screen;
  43  |     let sample = 0;
  44  |     const epoch = performance.now();
  45  |     const emit = (type: string, point: Point) => {
  46  |       const event = new PointerEvent(type, {
  47  |       bubbles: true, cancelable: true, pointerId: 41, pointerType: 'touch', isPrimary: true,
  48  |       button: 0, buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1,
  49  |       clientX: rect.left + point.x, clientY: rect.top + point.y,
  50  |       });
  51  |       // Explicit sample times make the velocity contract independent of headless
  52  |       // frame scheduling. The CDP case below separately exercises real timestamps.
  53  |       if (input.sampleMs !== undefined) Object.defineProperty(event, 'timeStamp', { value: epoch + sample++ * input.sampleMs });
  54  |       return target.dispatchEvent(event);
  55  |     };
  56  |     emit('pointerdown', input.points[0]);
  57  |     for (const point of input.points.slice(1)) {
  58  |       await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  59  |       emit('pointermove', point);
  60  |     }
  61  |     const transforms = [...screen.querySelectorAll<HTMLElement>('.home-screen,.home-page-track,.app-grid,.app-view,.overlay,.lock-screen,.folder-sheet')]
  62  |       .filter(element => !element.closest('[hidden]'))
  63  |       .map(element => ({ className: element.className, transform: getComputedStyle(element).transform }));
  64  |     emit(input.cancel ? 'pointercancel' : 'pointerup', input.points.at(-1)!);
  65  |     // Browsers synthesize a click after touch release. Reproduce that final event
  66  |     // explicitly because dispatchEvent intentionally doesn't synthesize it.
  67  |     if (input.clickSelector) target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
  68  |     return transforms;
  69  |   }, { points, cancel, clickSelector, sampleMs });
  70  | }
  71  | 
  72  | async function outline(control: Locator) {
  73  |   return control.evaluate(element => ({
  74  |     style: getComputedStyle(element).outlineStyle,
  75  |     width: Number.parseFloat(getComputedStyle(element).outlineWidth),
  76  |   }));
  77  | }
  78  | 
  79  | test('pointer panel focus has no ring or tap highlight; keyboard focus remains visible and trapped', async ({ page }) => {
  80  |   await enter(page);
  81  |   const trigger = page.getByRole('button', { name: 'Control Center', exact: true });
  82  |   await trigger.click();
  83  |   const dialog = page.getByRole('dialog', { name: 'Control Center', exact: true });
  84  |   const first = dialog.getByRole('button', { name: 'Close', exact: true });
  85  |   await expect(first).toBeFocused();
  86  |   expect((await outline(first)).width).toBe(0);
  87  |   expect(await first.evaluate(element => getComputedStyle(element).getPropertyValue('-webkit-tap-highlight-color'))).toMatch(/transparent|rgba\(0, 0, 0, 0\)|^$/);
  88  |   await first.click();
  89  |   await expect(trigger).toBeFocused();
  90  |   expect((await outline(trigger)).width).toBe(0);
  91  | 
  92  |   await page.keyboard.press('Enter');
  93  |   await expect(first).toBeFocused();
  94  |   expect((await outline(first)).width).toBeGreaterThanOrEqual(2);
  95  |   const controls = dialog.locator('button:visible:not(:disabled),input:visible:not(:disabled)');
  96  |   await page.keyboard.press('Shift+Tab');
  97  |   await expect(controls.last()).toBeFocused();
  98  |   await page.keyboard.press('Tab');
  99  |   await expect(first).toBeFocused();
  100 |   await page.keyboard.press('Escape');
  101 |   await expect(dialog).toHaveCount(0);
  102 |   await expect(trigger).toBeFocused();
  103 |   expect((await outline(trigger)).width).toBeGreaterThanOrEqual(2);
  104 |   // A real pointer must clear the keyboard modality before modal autofocus.
  105 |   await trigger.click();
  106 |   await expect(first).toBeFocused();
  107 |   expect((await outline(first)).width).toBe(0);
  108 |   await first.click();
  109 | });
  110 | 
  111 | test('Home follows the finger, cancels without navigation, and suppresses a swipe-generated icon click', async ({ page }) => {
  112 |   await enter(page);
  113 |   const pageOne = page.getByRole('button', { name: 'Home page 1', exact: true });
  114 |   const before = await save(page);
  115 |   const during = await stream(page, [{ x: 295, y: 390 }, { x: 265, y: 390 }, { x: 200, y: 390 }], true);
```