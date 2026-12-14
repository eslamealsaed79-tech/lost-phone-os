# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-navigation.spec.ts >> Midan DM Escape closes nested details and picker before returning to its inbox
- Location: e2e\phase15-navigation.spec.ts:81:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.attachment-picker')
Expected: 0
Received: 1
Timeout:  7000ms

Call log:
  - Expect "toHaveCount" locator('.attachment-picker') with timeout 7000ms
  - waiting for locator('.attachment-picker')
    17 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- main [ref=e4]:
  - generic [ref=e5]:
    - button "Notifications" [ref=e6] [cursor=pointer]
    - button "Control Center" [ref=e10] [cursor=pointer]
  - generic [ref=e24]:
    - button "Midan inbox" [ref=e25] [cursor=pointer]
    - generic [ref=e29]:
      - button "LM Laila Magdy Contact information" [ref=e30] [cursor=pointer]:
        - generic [ref=e31]: LM
        - generic [ref=e32]: Laila Magdy
        - generic [ref=e33]: Contact information
      - textbox "Search this conversation" [ref=e39]
      - generic [ref=e40]:
        - generic [ref=e41]:
          - generic [ref=e42]: 15/04/2025
          - generic [ref=e43]:
            - generic [ref=e44]:
              - generic [ref=e45]: لقيت مرجع الإضاءة اللي كنت بقولك عليه
              - time [ref=e46]: 21:17
            - button "Message actions" [ref=e47] [cursor=pointer]: ···
        - generic [ref=e49]:
          - generic [ref=e50]:
            - generic [ref=e51]: حلو أوي، حفظتيه منين؟
            - time [ref=e52]:
              - text: 21:34
              - generic [ref=e53]: ✓✓
          - button "Message actions" [ref=e54] [cursor=pointer]: ···
        - generic [ref=e55]:
          - generic [ref=e56]: 16/04/2025
          - generic [ref=e57]:
            - generic [ref=e58]:
              - generic [ref=e59]: مرجع قديم للشارع، مش صورة من عندي
              - time [ref=e60]: 08:01
            - button "Message actions" [ref=e61] [cursor=pointer]: ···
        - generic [ref=e63]:
          - generic [ref=e64]:
            - generic [ref=e65]: عايزة أجرب أصور كده بعد التسليم
            - time [ref=e66]: 08:02
          - button "Message actions" [ref=e67] [cursor=pointer]: ···
        - generic [ref=e69]:
          - generic [ref=e70]:
            - generic [ref=e71]: نجرب عند ممشى القناة يوم فاضي
            - time [ref=e72]:
              - text: 08:34
              - generic [ref=e73]: ✓✓
          - button "Message actions" [ref=e74] [cursor=pointer]: ···
      - region "Choose attachment" [ref=e75]:
        - text: Photos and videos
        - generic [ref=e76]:
          - button [ref=e77] [cursor=pointer]:
            - img "Saved inspiration · Morning coffee" [ref=e78]
          - button [ref=e79] [cursor=pointer]:
            - img "Saved inspiration · Ideas before class" [ref=e80]
          - button [ref=e81] [cursor=pointer]:
            - img "Saved inspiration · Sunset wallpaper" [ref=e82]
          - button [ref=e83] [cursor=pointer]:
            - img "Saved inspiration · Travel inspiration" [ref=e84]
          - button [ref=e85] [cursor=pointer]:
            - img "Saved inspiration · All the greens" [ref=e86]
          - button [ref=e87] [cursor=pointer]:
            - img "Saved inspiration · Our quiet coffee corner" [ref=e88]
          - button [ref=e89] [cursor=pointer]:
            - img "Saved inspiration · Dinner ideas" [ref=e90]
          - button [ref=e91] [cursor=pointer]:
            - img "Saved inspiration · Sea at sunset" [ref=e92]
          - button [ref=e93] [cursor=pointer]:
            - img "Saved inspiration · Library afternoon" [ref=e94]
          - button [ref=e95] [cursor=pointer]:
            - img "Saved inspiration · Study desk, finally tidy" [ref=e96]
          - button [ref=e97] [cursor=pointer]:
            - img "Saved inspiration · Sea day" [ref=e98]
          - button [ref=e99] [cursor=pointer]:
            - img "Saved inspiration · Flowers for Mum" [ref=e100]
          - button [ref=e101] [cursor=pointer]:
            - img "Saved inspiration · Looking up" [ref=e102]
          - button [ref=e103] [cursor=pointer]:
            - img "Saved inspiration · Bakery stop" [ref=e104]
          - button [ref=e105] [cursor=pointer]:
            - img "Saved inspiration · Tried a new recipe" [ref=e106]
          - button [ref=e107] [cursor=pointer]:
            - img "Saved inspiration · Neighbourhood cat" [ref=e108]
          - button [ref=e109] [cursor=pointer]:
            - img "Saved inspiration · Practice break" [ref=e110]
          - button [ref=e111] [cursor=pointer]:
            - img "Saved inspiration · Saved for a future trip" [ref=e112]
          - button [ref=e113] [cursor=pointer]:
            - img "Saved inspiration · Presentation notes" [ref=e114]
          - button [ref=e115] [cursor=pointer]:
            - img "Saved inspiration · Slow Saturday breakfast" [ref=e116]
          - button [ref=e117] [cursor=pointer]:
            - img "Saved inspiration · Walk after the rain" [ref=e118]
          - button [ref=e119] [cursor=pointer]:
            - img "Saved inspiration · Blue all the way" [ref=e120]
          - button [ref=e121] [cursor=pointer]:
            - img "Saved inspiration · Cosy corner" [ref=e122]
          - button [ref=e123] [cursor=pointer]:
            - img "Saved inspiration · Wallpaper ideas" [ref=e124]
          - button [ref=e125] [cursor=pointer]:
            - img "Coffee after class" [ref=e126]
          - button [ref=e127] [cursor=pointer]:
            - img "Saved Cairo street reference · 2023" [ref=e128]
          - button [ref=e129] [cursor=pointer]:
            - img "Saved Cairo night reference · 2007" [ref=e130]
          - button [ref=e131] [cursor=pointer]:
            - img "Saved metro interior reference · 2016" [ref=e132]
          - button [ref=e133] [cursor=pointer]:
            - img "Saved traffic reference · 2019" [ref=e134]
          - button [ref=e135] [cursor=pointer]:
            - img "Bean & Brick receipt" [ref=e136]
          - button [ref=e137] [cursor=pointer]:
            - img "Room update · Thursday" [ref=e138]
          - button [ref=e139] [cursor=pointer]:
            - img "Saturday route plan" [ref=e140]
          - button [ref=e141] [cursor=pointer]:
            - img "Project room update" [ref=e142]
          - button [ref=e143] [cursor=pointer]:
            - img "Thursday presentation reminder" [ref=e144]
          - button [ref=e145] [cursor=pointer]:
            - img "Saved dawn reference · 2020" [ref=e146]
            - text: ▶
          - button [ref=e147] [cursor=pointer]:
            - img "Saved road reference · 2019" [ref=e148]
            - text: ▶
        - text: Files
        - button "cafe-receipt.pdf" [ref=e149] [cursor=pointer]
        - button "Transit presentation.pptx" [ref=e150] [cursor=pointer]
        - button "Ain Sokhna weekend.txt" [ref=e151] [cursor=pointer]
        - button "IMG_0420.jpg" [ref=e152] [cursor=pointer]
        - button "Maya Hassan CV.pdf" [ref=e153] [cursor=pointer]
        - button "Updated seminar room.pdf" [ref=e154] [cursor=pointer]
        - button "Saturday route.png" [ref=e155] [cursor=pointer]
        - text: Voice notes
        - button "English synthetic sample · Grocery ideas" [ref=e156] [cursor=pointer]
        - button "English synthetic sample · Project intro take 2" [ref=e157] [cursor=pointer]
        - button "English synthetic sample · Voice note from Sara" [ref=e158] [cursor=pointer]
        - button "English synthetic sample · Reminder for Thursday" [ref=e159] [cursor=pointer]
        - button "English synthetic sample · Song idea" [ref=e160] [cursor=pointer]
        - text: Places
        - button "Bean & Brick" [ref=e161] [cursor=pointer]
        - button "Nour Institute · B204" [ref=e162] [cursor=pointer]
        - button "Seventeen Bakery" [ref=e163] [cursor=pointer]
        - button "Campus Station" [ref=e164] [cursor=pointer]
        - button "Library Square" [ref=e165] [cursor=pointer]
        - button "Canal Walk" [ref=e166] [cursor=pointer]
        - button "Wadi Store" [ref=e167] [cursor=pointer]
        - button "Cancel" [ref=e168] [cursor=pointer]
      - generic [ref=e169]:
        - button "Attach" [active] [ref=e170] [cursor=pointer]
        - textbox "Message text" [ref=e174]:
          - /placeholder: Message
          - text: Midan draft
        - button "Send message" [ref=e175] [cursor=pointer]
  - navigation "Phone navigation" [ref=e179]:
    - button "Go home" [ref=e180] [cursor=pointer]
    - button "Open app switcher" [ref=e181] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e182] [cursor=pointer]
    - button "Help and game controls" [ref=e186] [cursor=pointer]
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
> 89 |   await expect(page.locator('.attachment-picker')).toHaveCount(0);
     |                                                    ^ Error: expect(locator).toHaveCount(expected) failed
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