# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-messages.spec.ts >> virtual airplane queue reconnects once and incoming messages preserve older reading position
- Location: e2e\phase15-messages.spec.ts:81:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.bubble').filter({ hasText: 'صباح الخير — مراجعة الاتصال' }).getByLabel('delivered', { exact: true })
Expected: visible
Timeout: 7000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.bubble').filter({ hasText: 'صباح الخير — مراجعة الاتصال' }).getByLabel('delivered', { exact: true }) with timeout 7000ms
  - waiting for locator('.bubble').filter({ hasText: 'صباح الخير — مراجعة الاتصال' }).getByLabel('delivered', { exact: true })

```

```yaml
- main:
  - button "Notifications": 10:42
  - button "Control Center": ▂▄▆ 76%
  - button "Messages"
  - button "SH Sara Hassan Contact information"
  - textbox "Search this conversation"
  - text: 14/04/2025 يا بنتي فين الشاحن اللي كان معاكي
  - time: 18:22
  - button "Message actions": ···
  - text: بتاع اللابتوب مش الموبايل 😂
  - time: 18:23
  - button "Message actions": ···
  - text: في الشنطة الزرقا، هجيبه بكرة
  - time: 18:40✓✓
  - button "Message actions": ···
  - text: 15/04/2025 أنا عند الكافيه خلاص، خدي وقتك
  - time: 16:41
  - button "Message actions": ···
  - text: نازلة من المحطة، عشر دقايق
  - time: 16:48✓✓
  - button "Message actions": ···
  - text: طلبتلك آيس لاتيه، نفس بتاع كل مرة
  - time: 17:05
  - button "Message actions": ···
  - text: وصلت البيت؟
  - time: 18:37✓✓
  - button "Message actions": ···
  - text: لسه في الطريق 😭 الزحمة فظيعة
  - time: 19:12
  - button "Message actions": ···
  - text: انتي صاحية
  - time: 22:43
  - button "Message actions": ···
  - text: مايااا
  - time: 22:44
  - button "Message actions": ···
  - text: ايه ياعم 😂
  - time: 22:47✓✓
  - text: 😂
  - button "Message actions": ···
  - text: هتنزلي بكرة؟
  - time: 22:48
  - button "Message actions": ···
  - text: غالبا اه بس عندي تسليم
  - time: 23:02✓✓
  - button "Message actions": ···
  - text: طب السبت تلاتة ونص زي ما اتفقنا
  - time: 23:03
  - button "Message actions": ···
  - text: 16/04/2025 صباح الخير يا نومة
  - time: 09:14
  - button "Message actions": ···
  - text: بصي الإيصال ده، نسينا نطلب حاجة لمريم 😂
  - button "Cafe receipt · 15 April":
    - img "Cafe receipt · 15 April"
  - time: 09:42
  - button "Message actions": ···
  - text: هكلمك بعد ما اخلص
  - time: 09:43
  - button "Message actions": ···
  - text: صباح الخير — مراجعة الاتصال
  - time: 10:42◷
  - button "Message actions": ···
  - button "Attach"
  - textbox "Message text":
    - /placeholder: Message
  - button "Send message" [disabled]
  - navigation "Phone navigation":
    - button "Go home"
    - button "Open app switcher": •••
  - button "Lock device"
  - button "Help and game controls"
