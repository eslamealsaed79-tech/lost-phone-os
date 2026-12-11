# Shell completion acceptance evidence

11 December 2026, Africa/Cairo. `e2e/phase15-shell-completion.spec.ts` adds normal production UI coverage for four previously partial acceptance rows. It reads saved state only to verify outcomes; it never injects runtime/store state or uses developer controls.

| Row | Added evidence |
|---|---|
| AC-026 | All 15 installed apps independently searched and launched; all three Utilities folder children launched; page controls and dismissal checked. |
| AC-031 | A genuinely protected note is unlocked, shown in its switcher preview, then device-locked. The protected body is removed, the workspace is inert and hidden from accessibility, and the locked switcher shortcut cannot open. After device unlock the resource grant is revoked and its switcher preview is redacted. Lock and redacted-switcher screenshots are captured. |
| AC-039 | A normal authored greeting produces two provider replies, giving three actual Messages notifications in one group. Individual dismissal removes exactly one record persistently. Dismissal and clear-all preserve unread message badges; bringing the actual unread messages into view clears their unread count and reduces the badge. |
| AC-097 | Settings and Control Center change all exposed simulated switches, brightness, volume, appearance, wallpaper, notification-preview policy, flashlight and language. Values and actual UI effects persist through reload, including Arabic direction. This is simulated browser evidence; physical hardware behavior is outside these controls. |

Local Chromium targeted outcomes: AC-026/031/097 passed in `artifacts/phase-1-5/tests/completion-shell-corrected.json`; AC-039 passed in `completion-shell-badge-confirmation.json` (25.3s). No application change was required. The final all-engine production suite must supersede this targeted evidence.

Initial harness failures are retained in `completion-shell-targeted.json` and `completion-shell-corrected.json`. Their causes were test assumptions: physical visibility of a lock-covered resource-unlock container, an unmatched authored reply keyword, the selected language's visible checkmark in its accessible button name, and preserved old reading position. The final tests assert actual protected-body removal/inert state, use a normal supported greeting, include the selected checkmark, and scroll new messages into view before expecting read receipts. None of the original application tests were weakened.
