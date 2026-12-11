# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-navigation.spec.ts >> Calendar Escape cancels only the active editor and preserves the original event
- Location: e2e\phase15-navigation.spec.ts:15:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.qamar-calendar-editor')
Expected: 0
Received: 1
Timeout:  7000ms

Call log:
  - Expect "toHaveCount" locator('.qamar-calendar-editor') with timeout 7000ms
  - waiting for locator('.qamar-calendar-editor')
    18 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e16]: 76%
  - generic [ref=e18]:
    - button "Open calendar" [ref=e19] [cursor=pointer]:
      - generic [ref=e20]: Apr Wed
      - strong [ref=e21]: "16"
      - generic [ref=e22]: Transit presentation
      - time [ref=e23]: "Next: Thu 11:00"
    - generic [ref=e24]:
      - button "Notes" [ref=e25] [cursor=pointer]
      - button "Files" [ref=e32] [cursor=pointer]
      - button "Mail" [ref=e39] [cursor=pointer]:
        - generic [ref=e40]: "2"
      - button "Midan" [ref=e47] [cursor=pointer]
      - button "Calendar" [ref=e55] [cursor=pointer]:
        - generic [ref=e58]:
          - generic [ref=e59]: QAMAR
          - generic [ref=e60]: "16"
      - button "Maps" [ref=e62] [cursor=pointer]
      - button "Settings" [ref=e71] [cursor=pointer]
      - button "Contacts" [ref=e79] [cursor=pointer]
    - button "Search" [ref=e86] [cursor=pointer]
    - generic [ref=e90]:
      - button "Home page 1" [ref=e91] [cursor=pointer]
      - button "Home page 2" [ref=e92] [cursor=pointer]
    - generic [ref=e93]:
      - button "Phone" [ref=e94] [cursor=pointer]
      - button "Messages" [ref=e99] [cursor=pointer]:
        - generic [ref=e100]: "4"
      - button "Browser" [ref=e106] [cursor=pointer]
      - button "Photos" [ref=e113] [cursor=pointer]
  - navigation "Phone navigation" [ref=e126]:
    - button "Go home" [ref=e127] [cursor=pointer]
    - button "Open app switcher" [ref=e128] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e129] [cursor=pointer]
    - button "Help and game controls" [ref=e130] [cursor=pointer]
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | 
  3   | test.setTimeout(60_000);
  4   | async function openApp(page: Page, name: string) {
  5   |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  6   |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  7   |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  8   |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  9   | }
  10  | async function enter(page: Page) {
  11  |   await page.goto('./');
  12  |   await page.getByRole('button', { name: 'Enter phone', exact: true }).click();
  13  | }
  14  | 
  15  | test('Calendar Escape cancels only the active editor and preserves the original event', async ({ page }) => {
  16  |   await enter(page); await openApp(page, 'Calendar');
  17  |   await page.getByRole('button', { name: 'Add event', exact: true }).click();
  18  |   await page.getByRole('textbox', { name: 'Event title', exact: true }).fill('Unsaved calendar addition');
  19  |   await page.keyboard.press('Escape');
> 20  |   await expect(page.locator('.qamar-calendar-editor')).toHaveCount(0);
      |                                                        ^ Error: expect(locator).toHaveCount(expected) failed
  21  |   await expect(page.locator('.qamar-calendar')).toBeVisible();
  22  |   await page.getByRole('button', { name: 'List', exact: true }).click();
  23  |   await page.locator('.event-row').filter({ hasText: 'Transit presentation' }).click();
  24  |   const title = await page.locator('.event-detail h2').innerText();
  25  |   await page.getByRole('button', { name: 'Edit event', exact: true }).click();
  26  |   await page.getByRole('textbox', { name: 'Event title', exact: true }).fill('Unsaved replacement title');
  27  |   await page.keyboard.press('Escape');
  28  |   await expect(page.locator('.qamar-calendar-editor')).toHaveCount(0);
  29  |   await expect(page.locator('.event-detail h2')).toHaveText(title);
  30  |   await page.reload();
  31  |   await expect(page.locator('.event-detail h2')).toHaveText(title);
  32  |   await page.keyboard.press('Escape');
  33  |   await expect(page.locator('.event-detail')).toHaveCount(0);
  34  |   await expect(page.locator('.qamar-calendar')).toBeVisible();
  35  | });
  36  | 
  37  | test('Messages Escape closes one local layer before leaving a thread and preserves the draft', async ({ page }) => {
  38  |   await enter(page); await openApp(page, 'Messages');
  39  |   await page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' }).click();
  40  |   const composer = page.getByRole('textbox', { name: 'Message text', exact: true });
  41  |   await composer.fill('Draft محفوظ');
  42  |   await page.getByRole('button', { name: 'Attach', exact: true }).click();
  43  |   await expect(page.locator('.attachment-picker')).toBeVisible();
  44  |   await page.keyboard.press('Escape');
  45  |   await expect(page.locator('.attachment-picker')).toHaveCount(0);
  46  |   await expect(composer).toHaveValue('Draft محفوظ');
  47  |   await page.locator('.thread-profile').click();
  48  |   await expect(page.locator('.detail-sheet')).toBeVisible();
  49  |   await page.keyboard.press('Escape');
  50  |   await expect(page.locator('.detail-sheet')).toHaveCount(0);
  51  |   await expect(composer).toHaveValue('Draft محفوظ');
  52  |   const image = page.locator('.app-messages .message-list img').first();
  53  |   if (await image.count()) {
  54  |     await image.click();
  55  |     await expect(page.locator('.attachment-preview')).toBeVisible();
  56  |     await page.keyboard.press('Escape');
  57  |     await expect(page.locator('.attachment-preview')).toHaveCount(0);
  58  |     await expect(composer).toHaveValue('Draft محفوظ');
  59  |   }
  60  |   await page.keyboard.press('Escape');
  61  |   await expect(page.locator('.conversation-row').filter({ hasText: 'Sara Hassan' })).toContainText('Draft محفوظ');
  62  | });
  63  | 
  64  | test('Mail Escape closes the picker before saving the same unsent draft', async ({ page }) => {
  65  |   await enter(page); await openApp(page, 'Mail');
  66  |   await page.getByRole('button', { name: 'Compose', exact: true }).click();
  67  |   await page.getByRole('textbox', { name: 'Recipient', exact: true }).fill('sara@example.com');
  68  |   await page.getByRole('textbox', { name: 'Subject', exact: true }).fill('Back stack draft');
  69  |   await page.getByRole('textbox', { name: 'Email body', exact: true }).fill('Keep this unsent body محفوظ.');
  70  |   await page.getByRole('button', { name: 'Attach file', exact: true }).click();
  71  |   await page.keyboard.press('Escape');
  72  |   await expect(page.locator('.mail-file-picker')).toHaveCount(0);
  73  |   await expect(page.getByRole('textbox', { name: 'Email body', exact: true })).toHaveValue('Keep this unsent body محفوظ.');
  74  |   await page.keyboard.press('Escape');
  75  |   await expect(page.locator('.compose-mail')).toHaveCount(0);
  76  |   const draft = page.locator('.mail-row').filter({ hasText: 'Back stack draft' });
  77  |   await expect(draft).toBeVisible();
  78  |   await draft.click();
  79  |   await expect(page.getByRole('textbox', { name: 'Email body', exact: true })).toHaveValue('Keep this unsent body محفوظ.');
  80  | });
  81  | 
  82  | test('Midan DM Escape closes nested details and picker before returning to its inbox', async ({ page }) => {
  83  |   await enter(page); await openApp(page, 'Midan');
  84  |   await page.getByRole('button', { name: 'Open messages', exact: true }).click();
  85  |   await page.locator('.midan-inbox-row').first().click();
  86  |   const composer = page.getByRole('textbox', { name: 'Message text', exact: true });
  87  |   await composer.fill('Midan draft');
  88  |   await page.getByRole('button', { name: 'Attach', exact: true }).click();
  89  |   await page.keyboard.press('Escape');
  90  |   await expect(page.locator('.attachment-picker')).toHaveCount(0);
  91  |   await expect(composer).toHaveValue('Midan draft');
  92  |   await page.locator('.thread-profile').click();
  93  |   await page.keyboard.press('Escape');
  94  |   await expect(page.locator('.detail-sheet')).toHaveCount(0);
  95  |   await expect(composer).toHaveValue('Midan draft');
  96  |   await page.keyboard.press('Escape');
  97  |   await expect(page.locator('.midan-inbox')).toBeVisible();
  98  |   await expect(page.locator('.midan-dm')).toHaveCount(0);
  99  | });
  100 | 
```