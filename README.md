# 🚀 WDIO Appium 3 — Enterprise Mobile Automation Framework

[![GitHub Actions](https://img.shields.io/badge/CI-GitHub%20Actions-blue?logo=github-actions)](/.github/workflows/hyperexecute.yml)
[![GitLab CI](https://img.shields.io/badge/CI-GitLab-orange?logo=gitlab)](/.gitlab-ci.yml)
[![Appium](https://img.shields.io/badge/Appium-3.x-purple?logo=appium)](https://appium.io)
[![WebdriverIO](https://img.shields.io/badge/WebdriverIO-v9-red?logo=webdriverio)](https://webdriver.io)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue?logo=typescript)](https://www.typescriptlang.org)
[![LambdaTest](https://img.shields.io/badge/Cloud-LambdaTest-green)](https://www.lambdatest.com)

An enterprise-grade, cloud-ready Mobile Test Automation Framework for **iOS and Android**, built on:

- 🤖 **Appium 3.x** — with full W3C capability format and `mobile:` execute scripts
- ⚡ **WebdriverIO v9** — TypeScript-first, async/await API
- ☁️ **LambdaTest HyperExecute** — autosplit distributed test execution
- 📊 **Allure Reports** — rich visual test reporting
- 🔀 **GitHub Actions + GitLab CI** — dual CI/CD pipelines

---

## 📁 Project Structure

```
WDIO_Appium_Framework/
├── config/
│   └── wdio.testmu.conf.ts       # Cloud (LambdaTest TestMu) WDIO configuration
├── src/
│   ├── screens/
│   │   ├── BaseScreen.ts         # Abstract base — composites WaitUtils, Gestures, DeviceState
│   │   └── LoginScreen.ts        # Login screen page object
│   └── utils/
│       ├── WaitUtils.ts          # Dynamic condition-based waits
│       ├── MobileGestures.ts     # W3C-compliant gestures (Appium 3 mobile: execute)
│       └── DeviceState.ts        # App lifecycle, keyboard, clipboard, orientation
├── test/
│   └── specs/
│       └── login.spec.ts         # Login happy-path test suite (7 scenarios)
├── .github/
│   └── workflows/
│       └── hyperexecute.yml      # GitHub Actions CI/CD pipeline
├── .gitlab-ci.yml                # GitLab CI/CD pipeline
├── hyperexecute.yaml             # LambdaTest HyperExecute orchestration
├── tsconfig.json                 # Strict TypeScript (ES2022) configuration
├── .env.example                  # Environment variable template
└── package.json                  # Scripts + dependencies
```

---

## ⚙️ Prerequisites

| Tool        | Version  |
|-------------|----------|
| Node.js     | ≥ 20.x   |
| npm         | ≥ 10.x   |
| Java (JDK)  | ≥ 11 (for Appium/Android) |
| Xcode       | ≥ 15 (for iOS — macOS only) |
| Android SDK | Any recent |

---

## 🛠️ Setup

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd WDIO_Appium_Framework
npm install --legacy-peer-deps
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your LambdaTest credentials and app URL
```

Required variables:

| Variable        | Description                        |
|-----------------|------------------------------------|
| `LT_USERNAME`   | LambdaTest username                |
| `LT_ACCESS_KEY` | LambdaTest access key              |
| `APP_URL`       | `lt://APP_ID` from LT App Upload   |
| `PLATFORM`      | `android` or `ios`                 |

---

## ▶️ Running Tests

### Cloud (LambdaTest TestMu)

```bash
# Android — Google Pixel 10 Pro XL, Android 16
npm run test:android

# iOS — iPhone 11 Pro Max, iOS 17
npm run test:ios

# Run a specific spec file
npm run test:android:spec -- test/specs/login.spec.ts
```

### CI Execution (used by HyperExecute)

```bash
npm run ci:execute
```

---

## ☁️ HyperExecute Execution

1. Download the [HyperExecute CLI](https://www.lambdatest.com/support/docs/hyperexecute-cli-run-tests-on-hyperexecute-grid/)
2. Run:

```bash
./hyperexecute \
  --user "$LT_USERNAME" \
  --key  "$LT_ACCESS_KEY" \
  --config hyperexecute.yaml
```

---

## 📊 Allure Reports

```bash
# Generate HTML report from results
npm run allure:generate

# Open report in browser
npm run allure:open

# Live serve during test run
npm run allure:serve
```

---

## 🏗️ Architecture Decisions

### Appium 3 Compliance

All capabilities use the **`appium:` prefix** (W3C format). Legacy capabilities like `deviceName` at the root level are **not used**.

```typescript
// ✅ Correct — Appium 3 W3C
'appium:automationName': 'UiAutomator2',
'appium:deviceName':     'Google Pixel 10 Pro XL',

// ❌ Wrong — Appium 2 and below
deviceName: 'Google Pixel 10 Pro XL',
```

### Gesture API

This framework **does not use** `TouchAction` or `MultiTouchAction` (removed in Appium 3). All gestures use:

1. **`mobile: *` execute scripts** — driver-native, performant
2. **W3C Pointer Actions API** (`browser.action('pointer', ...)`) — spec-compliant, cross-platform

```typescript
// ✅ Appium 3 gesture
await browser.execute('mobile: swipeGesture', { direction: 'up', percent: 0.75 });

// ✅ W3C Pointer Action
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
  .move({ x: 540, y: 800 }).down().pause(80).up().perform();

// ❌ Do not use (removed in Appium 3)
const action = new TouchAction(driver);
```

### Page Object Pattern

All screens extend `BaseScreen`:

```typescript
export class MyScreen extends BaseScreen {
  constructor() { super('~myScreenAccessibilityId'); }

  async doSomething(): Promise<void> {
    await this.gestures.swipe({ direction: 'up' });
    await this.waitUtils.waitForVisible($('~myElement'));
    await this.device.hideKeyboard();
  }
}
```

---

## 🔐 Security

- **Never commit `.env`** — it is gitignored
- LT credentials in CI are stored as **GitHub Secrets** / **GitLab CI Variables**
- HyperExecute uses a secure **vault** for credential injection

---

## 📦 Key Dependencies

| Package                    | Version  | Purpose                        |
|----------------------------|----------|--------------------------------|
| `webdriverio`              | v9       | Core automation framework      |
| `appium`                   | 3.x      | Mobile automation server       |
| `appium-uiautomator2-driver` | latest | Android driver                 |
| `appium-xcuitest-driver`   | latest   | iOS driver                     |
| `@wdio/mocha-framework`    | v9       | BDD test framework             |
| `@wdio/allure-reporter`    | v9       | Rich HTML test reports         |
| `wdio-lambdatest-service`  | latest   | LambdaTest session management  |
| `typescript`               | 5+       | Type-safe test authoring       |
| `ts-node`                  | 10+      | Runtime TypeScript execution   |
| `dotenv`                   | 17+      | Environment variable loading   |
| `cross-env`                | 7+       | Cross-platform env var syntax  |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/my-feature`)
3. Run `npm run typecheck` before committing
4. Open a Pull Request

---

*Built with ❤️ by the QA Automation Architects team.*
