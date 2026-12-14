# Supplemental component spotchecks

Windows headless Chromium with mobile viewport/touch emulation. These are browser
checks, not physical phone, keyboard, installed-PWA or touch-latency verification.
The acceptance collector's final production run is the authoritative matrix.

The PNGs here were captured on the initial production preview at port 4186.
That build contained the Calculator, Maps, Messages, gallery and wrapping fixes,
but preceded the final Phone keypad, Midan DM header and dialog-height CSS edits.
They are intermediate implementation evidence, not a final artifact certificate.

- `landscape-calculator.png`: 844×390. Calculator uses a two-column layout; its
  keypad occupies 480×243 CSS pixels with no internal vertical overflow.
- `landscape-messages.png`: 844×390. A real conversation keeps 175.8 CSS pixels
  for scrollable messages; the composer ends at y=360 inside the 390px viewport.
- `small-landscape-messages-focused.png`: 568×320. Focused composer ends at
  y=290; scrollable thread remains 148px high and input type is 16px. Merely
  focusing in desktop emulation does not open a physical software keyboard.
- `small-landscape-maps.png`: 568×320. Map details use a 249.9×193 side panel,
  while all three map controls remain in the map area.
- `small-landscape-phone.png`: intermediate **before** the last keypad reflow;
  preserved to show why the later landscape component grid was added.

Latest source was additionally checked through Vite DEV on port 4188 with no
application-state injection or debug bridge. Phone then used a two-column
component grid at 568×320. Its 44px keypad buttons remain reachable by the
existing `.phone-scroll` area when the viewport is too short to show all rows.
The photo viewer retained 147.5px of media space plus an on-screen action toolbar;
Browser's toolbar fit without horizontal overflow. At 320×568, Messages,
Calculator and Calendar had app-content widths/scroll widths of 320/320 with no
horizontal overflow. Calculator keys measured 69.25×57.08; the Messages composer
ended at y=530 inside the 568px viewport.

The manual spotcheck session ended after a test locator failed to find the
gallery grid because Photos correctly restored its selected photo; a subsequent
check closed that view using its actual Close photo control. A later locator and
tool timeout interrupted supplemental tablet file-grid collection. These are
collector limitations, not claimed application failures. Full tablet coverage
belongs to the main acceptance run.
