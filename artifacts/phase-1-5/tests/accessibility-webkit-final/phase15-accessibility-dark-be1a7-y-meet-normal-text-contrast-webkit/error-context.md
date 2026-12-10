# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-accessibility.spec.ts >> dark incoming messages, recording titles and mail body meet normal text contrast
- Location: e2e\phase15-accessibility.spec.ts:56:1

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- main [ref=e6]:
  - generic [ref=e7]:
    - button "Notifications" [ref=e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=e9] [cursor=pointer]:
      - generic [ref=e16]: 76%
  - generic [ref=e20]:
    - generic [ref=e21]:
      - button "Mailbox" [ref=e22] [cursor=pointer]
      - button "Archive" [ref=e25] [cursor=pointer]
      - button "Move to Trash" [ref=e29] [cursor=pointer]
    - heading "Updated seminar room — Thursday" [level=2] [ref=e33]
    - article [ref=e34]:
      - generic [ref=e35]:
        - generic [ref=e36]: "N"
        - generic [ref=e37]:
          - generic [ref=e38]: Nour Institute · Department
          - generic [ref=e39]: notices@campus.example
          - generic [ref=e40]: "To: maya@qamar.example"
      - time [ref=e41]: 15 Apr 2025, 16:00
      - paragraph [ref=e42]: Thursday 17 April,11:00–12:30, B204. Please bring the final slides. The previous room A102 is no longer available. The updated department notice is attached.
      - button "Updated room notice.pdf 2 KB" [ref=e43] [cursor=pointer]:
        - generic [ref=e46]: Updated room notice.pdf
        - generic [ref=e47]: 2 KB
    - article [ref=e48]:
      - generic [ref=e49]:
        - generic [ref=e50]: M
        - generic [ref=e51]:
          - generic [ref=e52]: Maya Hassan
          - generic [ref=e53]: maya@qamar.example
          - generic [ref=e54]: "To: notices@campus.example"
      - time [ref=e55]: 15 Apr 2025, 16:51
      - paragraph [ref=e56]: Thanks for the update. Our group will bring the final slides and survey charts.
    - navigation "Related pages" [ref=e57]:
      - button "Nour Institute · Department bulletin campus.example" [ref=e58] [cursor=pointer]:
        - generic [ref=e59]: Nour Institute · Department bulletin
        - generic [ref=e60]: campus.example
      - button "Student corner · Thursday seminar students.example" [ref=e61] [cursor=pointer]:
        - generic [ref=e62]: Student corner · Thursday seminar
        - generic [ref=e63]: students.example
    - generic [ref=e64]:
      - button "Reply" [ref=e65] [cursor=pointer]
      - button "Forward message" [ref=e69] [cursor=pointer]
  - navigation "Phone navigation" [ref=e73]:
    - button "Go home" [ref=e74] [cursor=pointer]
    - button "Open app switcher" [ref=e75] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=e76] [cursor=pointer]
    - button "Help and game controls" [ref=e77] [cursor=pointer]
```