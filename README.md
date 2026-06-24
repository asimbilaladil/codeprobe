# CodeProbe ⚡

> Lightning-fast AI code linter powered by Groq — catches bugs, security issues & logic flaws in seconds.

[![npm version](https://img.shields.io/npm/v/codeprobe.svg)](https://www.npmjs.com/package/codeprobe)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Unlike traditional linters (ESLint, Pylint) that only check syntax rules, **CodeProbe understands your code's logic** — catching SQL injections, race conditions, bad architecture, and more.

---

## ✨ Features

- ⚡ **Blazing fast** — Groq inference is 10x faster than OpenAI
- 🔍 **Deep analysis** — bugs, security, performance, logic flaws
- 🛡️ **Security-first** — catches SQL injection, XSS, insecure patterns
- 📋 **Custom rules** — define your team's standards in `.codeprobe.yml`
- 🔗 **Git integration** — review staged changes before committing
- 🆓 **Free** — uses Groq's free tier (no credit card needed)
- 🌍 **Multi-language** — TypeScript, JavaScript, Python, Go, Rust, and more

---

## 📦 Install

```bash
npm install -g codeprobe
```

---

## 🚀 Setup

Get your **free** Groq API key at [console.groq.com](https://console.groq.com)

```bash
export GROQ_API_KEY=your_key_here
```

Or add it to your shell profile (`~/.zshrc` or `~/.bashrc`):

```bash
echo 'export GROQ_API_KEY=your_key_here' >> ~/.zshrc
source ~/.zshrc
```

---

## 💻 Usage

```bash
# Review a file
codeprobe app.ts

# Review with strict mode
codeprobe utils.py --style strict

# Pipe code directly
cat index.js | codeprobe

# Review staged git changes before committing
git diff --staged | codeprobe --language typescript

# Pass API key inline
codeprobe app.ts --key gsk_xxxx
```

---

## ⚙️ Custom Rules (`.codeprobe.yml`)

Place this file in your project root to define team standards:

```yaml
language: typescript
style: strict         # strict | balanced | relaxed
rules:
  - no unused variables
  - always handle promise rejections
  - avoid any type
  - use meaningful variable names
focus:
  - security
  - performance
  - maintainability
```

The config file travels with your repo — your whole team shares the same standards automatically.

---

## 🆚 CodeProbe vs Traditional Linters

| Feature | ESLint / Pylint | CodeProbe |
|---------|----------------|-----------|
| Syntax errors | ✅ | ✅ |
| Style issues | ✅ | ✅ |
| Logic bugs | ❌ | ✅ |
| Security flaws | ❌ | ✅ |
| SQL Injection | ❌ | ✅ |
| Architecture issues | ❌ | ✅ |
| Natural language rules | ❌ | ✅ |
| Multi-language | Separate tools | ✅ |

---

## 🔗 GitHub Actions Integration

Auto-review every PR:

```yaml
# .github/workflows/codeprobe.yml
name: CodeProbe AI Review
on: [pull_request]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm install -g codeprobe
      - run: git diff origin/main...HEAD | codeprobe --language typescript
        env:
          GROQ_API_KEY: ${{ secrets.GROQ_API_KEY }}
```

---

## 📄 License

MIT © [asimbilaladil](https://github.com/asimbilaladil)
