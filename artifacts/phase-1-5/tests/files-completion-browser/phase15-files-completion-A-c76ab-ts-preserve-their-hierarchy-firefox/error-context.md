# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-files-completion.spec.ts >> AC-076 Files grid, list, sort, nested Back and successful Recents preserve their hierarchy
- Location: e2e\phase15-files-completion.spec.ts:17:1

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- main [ref=f1e6]:
  - generic [ref=f1e7]:
    - button "Notifications" [ref=f1e8] [cursor=pointer]: 10:42
    - button "Control Center" [ref=f1e9] [cursor=pointer]:
      - generic [ref=f1e21]: 76%
  - generic [ref=f1e23]:
    - heading "Files" [level=1] [ref=f1e25]
    - generic [ref=f1e27]:
      - textbox "Search files" [ref=f1e32]
      - generic [ref=f1e33]:
        - button "Browse" [active] [pressed] [ref=f1e34] [cursor=pointer]
        - button "Recents" [ref=f1e35] [cursor=pointer]
        - button "Grid" [ref=f1e36] [cursor=pointer]
        - combobox "Sort files" [ref=f1e37]:
          - option "Name"
          - option "Date"
          - option "Type" [selected]
      - generic [ref=f1e38]:
        - button "Downloads Folder · 15 Apr 2025" [ref=f1e39] [cursor=pointer]:
          - generic [ref=f1e43]:
            - generic [ref=f1e44]: Downloads
            - generic [ref=f1e45]: Folder · 15 Apr 2025
        - button "On My Phone Folder · 16 Apr 2025" [ref=f1e48] [cursor=pointer]:
          - generic [ref=f1e52]:
            - generic [ref=f1e53]: On My Phone
            - generic [ref=f1e54]: Folder · 16 Apr 2025
  - navigation "Phone navigation" [ref=f1e57]:
    - button "Go home" [ref=f1e58] [cursor=pointer]
    - button "Open app switcher" [ref=f1e59] [cursor=pointer]: •••
  - generic:
    - button "Lock device" [ref=f1e60] [cursor=pointer]
    - button "Help and game controls" [ref=f1e61] [cursor=pointer]
```