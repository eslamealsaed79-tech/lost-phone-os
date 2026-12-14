# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-rotation.spec.ts >> AC-097 virtual rotation changes layout, persists and obeys rotation lock while fitting mobile
- Location: e2e\phase15-rotation.spec.ts:3:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: expect(locator).toBeInViewport() failed

Locator: getByRole('button', { name: 'Go home', exact: true })
Expected: in viewport
Error: Test timeout of 30000ms exceeded.

Call log:
  - Expect "toBeInViewport" getByRole('button', { name: 'Go home', exact: true }) with timeout 7000ms
  - waiting for getByRole('button', { name: 'Go home', exact: true })
  - Test timeout of 30000ms exceeded.

```

# Page snapshot

```yaml
- main [ref=f1e4]:
  - generic [ref=f1e5]:
    - button "Notifications" [ref=f1e6] [cursor=pointer]
    - button "Control Center" [ref=f1e10] [cursor=pointer]
  - generic [ref=f1e13]:
    - button "Open calendar" [ref=f1e14] [cursor=pointer]:
      - generic [ref=f1e15]: Apr Wed
      - strong [ref=f1e16]: "16"
      - generic [ref=f1e17]: Transit presentation
      - time [ref=f1e18]: "Next: Thu 11:00"
    - generic [ref=f1e20]:
      - generic [ref=f1e21]:
        - button "Notes" [ref=f1e22] [cursor=pointer]
        - button "Files" [ref=f1e29] [cursor=pointer]
        - button "Mail" [ref=f1e36] [cursor=pointer]:
          - generic [ref=f1e37]: "2"
        - button "Midan" [ref=f1e44] [cursor=pointer]
        - button "Calendar" [ref=f1e52] [cursor=pointer]:
          - generic [ref=f1e55]:
            - generic [ref=f1e56]: QAMAR
            - generic [ref=f1e57]: "16"
        - button "Maps" [ref=f1e59] [cursor=pointer]
        - button "Settings" [ref=f1e68] [cursor=pointer]
        - button "Contacts" [ref=f1e76] [cursor=pointer]
      - button [ref=f1e84] [cursor=pointer]:
        - generic [ref=f1e101]: Utilities
    - button "Search" [ref=f1e102] [cursor=pointer]
    - generic [ref=f1e106]:
      - button "Home page 1" [ref=f1e107] [cursor=pointer]
      - button "Home page 2" [ref=f1e108] [cursor=pointer]
    - generic [ref=f1e109]:
      - button "Phone" [ref=f1e110] [cursor=pointer]
      - button "Messages" [ref=f1e115] [cursor=pointer]:
        - generic [ref=f1e116]: "4"
      - button "Browser" [ref=f1e122] [cursor=pointer]
      - button "Photos" [ref=f1e129] [cursor=pointer]
  - dialog [aria-hidden]:
    - generic:
      - generic:
        - heading [level=2]: Phone controls & Help
        - button
      - paragraph: Qamar is a fictional phone. People, messages and calls are simulated locally. No real contacts, accounts, microphone, camera or location are accessed. Never enter real passwords.
      - generic:
        - button: Export save (contains spoilers)
        - generic:
          - text: Import local save
          - button
        - button: Toggle immersive mode
        - button [disabled]: Rotate interface · unlock rotation first
        - button: Reset demo phone
        - button: Exit phone
      - region:
        - heading [level=3]: Qamar on your Home Screen
        - paragraph: On iPhone or iPad, open this page in Safari, choose Share, then Add to Home Screen. Turn on Open as Web App if offered, and tap Add.
        - paragraph: Export your save before installing. If your device opens a separate save, import the backup from Phone controls & Help.
        - paragraph: For offline play, keep Qamar open online until Offline & updates reports Ready for offline use.
      - paragraph: Your device controls its system bars, keyboard and rotation. In fullscreen, Qamar’s clock, battery and connection indicators describe the fictional phone. Swipe inward above the system gesture area, or use Qamar’s Home and recent-app buttons.
      - generic:
        - heading [level=3]: Gestures & keyboard
        - paragraph: "Home: swipe up from the bottom or press Home. Recent apps: swipe up and hold or use the dots beside the home bar. Notifications: top left / Alt+N. Control Center: top right / Alt+C. Help: Alt+H. Escape closes the topmost view."
        - heading [level=3]: Time & local storage
        - paragraph: Time advances while this page is open, including background tabs. It pauses after closing. Alarms do not run when the website is closed. Browser storage may be evicted; export important changes.
        - paragraph: "Save status: Saved locally"
        - generic:
          - heading [level=3]: Offline & updates
          - status: Ready for offline use · 104/104
          - button: Check / retry preparation
  - navigation "Phone navigation" [ref=f1e142]:
    - button "Go home" [ref=f1e143] [cursor=pointer]
    - button "Open app switcher" [ref=f1e144] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=f1e145] [cursor=pointer]
    - button "Help and game controls" [ref=f1e149] [cursor=pointer]
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | test('AC-097 virtual rotation changes layout, persists and obeys rotation lock while fitting mobile', async ({ page }) => {
  4  |   await page.setViewportSize({ width: 1366, height: 768 });
  5  |   await page.goto('./');
  6  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  7  |   await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  8  |   await expect(page.getByRole('button', { name: /Rotate interface/ })).toBeDisabled();
  9  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  10 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  11 |   await page.getByRole('button', { name: 'Rotation lock', exact: true }).click();
  12 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  13 |   await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  14 |   await page.getByRole('button', { name: /Rotate interface/ }).click();
  15 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  16 |   await expect(page.locator('.device')).toHaveAttribute('data-interface-orientation', 'landscape');
  17 |   const box = (await page.locator('.device').boundingBox())!;
  18 |   expect(box.width).toBeGreaterThan(box.height);
  19 |   await page.reload();
  20 |   await expect(page.locator('.device')).toHaveAttribute('data-interface-orientation', 'landscape');
  21 |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  22 |   await page.getByRole('button', { name: 'Rotation lock', exact: true }).click();
  23 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  24 |   await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  25 |   await expect(page.getByRole('button', { name: /Rotate interface/ })).toBeDisabled();
  26 |   await page.setViewportSize({ width: 320, height: 568 });
  27 |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  28 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  29 |   await expect(page.getByRole('button', { name: 'Help and game controls', exact: true })).toBeInViewport();
> 30 |   await expect(page.getByRole('button', { name: 'Go home', exact: true })).toBeInViewport();
     |                                                                            ^ Error: expect(locator).toBeInViewport() failed
  31 | });
  32 | 
```