# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-shell-completion.spec.ts >> AC-026 every installed app launches from search and every Utilities item launches
- Location: e2e\phase15-shell-completion.spec.ts:15:1

# Error details

```
Test timeout of 60000ms exceeded.
```

# Page snapshot

```yaml
- main [ref=e4]:
  - generic [ref=e5]:
    - button "Notifications" [ref=e6] [cursor=pointer]: 10:43
    - button "Control Center" [ref=e7] [cursor=pointer]:
      - generic [ref=e19]: 76%
  - generic [ref=e21]:
    - button "Open calendar" [ref=e22] [cursor=pointer]:
      - generic [ref=e23]: Apr Wed
      - strong [ref=e24]: "16"
      - generic [ref=e25]: Transit presentation
      - time [ref=e26]: "Next: Thu 11:00"
    - generic [ref=e28]:
      - generic [ref=e29]:
        - button "Notes" [ref=e30] [cursor=pointer]
        - button "Files" [ref=e38] [cursor=pointer]
        - button "Mail" [ref=e46] [cursor=pointer]:
          - generic [ref=e47]: "2"
        - button "Midan" [ref=e54] [cursor=pointer]
        - button "Calendar" [ref=e62] [cursor=pointer]:
          - generic [ref=e65]:
            - generic [ref=e66]: QAMAR
            - generic [ref=e67]: "16"
        - button "Maps" [ref=e69] [cursor=pointer]
        - button "Settings" [ref=e78] [cursor=pointer]
        - button "Contacts" [ref=e86] [cursor=pointer]
      - button [ref=e95] [cursor=pointer]:
        - generic [ref=e112]: Utilities
    - button "Search" [ref=e113] [cursor=pointer]
    - generic [ref=e117]:
      - button "Home page 1" [active] [ref=e118] [cursor=pointer]
      - button "Home page 2" [ref=e119] [cursor=pointer]
    - generic [ref=e120]:
      - button "Phone" [ref=e121] [cursor=pointer]
      - button "Messages" [ref=e126] [cursor=pointer]:
        - generic [ref=e127]: "4"
      - button "Browser" [ref=e133] [cursor=pointer]
      - button "Photos" [ref=e140] [cursor=pointer]
  - navigation "Phone navigation" [ref=e153]:
    - button "Go home" [ref=e154] [cursor=pointer]
    - button "Open app switcher" [ref=e155] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e156] [cursor=pointer]
    - button "Help and game controls" [ref=e160] [cursor=pointer]
```