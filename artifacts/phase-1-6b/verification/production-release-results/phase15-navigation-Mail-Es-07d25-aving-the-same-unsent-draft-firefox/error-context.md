# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-navigation.spec.ts >> Mail Escape closes the picker before saving the same unsent draft
- Location: e2e\phase15-navigation.spec.ts:63:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.mail-file-picker')
Expected: 0
Received: 1
Timeout:  7000ms

Call log:
  - Expect "toHaveCount" locator('.mail-file-picker') with timeout 7000ms
  - waiting for locator('.mail-file-picker')
    17 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- main [ref=e4]:
  - generic [ref=e5]:
    - button "Notifications" [ref=e6] [cursor=pointer]
    - button "Control Center" [ref=e10] [cursor=pointer]
  - generic [ref=e22]:
    - heading "Mail" [level=1] [ref=e24]
    - generic [ref=e27]:
      - generic [ref=e28]:
        - button "Save draft" [ref=e29] [cursor=pointer]
        - button "Send locally" [ref=e33] [cursor=pointer]
      - generic [ref=e37]:
        - generic [ref=e38]: To
        - textbox "Recipient" [ref=e39]: sara@example.com
      - generic [ref=e40]:
        - generic [ref=e41]: Subject
        - textbox "Subject" [ref=e42]: Back stack draft
      - textbox "Email body" [ref=e43]:
        - /placeholder: Write your message
        - text: Keep this unsent body محفوظ.
      - button "Attach file" [expanded] [active] [ref=e44] [cursor=pointer]
      - generic [ref=e47]:
        - text: Choose a file
        - button "cafe-receipt.pdf 2 KB" [ref=e48] [cursor=pointer]:
          - generic [ref=e51]: cafe-receipt.pdf
          - generic [ref=e52]: 2 KB
        - button "Transit presentation.pptx 3.2 MB" [ref=e53] [cursor=pointer]:
          - generic [ref=e56]: Transit presentation.pptx
          - generic [ref=e57]: 3.2 MB
        - button "Ain Sokhna weekend.txt 4 KB" [ref=e58] [cursor=pointer]:
          - generic [ref=e61]: Ain Sokhna weekend.txt
          - generic [ref=e62]: 4 KB
        - button "IMG_0420.jpg 2.1 MB" [ref=e63] [cursor=pointer]:
          - generic [ref=e66]: IMG_0420.jpg
          - generic [ref=e67]: 2.1 MB
        - button "Maya Hassan CV.pdf 1.1 MB" [ref=e68] [cursor=pointer]:
          - generic [ref=e71]: Maya Hassan CV.pdf
          - generic [ref=e72]: 1.1 MB
        - button "Updated seminar room.pdf 2 KB" [ref=e73] [cursor=pointer]:
          - generic [ref=e76]: Updated seminar room.pdf
          - generic [ref=e77]: 2 KB
        - button "Saturday route.png 48 KB" [ref=e78] [cursor=pointer]:
          - generic [ref=e81]: Saturday route.png
          - generic [ref=e82]: 48 KB
        - button "Cancel" [ref=e83] [cursor=pointer]
  - navigation "Phone navigation" [ref=e84]:
    - button "Go home" [ref=e85] [cursor=pointer]
    - button "Open app switcher" [ref=e86] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e87] [cursor=pointer]
    - button "Help and game controls" [ref=e91] [cursor=pointer]
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test';
  2  | 
  3  | test.setTimeout(60_000);
  4  | async function openApp(page: Page, name: string) {
  5  |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  6  |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  7  |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  8  |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  9  | }
  10 | async function enter(page: Page) {
  11 |   await page.goto('./');
  12 |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  13 | }
  14 | 
  15 | test('Calendar Escape cancels only the active editor and preserves the original event', async ({ page }) => {
  16 |   await enter(page); await openApp(page, 'Calendar');
  17 |   await page.getByRole('button', { name: 'Add event', exact: true }).click();
  18 |   await page.getByRole('textbox', { name: 'Event title', exact: true }).fill('Unsaved calendar addition');
  19 |   await page.keyboard.press('Escape');
  20 |   await expect(page.locator('.qamar-calendar-editor')).toHaveCount(0);
  21 |   await expect(page.locator('.qamar-calendar')).toBeVisible();
  22 |   await page.getByRole('button', { name: 'List', exact: true }).click();
  23 |   await page.locator('.event-row').filter({ hasText: 'Transit presentation' }).click();
  24 |   const title = await page.locator('.event-detail h2').innerText();
  25 |   await page.getByRole('button', { name: 'Edit event', exact: true }).click();
  26 |   await page.getByRole('textbox', { name: 'Event title', exact: true }).fill('Unsaved replacement title');
  27 |   await page.keyboard.press('Escape');
  28 |   await expect(page.locator('.qamar-calendar-editor')).toHaveCount(0);
  29 |   await expect(page.locator('.event-detail h2')).toHaveText(title);
  30 |   await page.reload();
  31 |   await expect(page.locator('.event-detail h2')).toHaveText(title);
  32 |   await page.keyboard.press('Escape');
  33 |   await expect(page.locator('.event-detail')).toHaveCount(0);
  34 |   await expect(page.locator('.qamar-calendar')).toBeVisible();
  35 | });
  36 | 
  37 | test('Messages Escape closes one local layer before leaving a thread and preserves the draft', async ({ page }) => {
  38 |   await enter(page); await openApp(page, 'Messages');
  39 |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  40 |   const composer = page.getByRole('textbox', { name: 'Message text', exact: true });
  41 |   await composer.fill('Draft محفوظ');
  42 |   await page.getByRole('button', { name: 'Attach', exact: true }).click();
  43 |   await expect(page.locator('.attachment-picker')).toBeVisible();
  44 |   await page.keyboard.press('Escape');
  45 |   await expect(page.locator('.attachment-picker')).toHaveCount(0);
  46 |   await expect(composer).toHaveValue('Draft محفوظ');
  47 |   await page.locator('.thread-profile').click();
  48 |   await expect(page.locator('.detail-sheet')).toBeVisible();
  49 |   await page.keyboard.press('Escape');
  50 |   await expect(page.locator('.detail-sheet')).toHaveCount(0);
  51 |   await expect(composer).toHaveValue('Draft محفوظ');
  52 |   const image = page.locator('.app-messages .message-list img').first();
  53 |   await expect(image).toBeVisible();
  54 |   await image.click();
  55 |   await expect(page.locator('.attachment-preview')).toBeVisible();
  56 |   await page.keyboard.press('Escape');
  57 |   await expect(page.locator('.attachment-preview')).toHaveCount(0);
  58 |   await expect(composer).toHaveValue('Draft محفوظ');
  59 |   await page.keyboard.press('Escape');
  60 |   await expect(page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' })).toContainText('Draft محفوظ');
  61 | });
  62 | 
  63 | test('Mail Escape closes the picker before saving the same unsent draft', async ({ page }) => {
  64 |   await enter(page); await openApp(page, 'Mail');
  65 |   await page.getByRole('button', { name: 'Compose', exact: true }).click();
  66 |   await page.getByRole('textbox', { name: 'Recipient', exact: true }).fill('sara@example.com');
  67 |   await page.getByRole('textbox', { name: 'Subject', exact: true }).fill('Back stack draft');
  68 |   await page.getByRole('textbox', { name: 'Email body', exact: true }).fill('Keep this unsent body محفوظ.');
  69 |   await page.getByRole('button', { name: 'Attach file', exact: true }).click();
  70 |   await page.keyboard.press('Escape');
> 71 |   await expect(page.locator('.mail-file-picker')).toHaveCount(0);
     |                                                   ^ Error: expect(locator).toHaveCount(expected) failed
  72 |   await expect(page.getByRole('textbox', { name: 'Email body', exact: true })).toHaveValue('Keep this unsent body محفوظ.');
  73 |   await page.keyboard.press('Escape');
  74 |   await expect(page.locator('.compose-mail')).toHaveCount(0);
  75 |   const draft = page.locator('.mail-row').filter({ hasText: 'Back stack draft' });
  76 |   await expect(draft).toBeVisible();
  77 |   await draft.click();
  78 |   await expect(page.getByRole('textbox', { name: 'Email body', exact: true })).toHaveValue('Keep this unsent body محفوظ.');
  79 | });
  80 | 
  81 | test('Midan DM Escape closes nested details and picker before returning to its inbox', async ({ page }) => {
  82 |   await enter(page); await openApp(page, 'Midan');
  83 |   await page.getByRole('button', { name: 'Open messages', exact: true }).click();
  84 |   await page.locator('.midan-inbox-row').first().click();
  85 |   const composer = page.getByRole('textbox', { name: 'Message text', exact: true });
  86 |   await composer.fill('Midan draft');
  87 |   await page.getByRole('button', { name: 'Attach', exact: true }).click();
  88 |   await page.keyboard.press('Escape');
  89 |   await expect(page.locator('.attachment-picker')).toHaveCount(0);
  90 |   await expect(composer).toHaveValue('Midan draft');
  91 |   await page.locator('.thread-profile').click();
  92 |   await page.keyboard.press('Escape');
  93 |   await expect(page.locator('.detail-sheet')).toHaveCount(0);
  94 |   await expect(composer).toHaveValue('Midan draft');
  95 |   await page.keyboard.press('Escape');
  96 |   await expect(page.locator('.midan-inbox')).toBeVisible();
  97 |   await expect(page.locator('.midan-dm')).toHaveCount(0);
  98 | });
  99 | 
```