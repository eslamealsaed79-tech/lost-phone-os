# Design research and decisions

## Research basis and scope

The product identity is **Qamar OS**. The primary visual direction remains the restrained iOS 18 style requested in the Phase 1 specification: ordinary photographic wallpaper, compact system chrome, familiar list hierarchy, restrained translucency and a four-column home screen. Android supplies secondary interaction references. This is an original fictional interface, with Lucide and original SVG symbols rather than official platform assets.

The resumed implementation audit on 10 December 2026 retrieved the official Apple HIG articles through their published Markdown alternatives. These are current documents and include newer iOS 26 Liquid Glass recommendations. They support the enduring navigation and accessibility principles below; Qamar does not adopt the newer floating glass visual system or present these pages as an archived iOS 18 specification. The supplied [iPhone User Guide for iOS 26](https://support.apple.com/guide/iphone/welcome/26/ios/26) returned HTTP 429 during the resumed audit, so it remains a reference rather than a claim of newly completed research.

| Official reference read | Finding | Qamar decision |
| --- | --- | --- |
| [Apple layout](https://developer.apple.com/design/human-interface-guidelines/layout.md) | Alignment, grouping, reading direction, safe areas and adaptable layouts make hierarchy predictable. | Consistent leading alignment, thin separators and nested detail screens; safe-area variables and a constrained desktop device frame. Arabic text uses natural direction while numbers and addresses remain isolated. |
| [Apple toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars.md) | Navigation and actions belong in deliberate, uncrowded groups; controls should identify their purpose clearly. | Compact app headers, a predictable Back control, named icon buttons and contextual actions near their content. Avoid a website navigation bar or an investigation dashboard. |
| [Apple tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars.md) | Tabs navigate top-level sections and preserve a section's navigation state. Stable labels help people understand location. | App tabs separate collections such as mail folders and phone sections; local actions remain buttons. Suspending an app preserves its view and scroll state. |
| [Apple typography](https://developer.apple.com/design/human-interface-guidelines/typography.md) | Legibility depends on size, weight, hierarchy and adaptation to accessibility choices. | Use the available system font stack, readable body/input text and restrained headings. Do not bundle Apple's fonts or block browser zoom. Target 44 CSS-pixel interaction areas where layout allows; verify small screens rather than claiming point-for-pixel equivalence with native iOS. |
| [Google Pixel navigation](https://support.google.com/pixelphone/answer/6073614) | Home, app overview and recent switching use distinct bottom gestures; visible navigation controls are established alternatives. | Separate bottom activation zones and Home/Switcher controls. A content scroll should not accidentally trigger app navigation. |
| [Google home organization](https://support.google.com/pixelphone/answer/2781850) | Home screens mix apps, folders, widgets and a row of favorites; long press reveals contextual organization. | Content packages define pages, a Utilities folder and a four-app dock. The widget uses the fictional date. Home editing is optional Phase 1 scope, not a decorative promise. |
| [MDN VisualViewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport) | The visible viewport can shrink independently of the layout viewport, particularly during keyboard display and pinch zoom. | Combine dynamic viewport height and safe-area CSS with viewport resize observation. Keep inputs inside the visible app surface and preserve browser zoom. Physical keyboard/address-bar behavior still needs real-device verification. |

## Visual and interaction system

The desktop presentation keeps a realistically proportioned phone on a neutral surround; mobile uses the available viewport without a second hardware frame. Shared surface, ink, muted text, separator and accent tokens coordinate light and dark appearances. Compact status information remains consistent across applications. Local photographs give the home and lock screens a personal background without decorative gaming borders.

Lists carry the interface: contact initials, sender or title, secondary preview, timestamp and a modest unread marker. Messages use separate incoming/outgoing bubbles, date context, local attachments and bidirectional text isolation. Photos use a dense grid and a focused viewer. Notes and files favor ordinary text and folder hierarchy over large cards. Each visible control must change the fictional phone or reveal useful information.

Bottom swipes, edge Back, home paging and top pulls use defined activation zones and have mouse/keyboard controls. Long press and context menus disclose secondary actions. App previews represent only the simulated interface. Transitions should use short transform/opacity changes; reduced-motion preferences suppress nonessential animation. Overlays and passcode entry keep focus inside the active layer and return it on dismissal.

The phone shares a content-seeded virtual clock rather than mixing real time into individual apps. Notification badges, previews, media controls, connectivity, brightness and appearance derive from shared device state. Fictional passcodes protect simulated content only; they provide no security boundary for browser storage.

## Browser and simulation boundaries

- A web page cannot replace the real device status bar, system keyboard, native scrolling physics or browser-reserved edge gestures. Fullscreen is initiated by the user and can be exited normally; support differs by browser.
- Safe areas and VisualViewport help with layout, but emulation does not prove correct behavior on physical iOS/Android devices, with every keyboard, text scale or address-bar state.
- Media playback requires a user interaction when the browser restricts autoplay. The five bundled voice memos contain synthetic speech samples. The gallery now has 24 distinct local JPEGs; there are no bundled video samples.
- The map is a fictional local diagram with saved places and simulated directions; it does not provide GPS or real navigation. Connectivity, flashlight, battery and rotation settings affect the virtual interface only.
- Offline support uses a service worker on HTTPS or localhost, after its complete asset cache has installed. Registration or storage may be unavailable in restricted browsing modes. Cached app updates activate after existing tabs using the previous build close; local phone state is independent of this static cache.
- No personal phone data, actual notifications, contacts, camera, microphone, real location or remote account services are accessed. The entry notice explains the simulation and the interface offers an exit.

Research describes the intended conventions. Actual responsive screenshots, functional checks and any remaining discrepancies are recorded in [qa-report.md](qa-report.md); this document does not claim a physical-device or pixel-perfect native OS test.