```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | 
  3   | async function enter(page: Page) {
  4   |   await page.addInitScript(() => localStorage.setItem('qamar-intro', '1'));
  5   |   await page.goto('./');
  6   |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  7   |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill('Messages');
  8   |   await page.locator('.search-results').getByRole('button', { name: 'Messages', exact: true }).click();
  9   | }
  10  | async function thread(page: Page, name: string) {
  11  |   await page.locator('.conversation-row').filter({ hasText: name }).click();
  12  | }
  13  | async function list(page: Page) {
  14  |   await page.locator('.app-messages .thread > .inline-back').click();
  15  | }
  16  | async function action(page: Page, messageText: string, action: string) {
  17  |   await page.locator('.message-row').filter({ hasText: messageText }).getByRole('button', { name: 'Message actions', exact: true }).click();
  18  |   await page.getByRole('button', { name: action, exact: true }).click();
  19  | }
  20  | 
  21  | test('text, reply and attachment drafts remain independent across threads and reload', async ({ page }) => {
  22  |   await enter(page); await thread(page, 'Sara Hassan');
  23  |   await page.getByRole('textbox', { name: 'Message text', exact: true }).fill('مسودة سارة — coffee later');
  24  |   const quote = await page.locator('.bubble').last().locator(':scope > span').first().innerText();
  25  |   await page.locator('.message-menu').last().click();
  26  |   await page.getByRole('button', { name: 'Reply', exact: true }).click();
  27  |   await page.getByRole('button', { name: 'Attach', exact: true }).click();
  28  |   await page.locator('.picker-media button').first().click();
  29  |   const attachment = await page.locator('.attachment-drafts').innerText();
  30  |   await list(page); await thread(page, 'Omar Khaled');
  31  |   await expect(page.getByRole('textbox', { name: 'Message text', exact: true })).toHaveValue('');
  32  |   await expect(page.locator('.attachment-drafts,.reply-preview')).toHaveCount(0);
  33  |   await page.getByRole('textbox', { name: 'Message text', exact: true }).fill('مسودة عمر — final slide');
  34  |   await list(page); await thread(page, 'Sara Hassan'); await page.reload();
  35  |   await expect(page.getByRole('textbox', { name: 'Message text', exact: true })).toHaveValue('مسودة سارة — coffee later');
  36  |   await expect(page.locator('.reply-preview')).toContainText(quote);
  37  |   await expect(page.locator('.attachment-drafts')).toHaveText(attachment, { useInnerText: true });
  38  |   await list(page); await thread(page, 'Omar Khaled');
  39  |   await expect(page.getByRole('textbox', { name: 'Message text', exact: true })).toHaveValue('مسودة عمر — final slide');
  40  | });
  41  | 
  42  | test('Arabic normalization finds the matching older message and jumps to its snippet', async ({ page }) => {
  43  |   await enter(page);
  44  |   // The authored line uses أسماء; the query uses إ and vowel marks.
  45  |   await page.getByRole('textbox', { name: 'Search messages', exact: true }).fill('إسمَاء');
  46  |   await expect(page.locator('.conversation-row')).toHaveCount(1);
  47  |   await expect(page.locator('.conversation-row')).toContainText('بظبط أسماء المحطات');
  48  |   await page.locator('.conversation-row').click();
  49  |   await expect(page.locator('.bubble').filter({ hasText: 'بظبط أسماء المحطات' })).toBeInViewport();
  50  |   await page.getByRole('textbox', { name: 'Search this conversation', exact: true }).fill('اسماء');
  51  |   await expect(page.locator('.matched-message')).toHaveCount(1);
  52  |   await expect(page.locator('.matched-message')).toContainText('أسماء');
  53  | });
  54  | 
  55  | test('reply, reaction, forwarding and local deletion persist with the correct message', async ({ page }) => {
  56  |   await enter(page); await thread(page, 'Sara Hassan');
  57  |   const text = 'ملاحظة تحقق مستقلة — regression 15';
  58  |   await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(text);
  59  |   await page.getByRole('button', { name: 'Send message', exact: true }).click();
  60  |   await action(page, text, 'React ♥');
  61  |   await expect(page.locator('.bubble').filter({ hasText: text })).toContainText('♥');
  62  |   await action(page, text, 'Reply');
  63  |   const reply = 'رد على الملاحظة المحددة';
  64  |   await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(reply);
  65  |   await page.getByRole('button', { name: 'Send message', exact: true }).click();
  66  |   await expect(page.locator('.bubble').filter({ hasText: reply }).locator('blockquote')).toHaveText(text);
  67  |   // Exclude the reply quote when opening the source menu.
  68  |   const source = page.locator('.message-row').filter({ has: page.locator('.bubble > span').filter({ hasText: text }) }).first();
  69  |   await source.getByRole('button', { name: 'Message actions', exact: true }).click();
  70  |   await page.getByRole('button', { name: 'Forward', exact: true }).click();
  71  |   await page.getByRole('dialog', { name: 'Forward message', exact: true }).getByRole('button', { name: 'Omar Khaled', exact: true }).click();
  72  |   await list(page); await thread(page, 'Omar Khaled');
  73  |   await expect(page.locator('.bubble').filter({ hasText: text })).toContainText('Forwarded');
  74  |   await action(page, text, 'Delete locally'); await page.reload();
  75  |   await expect(page.locator('.bubble').last()).toContainText('Message deleted');
  76  |   await expect(page.locator('.bubble > span').filter({ hasText: text })).toHaveCount(0);
  77  |   await list(page); await thread(page, 'Sara Hassan');
  78  |   await expect(page.locator('.bubble').filter({ hasText: reply }).locator('blockquote')).toHaveText(text);
  79  | });
  80  | 
  81  | test('virtual airplane queue reconnects once and incoming messages preserve older reading position', async ({ page }) => {
  82  |   await enter(page); await thread(page, 'Sara Hassan');
  83  |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  84  |   await page.getByRole('button', { name: 'Airplane mode', exact: true }).click();
  85  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  86  |   const text = 'صباح الخير — مراجعة الاتصال';
  87  |   await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(text);
  88  |   await page.getByRole('button', { name: 'Send message', exact: true }).click();
  89  |   const outgoing = page.locator('.bubble').filter({ hasText: text });
  90  |   await expect(outgoing.getByLabel('queued', { exact: true })).toBeVisible();
  91  |   await page.waitForTimeout(1300); // Beyond sent/delivered deadlines while virtual connectivity is disabled.
  92  |   await expect(outgoing.getByLabel('queued', { exact: true })).toBeVisible();
  93  |   await page.getByRole('button', { name: 'Control Center', exact: true }).click();
  94  |   await page.getByRole('button', { name: 'Airplane mode', exact: true }).click();
  95  |   await page.getByRole('button', { name: 'Close', exact: true }).click();
> 96  |   await expect(outgoing.getByLabel('delivered', { exact: true })).toBeVisible();
      |                                                                   ^ Error: expect(locator).toBeVisible() failed
  97  |   const messages = page.locator('.app-messages .message-list');
  98  |   await messages.evaluate(element => { element.scrollTop = 0; });
  99  |   await expect(page.getByRole('button', { name: 'New messages ↓', exact: true })).toBeVisible({ timeout: 14000 });
  100 |   expect(await messages.evaluate(element => element.scrollTop)).toBeLessThan(5);
  101 |   await page.getByRole('button', { name: 'New messages ↓', exact: true }).click();
  102 |   await expect(page.locator('.bubble').filter({ hasText: 'صباح الفل يا ميرو' })).toHaveCount(1);
  103 |   await expect(page.locator('.bubble').filter({ hasText: 'انتي نزلتي ولا لسه؟' })).toHaveCount(1, { timeout: 14000 });
  104 |   await expect(outgoing.getByLabel('read', { exact: true })).toBeVisible();
  105 | });
  106 | 
  107 | test('composition Enter, Home and Escape preserve the Arabic draft and do not send', async ({ page }) => {
  108 |   await enter(page); await thread(page, 'Sara Hassan');
  109 |   const composer = page.getByRole('textbox', { name: 'Message text', exact: true });
  110 |   const draft = 'تكوين عربي لم يكتمل';
  111 |   await composer.fill(draft);
  112 |   for (const key of ['Enter', 'Home', 'Escape']) {
  113 |     await composer.dispatchEvent('keydown', { key, code: key, isComposing: true, bubbles: true });
  114 |   }
  115 |   await expect(composer).toHaveValue(draft);
  116 |   await expect(page.locator('.thread')).toBeVisible();
  117 |   await expect(page.locator('.bubble').filter({ hasText: draft })).toHaveCount(0);
  118 |   await composer.press('Home');
  119 |   await expect(page.locator('.thread')).toBeVisible();
  120 |   await composer.press('End'); await composer.press('Shift+Enter');
  121 |   await expect(composer).toHaveValue(`${draft}\n`);
  122 | });
  123 | 
  124 | test('group participants, gated attachment picker and local document route are consistent', async ({ page }) => {
  125 |   await enter(page); await thread(page, 'Transit project');
  126 |   await expect(page.locator('.group-author')).toContainText(['Omar Khaled', 'Salma Fathy']);
  127 |   await page.getByRole('button', { name: 'Attach', exact: true }).click();
  128 |   await expect(page.locator('.attachment-picker')).toBeVisible();
  129 |   await expect(page.locator('.attachment-picker')).not.toContainText('A good day.txt');
  130 |   await page.locator('.picker-media button').first().click();
  131 |   const text = 'مرفق المشروع — تحقق محلي';
  132 |   await page.getByRole('textbox', { name: 'Message text', exact: true }).fill(text);
  133 |   await page.getByRole('button', { name: 'Send message', exact: true }).click();
  134 |   const sent = page.locator('.bubble').filter({ hasText: text });
  135 |   await expect(sent.locator('.attachment-photo img')).toBeVisible();
  136 |   await sent.locator('.attachment-photo').click();
  137 |   await expect(page.getByRole('dialog').locator('img')).toBeVisible();
  138 |   await page.getByRole('button', { name: 'Close attachment', exact: true }).click();
  139 |   await page.getByRole('button', { name: 'Updated seminar room.pdf', exact: true }).click();
  140 |   await expect(page.locator('.app-files .file-preview .document-pages img').first()).toBeVisible();
  141 |   await expect(page.locator('.app-files')).toContainText('Updated seminar room');
  142 | });
  143 | 
```