/**
 * wdio.testmu.conf.ts
 *
 * LambdaTest TestMu WebdriverIO configuration.
 *
 * Supports dynamic platform selection via PLATFORM environment variable:
 *   PLATFORM=android  →  Samsung Galaxy S26, Android 16, UiAutomator2
 *   PLATFORM=ios      →  Apple iPhone 11 Pro Max, iOS 17, XCUITest
 *
 * All Appium capabilities are in strict Appium 3 W3C format.
 *
 * Usage:
 *   PLATFORM=android npx wdio run ./config/wdio.testmu.conf.ts
 *   PLATFORM=ios     npx wdio run ./config/wdio.testmu.conf.ts
 */

import 'dotenv/config';
import type { Options } from '@wdio/types';

// ─────────────────────────────────────────────────────────────────────────────
//  Credential Validation
// ─────────────────────────────────────────────────────────────────────────────
const LT_USERNAME   = process.env.LT_USERNAME;
const LT_ACCESS_KEY = process.env.LT_ACCESS_KEY;
const APP_URL       = process.env.APP_URL ?? 'lt://YOUR_APP_ID';
const BUILD_NAME    = process.env.BUILD_NAME    ?? 'WDIO-Appium3-CI';
const BUILD_VERSION = process.env.BUILD_VERSION ?? '1.0.0';
const PLATFORM      = (process.env.PLATFORM ?? 'android').toLowerCase();

if (!LT_USERNAME || !LT_ACCESS_KEY) {
  throw new Error(
    '[wdio.testmu.conf] Missing LT_USERNAME or LT_ACCESS_KEY. ' +
    'Copy .env.example to .env and populate your credentials.'
  );
}

if (!['android', 'ios'].includes(PLATFORM)) {
  throw new Error(`[wdio.testmu.conf] PLATFORM must be "android" or "ios". Got: "${PLATFORM}"`);
}

// ─────────────────────────────────────────────────────────────────────────────
//  Dynamic Capability Selection
//  Appium 3 W3C format: all vendor-specific caps prefixed with "appium:"
// ─────────────────────────────────────────────────────────────────────────────
const androidCapabilities: WebdriverIO.Capabilities = {
  // W3C standard cap
  platformName: 'Android',

  // Appium 3 W3C vendor caps (appium: prefix required)
  'appium:automationName':        'UiAutomator2',
  'appium:deviceName':            'Galaxy S26',
  'appium:platformVersion':       '16',
  'appium:app':                   APP_URL,
  'appium:autoGrantPermissions':  true,
  'appium:autoAcceptAlerts':      true,
  'appium:noReset':               false,
  'appium:fullReset':             true,
  'appium:newCommandTimeout':     120,
  'appium:androidInstallTimeout': 120000,

  // LambdaTest-specific W3C extension caps
  'lt:options': {
    w3c:             true,
    platformName:    'Android',
    deviceName:      'Galaxy S26',
    platformVersion: '16',
    app:             APP_URL,
    build:           BUILD_NAME,
    name:            `Android - ${BUILD_NAME} - ${BUILD_VERSION}`,
    isRealMobile:    true,
    visual:          true,
    video:           true,
    devicelog:       true,
    network:         false,
    autoGrantPermissions: true,
  },
};

const iosCapabilities: WebdriverIO.Capabilities = {
  // W3C standard cap
  platformName: 'iOS',

  // Appium 3 W3C vendor caps (appium: prefix required)
  'appium:automationName':    'XCUITest',
  'appium:deviceName':        'iPhone 11 Pro Max',
  'appium:platformVersion':   '17',
  'appium:app':               APP_URL,
  'appium:autoAcceptAlerts':  true,
  'appium:noReset':           false,
  'appium:fullReset':         true,
  'appium:newCommandTimeout': 120,
  'appium:wdaLocalPort':      8100,
  'appium:useNewWDA':         false,

  // LambdaTest-specific W3C extension caps
  'lt:options': {
    w3c:           true,
    platformName:  'iOS',
    deviceName:    'iPhone 11 Pro Max',
    platformVersion: '17',
    app:           APP_URL,
    build:         BUILD_NAME,
    name:          `iOS - ${BUILD_NAME} - ${BUILD_VERSION}`,
    isRealMobile:  true,
    visual:        true,
    video:         true,
    devicelog:     true,
    network:       false,
  },
};

const selectedCapabilities = PLATFORM === 'ios' ? iosCapabilities : androidCapabilities;

// ─────────────────────────────────────────────────────────────────────────────
//  WebdriverIO Configuration
// ─────────────────────────────────────────────────────────────────────────────
export const config: Options.Testrunner & { capabilities: WebdriverIO.Capabilities[] } = {
  // ── Runner ─────────────────────────────────────────────────────────────────
  runner: 'local',

  // ── LambdaTest Remote Hub ──────────────────────────────────────────────────
  protocol: 'https',
  hostname: 'mobile-hub.lambdatest.com',
  port: 443,
  path: '/wd/hub',
  user: LT_USERNAME,
  key:  LT_ACCESS_KEY,

  // ── Capabilities ──────────────────────────────────────────────────────────
  capabilities: [selectedCapabilities] as WebdriverIO.Capabilities[],

  // ── Test Framework ─────────────────────────────────────────────────────────
  framework:   'mocha',
  specs:       ['./test/specs/**/*.spec.ts'],
  exclude:     [],
  mochaOpts: {
    ui:      'bdd',
    timeout: 180_000,
    retries: 1,
  },

  // ── Concurrency ─────────────────────────────────────────────────────────────
  maxInstances: 2,

  // ── Reporters ──────────────────────────────────────────────────────────────
  reporters: [
    'spec',
    ['allure', {
      outputDir:          'allure-results',
      disableWebdriverStepsReporting: false,
      disableWebdriverScreenshotsReporting: false,
      useCucumberStepReporter: false,
    }],
  ],

  // ── Services ───────────────────────────────────────────────────────────────
  services: [
    ['lambdatest', {
      tunnel:       false,
      lambdatestOpts: {
        logFile: 'lambdatest.log',
      },
    }],
  ],


  // ── Hooks ──────────────────────────────────────────────────────────────────
  onPrepare(): void {
    console.log(`\n🚀  WDIO Appium 3 Framework — Platform: ${PLATFORM.toUpperCase()}`);
    console.log(`   Build: ${BUILD_NAME} v${BUILD_VERSION}\n`);
  },

  beforeSession(
    _config: unknown,
    _capabilities: WebdriverIO.Capabilities,
    specs: string[]
  ): void {
    console.log(`   ▶ Starting session for: ${specs.join(', ')}`);
  },

  afterTest(
    test: { title: string; parent: string },
    _context: unknown,
    result: { passed: boolean; error?: Error }
  ): void {
    if (!result.passed) {
      console.error(`   ✗ FAILED: ${test.parent} > ${test.title}`);
      if (result.error) {
        console.error(`     ${result.error.message}`);
      }
    }
  },

  onComplete(): void {
    console.log('\n✅  Test run complete. Check allure-results/ for the report.\n');
  },
};
