# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-completion.spec.ts >> AC-046 incoming reply moves an older thread below pinned threads and updates unread timestamp
- Location: e2e\phase15-completion.spec.ts:96:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('.conversation-row').filter({ hasText: 'Kareem' })
Expected substring: "Thanks, I'll check it after the call."
Received string:    "KMKareem Mostafaversion10:42"

Call log:
  - Expect "toContainText" locator('.conversation-row').filter({ hasText: 'Kareem' }) with timeout 15000ms
  - waiting for locator('.conversation-row').filter({ hasText: 'Kareem' })
    5 × locator resolved to <button class="conversation-row">…</button>
      - unexpected value "KMKareem Mostafaversion10:42"
  - Test timeout of 30000ms exceeded.

```

```yaml
- button "KM Kareem Mostafa version 10:42":
  - text: KM Kareem Mostafa version
  - time: 10:42
```

# Test source

```ts
  6   | }
  7   | async function open(page: Page, name: string) {
  8   |   await page.getByRole('button', { name: 'Go home', exact: true }).click();
  9   |   await page.getByRole('button', { name: 'Search', exact: true }).click();
  10  |   await page.getByRole('textbox', { name: 'Search phone', exact: true }).fill(name);
  11  |   await page.locator('.search-results').getByRole('button', { name, exact: true }).click();
  12  | }
  13  | 
  14  | test('AC-022/098 production ignores dev query and keeps privileged controls outside Settings', async ({ page }) => {
  15  |   await enter(page, '?dev=1');
  16  |   expect(await page.evaluate(() => Object.keys(window).filter(key => /qamar|zustand/i.test(key)))).toEqual([]);
  17  |   await expect(page.locator('.dev-panel,.developer-panel')).toHaveCount(0);
  18  |   await open(page, 'Settings');
  19  |   const settings = page.locator('.app-settings');
  20  |   await expect(settings.getByRole('button', { name: /reset|developer/i })).toHaveCount(0);
  21  |   await settings.getByRole('button', { name: 'Date & time', exact: true }).click();
  22  |   await expect(settings).toContainText('Africa/Cairo');
  23  |   await expect(settings.locator('input,select')).toHaveCount(0);
  24  |   await settings.getByRole('button', { name: 'Settings', exact: false }).click();
  25  |   await settings.getByRole('button', { name: /About Qamar/ }).click();
  26  |   await expect(settings).toContainText('Qamar OS 1.5');
  27  |   await expect(settings).not.toContainText('0426');
  28  | });
  29  | 
  30  | test('AC-072 note title checklist pin folder ordering and restore survive reload', async ({ page }) => {
  31  |   await enter(page); await open(page, 'Notes');
  32  |   await page.getByRole('button', { name: 'New note', exact: true }).click();
  33  |   await page.getByRole('textbox', { name: 'Note title', exact: true }).fill('Completion ملاحظات');
  34  |   await page.getByRole('textbox', { name: 'Note body', exact: true }).fill('Independent mixed-language edit');
  35  |   await page.getByRole('button', { name: 'Add checklist item', exact: true }).click();
  36  |   await page.getByRole('textbox', { name: 'Checklist item', exact: true }).fill('Review production preview');
  37  |   await page.getByRole('checkbox', { name: 'Complete Review production preview', exact: true }).check();
  38  |   await page.getByRole('button', { name: 'Pin', exact: true }).click();
  39  |   const folder = page.getByRole('combobox', { name: 'Move note to folder', exact: true });
  40  |   const value = await folder.locator('option').nth(1).getAttribute('value');
  41  |   await folder.selectOption(value!);
  42  |   await page.reload();
  43  |   await expect(page.getByRole('textbox', { name: 'Note title', exact: true })).toHaveValue('Completion ملاحظات');
  44  |   await expect(page.getByRole('checkbox', { name: 'Complete Review production preview', exact: true })).toBeChecked();
  45  |   await expect(page.getByRole('button', { name: 'Unpin', exact: true })).toBeVisible();
  46  |   await expect(folder).toHaveValue(value!);
  47  |   await page.locator('.note-editor-top').getByRole('button', { name: 'Notes', exact: true }).click();
  48  |   await expect(page.locator('.note-card').first()).toContainText('Completion ملاحظات');
  49  |   await page.locator('.note-card').first().click();
  50  |   await page.getByRole('button', { name: 'Delete note', exact: true }).click();
  51  |   await page.getByRole('dialog').getByRole('button', { name: 'Delete', exact: true }).click();
  52  |   await page.getByRole('button', { name: 'Recently deleted', exact: true }).click();
  53  |   await page.locator('.note-card').filter({ hasText: 'Completion ملاحظات' }).click();
  54  |   await page.getByRole('button', { name: 'Restore note', exact: true }).click();
  55  |   await page.reload();
  56  |   await expect(page.getByRole('textbox', { name: 'Note body', exact: true })).toHaveValue('Independent mixed-language edit');
  57  | });
  58  | 
  59  | test('AC-063 normalized contact search and SMS routing stay inside the phone', async ({ page }) => {
  60  |   await enter(page); await open(page, 'Contacts');
  61  |   await page.getByRole('textbox', { name: 'Search contacts', exact: true }).fill('سَارَة');
  62  |   await expect(page.locator('.app-contacts .contact-row')).toHaveCount(1);
  63  |   await page.locator('.app-contacts .contact-row').click();
  64  |   await expect(page.locator('.contact-detail')).toContainText('Sara Hassan');
  65  |   await expect(page.locator('a[href^="tel:"],a[href^="sms:"],a[href^="mailto:"]')).toHaveCount(0);
  66  |   await page.locator('.contact-detail').getByRole('button', { name: 'Messages', exact: true }).click();
  67  |   await expect(page.locator('.app-messages .thread-profile')).toContainText('Sara Hassan');
  68  |   const channel = await page.evaluate(() => {
  69  |     const save = JSON.parse(localStorage.getItem('qamar-runtime-v2')!);
  70  |     const conversation = save.content.conversations.find((item: { id: string }) => item.id === save.appState.messages.selected);
  71  |     return conversation.channel ?? 'messages';
  72  |   });
  73  |   expect(channel).toBe('messages');
  74  | });
  75  | 
  76  | test('AC-089 local map search and keyboard pan require no external tiles or permissions', async ({ page, context }) => {
  77  |   const external: string[] = [];
  78  |   page.on('request', request => { if (!request.url().startsWith(new URL(test.info().project.use.baseURL!).origin)) external.push(request.url()); });
  79  |   await context.clearPermissions();
  80  |   await enter(page); await open(page, 'Maps');
  81  |   const search = page.locator('.qamar-maps input');
  82  |   await search.fill('Bean');
  83  |   await expect(page.locator('.map-place-row')).toHaveCount(1);
  84  |   await page.locator('.map-place-row').click();
  85  |   await expect(page.locator('.qamar-maps')).toContainText('Bean & Brick');
  86  |   const map = page.getByRole('region', { name: /Campus district map/ });
  87  |   await map.focus();
  88  |   const before = await page.locator('.district-map-art').getAttribute('style');
  89  |   await page.keyboard.press('ArrowRight');
  90  |   await expect(page.locator('.district-map-art')).not.toHaveAttribute('style', before!);
  91  |   await page.reload();
  92  |   await expect(page.locator('.qamar-maps')).toContainText('Bean & Brick');
  93  |   expect(external).toEqual([]);
  94  | });
  95  | 
  96  | test('AC-046 incoming reply moves an older thread below pinned threads and updates unread timestamp', async ({ page }) => {
  97  |   await enter(page); await open(page, 'Messages');
  98  |   const row = page.locator('.conversation-row').filter({ hasText: 'Kareem Nabil' });
  99  |   // Select by authored contact name from this fixture; no injected narrative event.
  100 |   const target = (await row.count()) ? row : page.locator('.conversation-row').filter({ hasText: 'Kareem' });
  101 |   const oldTime = await target.locator('time').innerText();
  102 |   await target.click();
  103 |   await page.locator('.compose textarea').fill('version');
  104 |   await page.locator('.compose textarea').press('Enter');
  105 |   await page.locator('.app-messages .thread > .inline-back').click();
> 106 |   await expect(target).toContainText("Thanks, I'll check it after the call.", { timeout: 15_000 });
      |                        ^ Error: expect(locator).toContainText(expected) failed
  107 |   await expect(target.locator('.row-meta i')).toHaveText('1');
  108 |   await expect(target.locator('time')).not.toHaveText(oldTime);
  109 |   const order = await page.locator('.conversation-row .row-main > b').allTextContents();
  110 |   const position = order.findIndex(name => name.includes('Kareem'));
  111 |   expect(position).toBeGreaterThan(0);
  112 |   expect(order.slice(0, position).every(name => name.startsWith('⌖'))).toBe(true);
  113 |   expect(order.slice(position + 1).every(name => !name.startsWith('⌖'))).toBe(true);
  114 |   await target.click();
  115 |   await expect(page.locator('.message-list')).toContainText("Thanks, I'll check it after the call.");
  116 |   await expect.poll(() => page.evaluate(() => {
  117 |     const save = JSON.parse(localStorage.getItem('qamar-runtime-v2')!);
  118 |     return save.content.conversations.find((item: { id: string }) => item.id === save.appState.messages.selected).unreadCount;
  119 |   })).toBe(0);
  120 | });
  121 | 
```