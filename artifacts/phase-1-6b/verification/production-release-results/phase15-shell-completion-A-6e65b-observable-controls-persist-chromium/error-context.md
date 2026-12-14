# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase15-shell-completion.spec.ts >> AC-097 all supported simulated setting values and observable controls persist
- Location: e2e\phase15-shell-completion.spec.ts:108:1

# Error details

```
Test timeout of 60000ms exceeded.
```

# Page snapshot

```yaml
- main [ref=f2e4]:
  - generic [ref=f2e5]:
    - button "الإشعارات" [ref=f2e6] [cursor=pointer]
    - button "مركز التحكم" [ref=f2e10] [cursor=pointer]
  - generic [ref=f2e15]:
    - button "‹ الإعدادات" [ref=f2e16] [cursor=pointer]
    - heading "اللغة والمنطقة" [level=2] [ref=f2e17]
    - generic [ref=f2e18]:
      - button "English" [ref=f2e19] [cursor=pointer]
      - button "العربية ✓" [pressed] [ref=f2e21] [cursor=pointer]:
        - generic [ref=f2e22]: العربية
        - generic [ref=f2e23]: ✓
    - paragraph [ref=f2e24]: "المنطقة: مصر · التقويم: ميلادي"
  - navigation "التنقل في الهاتف" [ref=f2e25]:
    - button "الشاشة الرئيسية" [ref=f2e26] [cursor=pointer]
    - button "التطبيقات المفتوحة" [ref=f2e27] [cursor=pointer]: •••
  - generic:
    - button "قفل الجهاز" [ref=f2e28] [cursor=pointer]
    - button "المساعدة والتحكم" [ref=f2e32] [cursor=pointer]
```