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
    16 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- main [ref=e4]:
  - generic [ref=e5]:
    - button "Notifications" [ref=e6] [cursor=pointer]
    - button "Control Center" [ref=e10] [cursor=pointer]
  - generic [ref=e22]:
    - heading "Calendar" [level=1] [ref=e24]
    - generic [ref=e26]:
      - generic [ref=e27]:
        - button "Cancel" [ref=e28] [cursor=pointer]
        - button "Save event" [ref=e29] [cursor=pointer]
      - generic [ref=e30]:
        - text: Title
        - textbox "Event title" [active] [ref=e31]: Unsaved calendar addition
      - generic [ref=e32]:
        - text: Location
        - textbox "Event location" [ref=e33]
      - generic [ref=e34]:
        - text: Saved place
        - combobox "Event saved place" [ref=e35]:
          - option "No linked place" [selected]
          - option "Bean & Brick"
          - option "Nour Institute · B204"
          - option "Seventeen Bakery"
          - option "Campus Station"
          - option "Library Square"
          - option "Canal Walk"
          - option "Wadi Store"
      - generic [ref=e36]:
        - text: Starts
        - textbox "Event start" [ref=e37]: 2025-04-16T10:00
      - generic [ref=e38]:
        - text: Ends
        - textbox "Event end" [ref=e39]: 2025-04-16T11:00
      - generic [ref=e40]: Africa/Cairo
      - generic [ref=e41]:
        - checkbox "All day" [ref=e42]
        - text: All day
      - generic [ref=e43]:
        - text: Calendar
        - combobox "Event category" [ref=e44]:
          - option "Personal" [selected]
          - option "University"
          - option "Work"
      - generic [ref=e45]:
        - text: Reminder
        - combobox "Event reminder" [ref=e46]:
          - option "None" [selected]
          - option "At start"
          - option "5 minutes before"
          - option "15 minutes before"
          - option "30 minutes before"
          - option "60 minutes before"
          - option "1 day before"
      - generic [ref=e47]:
        - text: Notes
        - textbox "Event notes" [ref=e48]
  - navigation "Phone navigation" [ref=e49]:
    - button "Go home" [ref=e50] [cursor=pointer]
    - button "Open app switcher" [ref=e51] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e52] [cursor=pointer]
    - button "Help and game controls" [ref=e56] [cursor=pointer]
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
> 20 |   await expect(page.locator('.qamar-calendar-editor')).toHaveCount(0);
     |                                                        ^ Error: expect(locator).toHaveCount(expected) failed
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
  71 |   await expect(page.locator('.mail-file-picker')).toHaveCount(0);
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