# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phone-smoke.spec.ts >> photo viewer zoom, metadata, favorites, deletion and restore persist
- Location: e2e\phone-smoke.spec.ts:231:1

# Error details

```
Error: expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 33
Received:    0
```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e16]: 76%
  - generic [ref=e18]:
    - heading "Photos" [level=1] [ref=e20]
    - generic [ref=e22]:
      - generic [ref=e23]:
        - button "Library" [ref=e24] [cursor=pointer]
        - button "Albums" [ref=e25] [cursor=pointer]
        - button "Select" [ref=e26] [cursor=pointer]
      - textbox "Search photos" [ref=e31]:
        - /placeholder: Search photos and places
      - status
      - generic [ref=e32]:
        - generic [ref=e33]: All photos
        - generic [ref=e34]: 35 items
      - generic [ref=e35]:
        - heading "Today" [level=3] [ref=e36]
        - generic [ref=e37]:
          - 'button "Actual Transit project chat screenshot: Salma asks A102, Omar confirms B204, Maya shares the agreed version" [ref=e38] [cursor=pointer]':
            - 'img "Actual Transit project chat screenshot: Salma asks A102, Omar confirms B204, Maya shares the agreed version" [ref=e39]'
          - 'button "Actual Calendar screenshot: Transit presentation Thursday 17 April 11:00–12:30 in B204, reminder10:30 Africa/Cairo" [ref=e40] [cursor=pointer]':
            - 'img "Actual Calendar screenshot: Transit presentation Thursday 17 April 11:00–12:30 in B204, reminder10:30 Africa/Cairo" [ref=e41]'
          - button "Three cups of coffee held over a table" [ref=e42] [cursor=pointer]:
            - img "Three cups of coffee held over a table" [ref=e43]
      - generic [ref=e44]:
        - heading "15 April 2025" [level=3] [ref=e45]
        - generic [ref=e46]:
          - button "Original rendered Dayra plan for Saturday coffee, arrival15:30" [ref=e47] [cursor=pointer]:
            - img "Original rendered Dayra plan for Saturday coffee, arrival15:30" [ref=e48]
          - button "Original rendered Bean & Brick receipt, 15 April 17:22, 185 EGP" [ref=e49] [cursor=pointer]:
            - img "Original rendered Bean & Brick receipt, 15 April 17:22, 185 EGP" [ref=e50]
          - 'button "Original rendered seminar notice: Thursday 17 April 11:00–12:30, B204" [ref=e51] [cursor=pointer]':
            - 'img "Original rendered seminar notice: Thursday 17 April 11:00–12:30, B204" [ref=e52]'
          - button "An open notebook and pen on a desk" [ref=e53] [cursor=pointer]:
            - img "An open notebook and pen on a desk" [ref=e54]
      - generic [ref=e55]:
        - heading "14 April 2025" [level=3] [ref=e56]
        - button "A sunset over layered mountain ridges" [ref=e58] [cursor=pointer]:
          - img "A sunset over layered mountain ridges" [ref=e59]
      - generic [ref=e60]:
        - heading "13 April 2025" [level=3] [ref=e61]
        - button "Colorful houses overlooking the sea" [ref=e63] [cursor=pointer]:
          - img "Colorful houses overlooking the sea" [ref=e64]
      - generic [ref=e65]:
        - heading "12 April 2025" [level=3] [ref=e66]
        - button "A close-up of green fern leaves" [ref=e68] [cursor=pointer]:
          - img "A close-up of green fern leaves" [ref=e69]
      - generic [ref=e70]:
        - heading "11 April 2025" [level=3] [ref=e71]
        - button "A cafe interior with wooden tables" [ref=e73] [cursor=pointer]:
          - img "A cafe interior with wooden tables" [ref=e74]
      - generic [ref=e75]:
        - heading "10 April 2025" [level=3] [ref=e76]
        - button "A colorful freshly prepared meal" [ref=e78] [cursor=pointer]:
          - img "A colorful freshly prepared meal" [ref=e79]
      - generic [ref=e80]:
        - heading "9 April 2025" [level=3] [ref=e81]
        - button "Small waves beneath a pink sunset" [ref=e83] [cursor=pointer]:
          - img "Small waves beneath a pink sunset" [ref=e84]
      - generic [ref=e85]:
        - heading "8 April 2025" [level=3] [ref=e86]
        - button "Bookshelves filled with books" [ref=e88] [cursor=pointer]:
          - img "Bookshelves filled with books" [ref=e89]
      - generic [ref=e90]:
        - heading "7 April 2025" [level=3] [ref=e91]
        - button "A notebook and laptop on a work desk" [ref=e93] [cursor=pointer]:
          - img "A notebook and laptop on a work desk" [ref=e94]
      - generic [ref=e95]:
        - heading "6 April 2025" [level=3] [ref=e96]
        - button "A sandy beach and clear blue water" [ref=e98] [cursor=pointer]:
          - img "A sandy beach and clear blue water" [ref=e99]
      - generic [ref=e100]:
        - heading "5 April 2025" [level=3] [ref=e101]
        - button "Yellow flowers against a blue sky" [ref=e103] [cursor=pointer]:
          - img "Yellow flowers against a blue sky" [ref=e104]
      - generic [ref=e105]:
        - heading "4 April 2025" [level=3] [ref=e106]
        - button "Glass buildings against the sky" [ref=e108] [cursor=pointer]:
          - img "Glass buildings against the sky" [ref=e109]
      - generic [ref=e110]:
        - heading "3 April 2025" [level=3] [ref=e111]
        - button "Freshly baked bread" [ref=e113] [cursor=pointer]:
          - img "Freshly baked bread" [ref=e114]
      - generic [ref=e115]:
        - heading "2 April 2025" [level=3] [ref=e116]
        - button "A bowl of pasta with fresh vegetables" [ref=e118] [cursor=pointer]:
          - img "A bowl of pasta with fresh vegetables" [ref=e119]
      - generic [ref=e120]:
        - heading "1 April 2025" [level=3] [ref=e121]
        - button "A cat looking toward the camera" [ref=e123] [cursor=pointer]:
          - img "A cat looking toward the camera" [ref=e124]
      - generic [ref=e125]:
        - heading "31 March 2025" [level=3] [ref=e126]
        - button "Piano keys photographed up close" [ref=e128] [cursor=pointer]:
          - img "Piano keys photographed up close" [ref=e129]
      - generic [ref=e130]:
        - heading "30 March 2025" [level=3] [ref=e131]
        - button "Mountains beneath a starry sky" [ref=e133] [cursor=pointer]:
          - img "Mountains beneath a starry sky" [ref=e134]
      - generic [ref=e135]:
        - heading "29 March 2025" [level=3] [ref=e136]
        - button "A notebook on a study table" [ref=e138] [cursor=pointer]:
          - img "A notebook on a study table" [ref=e139]
      - generic [ref=e140]:
        - heading "28 March 2025" [level=3] [ref=e141]
        - button "Breakfast toast with fresh fruit" [ref=e143] [cursor=pointer]:
          - img "Breakfast toast with fresh fruit" [ref=e144]
      - generic [ref=e145]:
        - heading "27 March 2025" [level=3] [ref=e146]
        - button "Sunlight falling through a forest" [ref=e148] [cursor=pointer]:
          - img "Sunlight falling through a forest" [ref=e149]
      - generic [ref=e150]:
        - heading "26 March 2025" [level=3] [ref=e151]
        - button "The ocean stretching to the horizon" [ref=e153] [cursor=pointer]:
          - img "The ocean stretching to the horizon" [ref=e154]
      - generic [ref=e155]:
        - heading "25 March 2025" [level=3] [ref=e156]
        - button "A comfortable living room interior" [ref=e158] [cursor=pointer]:
          - img "A comfortable living room interior" [ref=e159]
      - generic [ref=e160]:
        - heading "24 March 2025" [level=3] [ref=e161]
        - button "A dramatic mountain landscape" [ref=e163] [cursor=pointer]:
          - img "A dramatic mountain landscape" [ref=e164]
      - generic [ref=e165]:
        - heading "22 March 2023" [level=3] [ref=e166]
        - button "Saved street reference by Martin Doudoroff, Cairo 2023" [ref=e168] [cursor=pointer]:
          - img "Saved street reference by Martin Doudoroff, Cairo 2023" [ref=e169]
      - generic [ref=e170]:
        - heading "16 April 2020" [level=3] [ref=e171]
        - button "Saved historical Cairo dawn footage by Wex Major98, 2020" [ref=e173] [cursor=pointer]:
          - img "Saved historical Cairo dawn footage by Wex Major98, 2020" [ref=e174]
          - generic [ref=e175]: ▶ 0:07
      - generic [ref=e176]:
        - heading "24 December 2019" [level=3] [ref=e177]
        - button "Saved traffic reference by Tim Adams, Cairo 2019" [ref=e179] [cursor=pointer]:
          - img "Saved traffic reference by Tim Adams, Cairo 2019" [ref=e180]
      - generic [ref=e181]:
        - heading "12 December 2019" [level=3] [ref=e182]
        - button "Saved historical desert-road footage by Faris El-Gwely, 2019" [ref=e184] [cursor=pointer]:
          - img "Saved historical desert-road footage by Faris El-Gwely, 2019" [ref=e185]
          - generic [ref=e186]: ▶ 0:08
      - generic [ref=e187]:
        - heading "9 December 2016" [level=3] [ref=e188]
        - button "Saved empty metro carriage reference by Reem Al-Kashif, 2016" [ref=e190] [cursor=pointer]:
          - img "Saved empty metro carriage reference by Reem Al-Kashif, 2016" [ref=e191]
      - generic [ref=e192]:
        - heading "14 June 2007" [level=3] [ref=e193]
        - button "Saved night street reference by Vyacheslav Argenberg, Cairo 2007" [ref=e195] [cursor=pointer]:
          - img "Saved night street reference by Vyacheslav Argenberg, Cairo 2007" [ref=e196]
  - navigation "Phone navigation" [ref=e197]:
    - button "Go home" [ref=e198] [cursor=pointer]
    - button "Open app switcher" [ref=e199] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e200] [cursor=pointer]
    - button "Help and game controls" [ref=e201] [cursor=pointer]
