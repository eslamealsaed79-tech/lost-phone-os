# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-navigation.spec.ts >> Messages Escape closes one local layer before leaving a thread and preserves the draft
- Location: e2e\phase15-navigation.spec.ts:37:1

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
    - button "Messages" [ref=e25] [cursor=pointer]
    - button "SH Sara Hassan Contact information" [ref=e29] [cursor=pointer]:
      - generic [ref=e30]: SH
      - generic [ref=e31]: Sara Hassan
      - generic [ref=e32]: Contact information
    - textbox "Search this conversation" [ref=e38]
    - generic [ref=e39]:
      - generic [ref=e40]:
        - generic [ref=e41]: 14/04/2025
        - generic [ref=e42]:
          - generic [ref=e43]:
            - generic [ref=e44]: يا بنتي فين الشاحن اللي كان معاكي
            - time [ref=e45]: 18:22
          - button "Message actions" [ref=e46] [cursor=pointer]: ···
      - generic [ref=e48]:
        - generic [ref=e49]:
          - generic [ref=e50]: بتاع اللابتوب مش الموبايل 😂
          - time [ref=e51]: 18:23
        - button "Message actions" [ref=e52] [cursor=pointer]: ···
      - generic [ref=e54]:
        - generic [ref=e55]:
          - generic [ref=e56]: في الشنطة الزرقا، هجيبه بكرة
          - time [ref=e57]:
            - text: 18:40
            - generic [ref=e58]: ✓✓
        - button "Message actions" [ref=e59] [cursor=pointer]: ···
      - generic [ref=e60]:
        - generic [ref=e61]: 15/04/2025
        - generic [ref=e62]:
          - generic [ref=e63]:
            - generic [ref=e64]: أنا عند الكافيه خلاص، خدي وقتك
            - time [ref=e65]: 16:41
          - button "Message actions" [ref=e66] [cursor=pointer]: ···
      - generic [ref=e68]:
        - generic [ref=e69]:
          - generic [ref=e70]: نازلة من المحطة، عشر دقايق
          - time [ref=e71]:
            - text: 16:48
            - generic [ref=e72]: ✓✓
        - button "Message actions" [ref=e73] [cursor=pointer]: ···
      - generic [ref=e75]:
        - generic [ref=e76]:
          - generic [ref=e77]: طلبتلك آيس لاتيه، نفس بتاع كل مرة
          - time [ref=e78]: 17:05
        - button "Message actions" [ref=e79] [cursor=pointer]: ···
      - generic [ref=e81]:
        - generic [ref=e82]:
          - generic [ref=e83]: وصلت البيت؟
          - time [ref=e84]:
            - text: 18:37
            - generic [ref=e85]: ✓✓
        - button "Message actions" [ref=e86] [cursor=pointer]: ···
      - generic [ref=e88]:
        - generic [ref=e89]:
          - generic [ref=e90]: لسه في الطريق 😭 الزحمة فظيعة
          - time [ref=e91]: 19:12
        - button "Message actions" [ref=e92] [cursor=pointer]: ···
      - generic [ref=e94]:
        - generic [ref=e95]:
          - generic [ref=e96]: انتي صاحية
          - time [ref=e97]: 22:43
        - button "Message actions" [ref=e98] [cursor=pointer]: ···
      - generic [ref=e100]:
        - generic [ref=e101]:
          - text: مايااا
          - time [ref=e102]: 22:44
        - button "Message actions" [ref=e103] [cursor=pointer]: ···
      - generic [ref=e105]:
        - generic [ref=e106]:
          - generic [ref=e107]: ايه ياعم 😂
          - time [ref=e108]:
            - text: 22:47
            - generic [ref=e109]: ✓✓
          - text: 😂
        - button "Message actions" [ref=e110] [cursor=pointer]: ···
      - generic [ref=e112]:
        - generic [ref=e113]:
          - generic [ref=e114]: هتنزلي بكرة؟
          - time [ref=e115]: 22:48
        - button "Message actions" [ref=e116] [cursor=pointer]: ···
      - generic [ref=e118]:
        - generic [ref=e119]:
          - generic [ref=e120]: غالبا اه بس عندي تسليم
          - time [ref=e121]:
            - text: 23:02
            - generic [ref=e122]: ✓✓
        - button "Message actions" [ref=e123] [cursor=pointer]: ···
      - generic [ref=e125]:
        - generic [ref=e126]:
          - generic [ref=e127]: طب السبت تلاتة ونص زي ما اتفقنا
          - time [ref=e128]: 23:03
        - button "Message actions" [ref=e129] [cursor=pointer]: ···
      - generic [ref=e130]:
        - generic [ref=e131]: 16/04/2025
        - generic [ref=e132]:
          - generic [ref=e133]:
            - generic [ref=e134]: صباح الخير يا نومة
            - time [ref=e135]: 09:14
          - button "Message actions" [ref=e136] [cursor=pointer]: ···
      - generic [ref=e138]:
        - generic [ref=e139]:
          - generic [ref=e140]: بصي الإيصال ده، نسينا نطلب حاجة لمريم 😂
          - button [ref=e142] [cursor=pointer]:
            - img "Cafe receipt · 15 April" [ref=e143]
          - time [ref=e144]: 09:42
        - button "Message actions" [ref=e145] [cursor=pointer]: ···
      - generic [ref=e147]:
        - generic [ref=e148]:
          - generic [ref=e149]: هكلمك بعد ما اخلص
          - time [ref=e150]: 09:43
        - button "Message actions" [ref=e151] [cursor=pointer]: ···
    - region "Choose attachment" [ref=e152]:
      - text: Photos and videos
      - generic [ref=e153]:
        - button [ref=e154] [cursor=pointer]:
          - img "Saved inspiration · Morning coffee" [ref=e155]
        - button [ref=e156] [cursor=pointer]:
          - img "Saved inspiration · Ideas before class" [ref=e157]
        - button [ref=e158] [cursor=pointer]:
          - img "Saved inspiration · Sunset wallpaper" [ref=e159]
        - button [ref=e160] [cursor=pointer]:
          - img "Saved inspiration · Travel inspiration" [ref=e161]
        - button [ref=e162] [cursor=pointer]:
          - img "Saved inspiration · All the greens" [ref=e163]
        - button [ref=e164] [cursor=pointer]:
          - img "Saved inspiration · Our quiet coffee corner" [ref=e165]
        - button [ref=e166] [cursor=pointer]:
          - img "Saved inspiration · Dinner ideas" [ref=e167]
        - button [ref=e168] [cursor=pointer]:
          - img "Saved inspiration · Sea at sunset" [ref=e169]
        - button [ref=e170] [cursor=pointer]:
          - img "Saved inspiration · Library afternoon" [ref=e171]
        - button [ref=e172] [cursor=pointer]:
          - img "Saved inspiration · Study desk, finally tidy" [ref=e173]
        - button [ref=e174] [cursor=pointer]:
          - img "Saved inspiration · Sea day" [ref=e175]
        - button [ref=e176] [cursor=pointer]:
          - img "Saved inspiration · Flowers for Mum" [ref=e177]
        - button [ref=e178] [cursor=pointer]:
          - img "Saved inspiration · Looking up" [ref=e179]
        - button [ref=e180] [cursor=pointer]:
          - img "Saved inspiration · Bakery stop" [ref=e181]
        - button [ref=e182] [cursor=pointer]:
          - img "Saved inspiration · Tried a new recipe" [ref=e183]
        - button [ref=e184] [cursor=pointer]:
          - img "Saved inspiration · Neighbourhood cat" [ref=e185]
        - button [ref=e186] [cursor=pointer]:
          - img "Saved inspiration · Practice break" [ref=e187]
        - button [ref=e188] [cursor=pointer]:
          - img "Saved inspiration · Saved for a future trip" [ref=e189]
        - button [ref=e190] [cursor=pointer]:
          - img "Saved inspiration · Presentation notes" [ref=e191]
        - button [ref=e192] [cursor=pointer]:
          - img "Saved inspiration · Slow Saturday breakfast" [ref=e193]
        - button [ref=e194] [cursor=pointer]:
          - img "Saved inspiration · Walk after the rain" [ref=e195]
        - button [ref=e196] [cursor=pointer]:
          - img "Saved inspiration · Blue all the way" [ref=e197]
        - button [ref=e198] [cursor=pointer]:
          - img "Saved inspiration · Cosy corner" [ref=e199]
        - button [ref=e200] [cursor=pointer]:
          - img "Saved inspiration · Wallpaper ideas" [ref=e201]
        - button [ref=e202] [cursor=pointer]:
          - img "Coffee after class" [ref=e203]
        - button [ref=e204] [cursor=pointer]:
          - img "Saved Cairo street reference · 2023" [ref=e205]
        - button [ref=e206] [cursor=pointer]:
          - img "Saved Cairo night reference · 2007" [ref=e207]
        - button [ref=e208] [cursor=pointer]:
          - img "Saved metro interior reference · 2016" [ref=e209]
        - button [ref=e210] [cursor=pointer]:
          - img "Saved traffic reference · 2019" [ref=e211]
        - button [ref=e212] [cursor=pointer]:
          - img "Bean & Brick receipt" [ref=e213]
        - button [ref=e214] [cursor=pointer]:
          - img "Room update · Thursday" [ref=e215]
        - button [ref=e216] [cursor=pointer]:
          - img "Saturday route plan" [ref=e217]
        - button [ref=e218] [cursor=pointer]:
          - img "Project room update" [ref=e219]
        - button [ref=e220] [cursor=pointer]:
          - img "Thursday presentation reminder" [ref=e221]
        - button [ref=e222] [cursor=pointer]:
          - img "Saved dawn reference · 2020" [ref=e223]
          - text: ▶
        - button [ref=e224] [cursor=pointer]:
          - img "Saved road reference · 2019" [ref=e225]
          - text: ▶
      - text: Files
      - button "cafe-receipt.pdf" [ref=e226] [cursor=pointer]
      - button "Transit presentation.pptx" [ref=e227] [cursor=pointer]
      - button "Ain Sokhna weekend.txt" [ref=e228] [cursor=pointer]
      - button "IMG_0420.jpg" [ref=e229] [cursor=pointer]
      - button "Maya Hassan CV.pdf" [ref=e230] [cursor=pointer]
      - button "Updated seminar room.pdf" [ref=e231] [cursor=pointer]
      - button "Saturday route.png" [ref=e232] [cursor=pointer]
      - text: Voice notes
      - button "English synthetic sample · Grocery ideas" [ref=e233] [cursor=pointer]
      - button "English synthetic sample · Project intro take 2" [ref=e234] [cursor=pointer]
      - button "English synthetic sample · Voice note from Sara" [ref=e235] [cursor=pointer]
      - button "English synthetic sample · Reminder for Thursday" [ref=e236] [cursor=pointer]
      - button "English synthetic sample · Song idea" [ref=e237] [cursor=pointer]
      - text: Places
      - button "Bean & Brick" [ref=e238] [cursor=pointer]
      - button "Nour Institute · B204" [ref=e239] [cursor=pointer]
      - button "Seventeen Bakery" [ref=e240] [cursor=pointer]
      - button "Campus Station" [ref=e241] [cursor=pointer]
      - button "Library Square" [ref=e242] [cursor=pointer]
      - button "Canal Walk" [ref=e243] [cursor=pointer]
      - button "Wadi Store" [ref=e244] [cursor=pointer]
      - button "Cancel" [ref=e245] [cursor=pointer]
    - generic [ref=e246]:
      - button "Attach" [active] [ref=e247] [cursor=pointer]
      - textbox "Message text" [ref=e251]:
        - /placeholder: Message
        - text: Draft محفوظ
      - button "Send message" [ref=e252] [cursor=pointer]
  - navigation "Phone navigation" [ref=e256]:
    - button "Go home" [ref=e257] [cursor=pointer]
    - button "Open app switcher" [ref=e258] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e259] [cursor=pointer]
    - button "Help and game controls" [ref=e263] [cursor=pointer]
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
> 45 |   await expect(page.locator('.attachment-picker')).toHaveCount(0);
     |                                                    ^ Error: expect(locator).toHaveCount(expected) failed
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