```

# Test source

```ts
  136 |     await page.getByRole('button', { name: 'Contacts', exact: true }).click();
  137 |     await page.locator('.phone-contact-row').filter({ hasText: 'Sara Hassan' }).click();
  138 |     await page.getByRole('button', { name: 'Call', exact: true }).click();
  139 |     await expect(page.getByRole('dialog', { name: 'Call', exact: true })).toContainText('Calling');
  140 |   }
  141 |   const call = page.locator('.qamar-call');
  142 |   await expect(call).toContainText('Connected', { timeout: 12_000 });
  143 |   await expect(call.getByRole('status', { name: 'Call duration', exact: true })).toHaveText(/\d+:\d\d/);
  144 |   await expect(call).toContainText('Recording unavailable');
  145 |   // Only characters with an authored call script offer a transcript.
  146 |   if (await call.getByRole('button', { name: 'Transcript', exact: true }).count()) {
  147 |     await call.getByRole('button', { name: 'Transcript', exact: true }).click();
  148 |     await expect(call.locator('.call-transcript')).toBeVisible();
  149 |   }
  150 |   await call.getByRole('button', { name: 'Speaker', exact: true }).click();
  151 |   await expect(call.getByRole('button', { name: 'Speaker', exact: true })).toHaveAttribute('aria-pressed', 'true');
  152 |   await call.getByRole('button', { name: 'End call', exact: true }).click();
  153 |   await expect(call).toHaveCount(0);
  154 | });
  155 | 
  156 | test('pointer gestures page Home, return Home, open multitasking and pull notifications', async ({ page }) => {
  157 |   await enter(page);
  158 |   const screen = (await page.locator('.screen').boundingBox())!;
  159 |   const swipe = async (x1: number, y1: number, x2: number, y2: number, hold = false) => {
  160 |     await page.mouse.move(screen.x + x1, screen.y + y1);
  161 |     await page.mouse.down();
  162 |     await page.mouse.move(screen.x + x2, screen.y + y2, { steps: hold ? 4 : 1 });
  163 |     if (hold) await page.waitForTimeout(450); // Deliberate physical swipe-and-hold duration.
  164 |     await page.mouse.up();
  165 |   };
  166 |   await swipe(screen.width * .8, 420, screen.width * .2, 420);
  167 |   await expect(page.getByRole('button', { name: 'Home page 2', exact: true })).toHaveAttribute('aria-current', 'page');
  168 |   await openApp(page, 'Messages');
  169 |   await swipe(screen.width / 2, screen.height - 12, screen.width / 2, screen.height - 85);
  170 |   await expect(page.locator('.home-screen')).toBeVisible();
  171 |   await openApp(page, 'Messages');
  172 |   await swipe(screen.width / 2, screen.height - 12, screen.width / 2, screen.height - 100, true);
  173 |   await expect(page.locator('.switcher-overlay')).toBeVisible();
  174 |   await page.getByRole('button', { name: 'Close', exact: true }).click();
  175 |   await swipe(45, 20, 45, 110);
  176 |   await expect(page.locator('.notifications-overlay')).toBeVisible();
  177 | });
  178 | 
  179 | test('calculator handles subtraction, repeated multiplication, decimals and invalid division', async ({ page }) => {
  180 |   await enter(page);
  181 |   await openApp(page, 'Calculator');
  182 |   const keys = page.locator('.calc-keys');
  183 |   for (const key of ['8', '−', '3', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  184 |   await expect(page.locator('.calc-display b')).toHaveText('5');
  185 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  186 |   for (const key of ['2', '×', '3', '×', '4', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  187 |   await expect(page.locator('.calc-display b')).toHaveText('24');
  188 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  189 |   for (const key of ['0', '.', '1', '+', '0', '.', '2', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  190 |   await expect(page.locator('.calc-display b')).toHaveText('0.3');
  191 |   await keys.getByRole('button', { name: 'Clear', exact: true }).click();
  192 |   for (const key of ['8', '÷', '0', '=']) await keys.getByRole('button', { name: key, exact: true }).click();
  193 |   await expect(page.locator('.calc-display b')).toHaveText('Error');
  194 | });
  195 | 
  196 | test('edits a note and preserves its text after reload', async ({ page }) => {
  197 |   await enter(page);
  198 |   await openApp(page, 'Notes');
  199 |   await page.locator('.note-card').first().click();
  200 |   await page.locator('.note-editor textarea').fill('قائمة الأسبوع\nCoffee beans\nلبن وعيش بلدي');
  201 |   await page.reload();
  202 |   await expect(page.locator('.note-editor textarea')).toHaveValue('قائمة الأسبوع\nCoffee beans\nلبن وعيش بلدي');
  203 | });
  204 | 
  205 | test('reset requires confirmation and restores the initial device', async ({ page }) => {
  206 |   await enter(page); await openApp(page, 'Settings');
  207 |   await page.getByRole('button', { name: 'Help and game controls', exact: true }).click();
  208 |   await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  209 |   await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  210 |   await expect(page.locator('.game-confirm')).toHaveCount(0);
  211 |   await page.getByRole('button', { name: 'Reset demo phone', exact: true }).click();
  212 |   await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  213 |   await expect(page.locator('.home-screen')).toBeVisible();
  214 |   await page.reload(); await expect(page.locator('.home-screen')).toBeVisible();
  215 | });
  216 | 
  217 | test('language changes preserve natural Arabic and mixed content directions', async ({ page }) => {
  218 |   await enter(page); await openApp(page, 'Settings');
  219 |   await page.getByRole('button', { name: /Language.*Region/i }).click();
  220 |   await page.getByRole('button', { name: 'العربية', exact: true }).click();
  221 |   await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  222 |   await page.getByRole('button', { name: 'الشاشة الرئيسية', exact: true }).click();
  223 |   await page.getByRole('button', { name: 'بحث', exact: true }).click();
  224 |   await page.locator('.search-overlay input').fill('الرسائل');
  225 |   await page.locator('.search-results').getByRole('button', { name: 'الرسائل', exact: true }).click();
  226 |   await page.locator('.conversation-row').first().click();
  227 |   await expect(page.locator('.bubble').first()).toHaveAttribute('dir', 'auto');
  228 |   await expect(page.locator('.bubble').first()).toContainText(/[\u0600-\u06ff]/u);
  229 | });
  230 | 
  231 | test('photo viewer zoom, metadata, favorites, deletion and restore persist', async ({ page }) => {
  232 |   await enter(page);
  233 |   await openApp(page, 'Photos');
  234 |   // Capture additions extend the enhanced library without changing this deletion/restore contract.
  235 |   const initialCount = await page.locator('.photo-grid button').count();
> 236 |   expect(initialCount).toBeGreaterThanOrEqual(33);
      |                        ^ Error: expect(received).toBeGreaterThanOrEqual(expected)
  237 |   await page.locator('.photo-grid button').first().click();
  238 |   await expect(page.locator('.photo-viewer img')).toBeVisible();
  239 |   await page.getByRole('button', { name: 'Zoom photo', exact: true }).click();
  240 |   await expect(page.locator('.photo-pan img')).toHaveAttribute('style', /scale\(2\)/);
  241 |   await page.getByRole('button', { name: 'Photo information', exact: true }).click();
  242 |   await expect(page.locator('.photo-info')).toBeVisible();
  243 |   await page.getByRole('button', { name: 'Favorite photo', exact: true }).click();
  244 |   const favorite = await page.getByRole('button', { name: 'Favorite photo', exact: true }).getAttribute('aria-pressed');
  245 |   await page.reload();
  246 |   await expect(page.getByRole('button', { name: 'Favorite photo', exact: true })).toHaveAttribute('aria-pressed', favorite!);
  247 |   await page.getByRole('button', { name: 'Delete photo', exact: true }).click();
  248 |   await expect(page.locator('.photo-grid button')).toHaveCount(initialCount - 1);
  249 |   await page.getByRole('button', { name: 'Albums', exact: true }).click();
  250 |   await page.getByRole('button', { name: /Recently deleted/ }).click();
  251 |   await page.locator('.photo-grid button').first().click();
  252 |   await page.getByRole('button', { name: 'Restore photo', exact: true }).click();
  253 |   await expect(page.locator('.photo-grid button')).toHaveCount(0);
  254 | });
  255 | 
  256 | test('locked files reject a wrong passcode and recheck session access after reload', async ({ page }) => {
  257 |   await enter(page);
  258 |   await openApp(page, 'Files');
  259 |   await page.locator('.file-row').filter({ hasText: 'On My Phone' }).click();
  260 |   await page.locator('.file-row').filter({ hasText: 'Locked' }).first().click();
  261 |   await page.getByLabel('File passcode', { exact: true }).fill('0000');
  262 |   await page.getByRole('button', { name: 'Unlock file', exact: true }).click();
  263 |   await expect(page.getByRole('alert')).toContainText('Incorrect passcode');
  264 |   await page.getByLabel('File passcode', { exact: true }).fill('0426');
  265 |   await page.getByRole('button', { name: 'Unlock file', exact: true }).click();
  266 |   await expect(page.locator('.unlock-form')).toHaveCount(0);
  267 |   await page.reload();
  268 |   await expect(page.locator('.unlock-form')).toBeVisible();
  269 |   await page.getByLabel('File passcode', { exact: true }).fill('0426');
  270 |   await page.getByRole('button', { name: 'Unlock file', exact: true }).click();
  271 |   await expect(page.locator('.files-view')).toBeVisible();
  272 | });
  273 | 
  274 | test('mail compose sends locally, stores the thread, archives and restores it', async ({ page }) => {
  275 |   await enter(page);
  276 |   await openApp(page, 'Mail');
  277 |   await page.getByRole('button', { name: 'Compose', exact: true }).click();
  278 |   await page.getByRole('textbox', { name: 'Recipient', exact: true }).fill('sara@example.test');
  279 |   await page.getByRole('textbox', { name: 'Subject', exact: true }).fill('Coffee after the presentation');
  280 |   await page.getByRole('textbox', { name: 'Email body', exact: true }).fill('تمام، نتقابل الساعة ستة. See you there!');
  281 |   await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  282 |   await expect(page.locator('.mail-folders').getByRole('button', { name: 'Drafts', exact: true })).toHaveAttribute('aria-pressed', 'true');
  283 |   await page.reload();
  284 |   await page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' }).click();
  285 |   await expect(page.getByRole('textbox', { name: 'Email body', exact: true })).toHaveValue('تمام، نتقابل الساعة ستة. See you there!');
  286 |   await page.getByRole('button', { name: 'Send locally', exact: true }).click();
  287 |   await expect(page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' })).toBeVisible();
  288 |   await expect(page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' })).toHaveCount(1);
  289 |   await page.reload();
  290 |   await page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' }).click();
  291 |   await expect(page.locator('.mail-body')).toContainText('See you there!');
  292 |   await page.getByRole('button', { name: 'Archive', exact: true }).click();
  293 |   await page.getByRole('navigation', { name: 'Mailboxes', exact: true }).getByRole('button', { name: 'Archive', exact: true }).click();
  294 |   await page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' }).click();
  295 |   await page.getByRole('button', { name: 'Move to Inbox', exact: true }).click();
  296 |   await page.getByRole('navigation', { name: 'Mailboxes', exact: true }).getByRole('button', { name: 'Inbox', exact: true }).click();
  297 |   await expect(page.locator('.mail-row').filter({ hasText: 'Coffee after the presentation' })).toBeVisible();
  298 | });
  299 | 
  300 | test('fictional browser supports back, forward, bookmarks and independent tabs', async ({ page }) => {
  301 |   await enter(page);
  302 |   await openApp(page, 'Browser');
  303 |   await page.locator('.browser-link').first().click();
  304 |   await expect(page.locator('.fictional-page')).toBeVisible();
  305 |   const title = await page.locator('.fictional-page h2').innerText();
  306 |   await page.getByRole('button', { name: 'Back in browser', exact: true }).click();
  307 |   await expect(page.locator('.fictional-page')).toHaveCount(0);
  308 |   await page.getByRole('button', { name: 'Forward', exact: true }).click();
  309 |   await expect(page.locator('.fictional-page h2')).toHaveText(title);
  310 |   await expect(page.locator('.site-transit')).toBeVisible();
  311 |   await expect(page.locator('.site-sections')).toContainText('Library Square');
  312 |   await page.getByRole('button', { name: 'Cafe menu', exact: true }).click();
  313 |   await expect(page.locator('.site-cafe')).toBeVisible();
  314 |   await expect(page.locator('.site-sections')).toContainText('Cinnamon pastry');
  315 |   await page.getByRole('button', { name: 'Back in browser', exact: true }).click();
  316 |   await expect(page.locator('.fictional-page h2')).toHaveText(title);
  317 |   const bookmark = page.getByRole('button', { name: 'Bookmark page', exact: true });
  318 |   if (await bookmark.getAttribute('aria-pressed') !== 'true') await bookmark.click();
  319 |   await page.getByRole('button', { name: 'Bookmarks', exact: true }).click();
  320 |   await expect(page.locator('.browser-link').filter({ hasText: title })).toBeVisible();
  321 |   await page.getByRole('button', { name: '1 Tabs', exact: true }).click();
  322 |   await page.getByRole('button', { name: 'New tab', exact: true }).click();
  323 |   await expect(page.getByRole('button', { name: '2 Tabs', exact: true })).toBeVisible();
  324 |   await page.reload();
  325 |   await expect(page.getByRole('button', { name: '2 Tabs', exact: true })).toBeVisible();
  326 | });
  327 | 
  328 | test('social likes, comments and saved posts persist', async ({ page }) => {
  329 |   await enter(page);
  330 |   await openApp(page, 'Midan');
  331 |   const post = page.locator('.midan-post').first();
  332 |   const like = post.getByRole('button', { name: 'Like post', exact: true });
  333 |   if (await like.getAttribute('aria-pressed') !== 'true') await like.click();
  334 |   await post.getByRole('button', { name: 'View comments', exact: true }).click();
  335 |   await page.getByRole('textbox', { name: 'Write a comment', exact: true }).fill('Looks lovely — المكان جميل');
  336 |   await page.getByRole('button', { name: 'Post comment', exact: true }).click();
```