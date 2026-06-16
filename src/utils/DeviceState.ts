/**
 * DeviceState.ts
 *
 * Appium 3 device state management utilities.
 *
 * Covers:
 *  - App lifecycle (background, foreground, terminate, launch, reset)
 *  - Keyboard control
 *  - Clipboard operations
 *  - Network conditions (Android)
 *  - Screenshot capture
 *  - Device orientation
 *
 * All methods use Appium 3's `mobile: *` execute scripts where applicable.
 *
 * Usage:
 *   import { DeviceState } from '@utils/DeviceState';
 *   await DeviceState.backgroundApp(5);
 */

export type Orientation = 'PORTRAIT' | 'LANDSCAPE';

export class DeviceState {
  // ─────────────────────────────────────────────────────────────────────────────
  //  APP LIFECYCLE
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Send the app under test to the background for a specified number of seconds,
   * then automatically restore it to the foreground.
   *
   * Uses Appium 3 `mobile: backgroundApp` execute script.
   *
   * @param seconds How long to keep the app in the background. Default: 5
   *
   * @example
   * await DeviceState.backgroundApp(3);
   */
  static async backgroundApp(seconds = 5): Promise<void> {
    await browser.execute('mobile: backgroundApp', { seconds });
  }

  /**
   * Terminate (kill) the app under test.
   * Uses `mobile: terminateApp` on Android and `mobile: terminateApp` on iOS.
   *
   * @param bundleIdOrPackage  iOS bundleId or Android package name
   *
   * @example
   * // Android
   * await DeviceState.terminateApp('com.example.myapp');
   * // iOS
   * await DeviceState.terminateApp('com.example.MyApp');
   */
  static async terminateApp(bundleIdOrPackage: string): Promise<void> {
    const isAndroid = (await driver.capabilities)?.platformName?.toLowerCase() === 'android';
    if (isAndroid) {
      await browser.execute('mobile: terminateApp', { appId: bundleIdOrPackage });
    } else {
      await browser.execute('mobile: terminateApp', { bundleId: bundleIdOrPackage });
    }
  }

  /**
   * Launch (or re-launch) the app under test.
   * Uses `mobile: launchApp` execute script (Appium 3).
   *
   * @param bundleIdOrPackage  iOS bundleId or Android package name
   *
   * @example
   * await DeviceState.launchApp('com.example.MyApp');
   */
  static async launchApp(bundleIdOrPackage: string): Promise<void> {
    const isAndroid = (await driver.capabilities)?.platformName?.toLowerCase() === 'android';
    if (isAndroid) {
      await browser.execute('mobile: startActivity', {
        appPackage: bundleIdOrPackage,
        appActivity: '.MainActivity',
      });
    } else {
      await browser.execute('mobile: launchApp', { bundleId: bundleIdOrPackage });
    }
  }

  /**
   * Activate (bring to foreground) a previously backgrounded app.
   *
   * @param bundleIdOrPackage  iOS bundleId or Android package name
   *
   * @example
   * await DeviceState.activateApp('com.example.MyApp');
   */
  static async activateApp(bundleIdOrPackage: string): Promise<void> {
    const isAndroid = (await driver.capabilities)?.platformName?.toLowerCase() === 'android';
    if (isAndroid) {
      await browser.execute('mobile: activateApp', { appId: bundleIdOrPackage });
    } else {
      await browser.execute('mobile: activateApp', { bundleId: bundleIdOrPackage });
    }
  }

  /**
   * Get the current running state of an app.
   *
   * @returns  0=not installed, 1=not running, 2=running in background (suspended),
   *           3=running in background, 4=running in foreground
   *
   * @example
   * const state = await DeviceState.getAppState('com.example.MyApp');
   * expect(state).toBe(4); // foreground
   */
  static async getAppState(bundleIdOrPackage: string): Promise<number> {
    const isAndroid = (await driver.capabilities)?.platformName?.toLowerCase() === 'android';
    const result = await browser.execute('mobile: queryAppState', {
      ...(isAndroid
        ? { appId: bundleIdOrPackage }
        : { bundleId: bundleIdOrPackage }),
    });
    return result as unknown as number;
  }

  /**
   * Reset app data (clear storage + re-launch). Uses driver.reset() shim.
   * Note: driver.reset() is deprecated in Appium 2+; this method uses
   * terminate + launch as the canonical Appium 3 approach.
   *
   * @param bundleIdOrPackage  App identifier
   *
   * @example
   * await DeviceState.resetApp('com.example.myapp');
   */
  static async resetApp(bundleIdOrPackage: string): Promise<void> {
    await DeviceState.terminateApp(bundleIdOrPackage);
    await browser.pause(500);
    await DeviceState.launchApp(bundleIdOrPackage);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  KEYBOARD
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Dismiss (hide) the software keyboard.
   *
   * @example
   * await DeviceState.hideKeyboard();
   */
  static async hideKeyboard(): Promise<void> {
    const isAndroid = (await driver.capabilities)?.platformName?.toLowerCase() === 'android';
    if (isAndroid) {
      await browser.execute('mobile: hideKeyboard');
    } else {
      await browser.execute('mobile: hideKeyboard', { keys: ['done'] });
    }
  }

  /**
   * Check whether the software keyboard is currently displayed.
   *
   * @example
   * const isShown = await DeviceState.isKeyboardShown();
   */
  static async isKeyboardShown(): Promise<boolean> {
    return browser.isKeyboardShown();
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  CLIPBOARD
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Set the device clipboard content.
   *
   * @example
   * await DeviceState.setClipboard('Hello, World!');
   */
  static async setClipboard(text: string): Promise<void> {
    await browser.setClipboard(
      Buffer.from(text).toString('base64'),
      'plaintext'
    );
  }

  /**
   * Get the current device clipboard content.
   *
   * @example
   * const text = await DeviceState.getClipboard();
   */
  static async getClipboard(): Promise<string> {
    const base64 = await browser.getClipboard('plaintext');
    return Buffer.from(base64, 'base64').toString('utf8');
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  SCREEN ORIENTATION
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Set device orientation.
   *
   * @example
   * await DeviceState.setOrientation('LANDSCAPE');
   */
  static async setOrientation(orientation: Orientation): Promise<void> {
    await browser.setOrientation(orientation);
  }

  /**
   * Get the current device orientation.
   *
   * @example
   * const orientation = await DeviceState.getOrientation();
   */
  static async getOrientation(): Promise<string> {
    return browser.getOrientation();
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  SCREENSHOT
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Take a screenshot and return the base64-encoded PNG string.
   * Typically used for allure report attachments.
   *
   * @example
   * const screenshot = await DeviceState.takeScreenshot();
   */
  static async takeScreenshot(): Promise<string> {
    return browser.takeScreenshot();
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  NETWORK (Android UiAutomator2 only)
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Toggle WiFi on or off. Android only.
   *
   * @example
   * await DeviceState.toggleWifi(false); // turn off WiFi
   */
  static async toggleWifi(enable: boolean): Promise<void> {
    await browser.execute('mobile: changeConnectivityState', {
      wifi: enable,
    });
  }

  /**
   * Toggle mobile data on or off. Android only.
   *
   * @example
   * await DeviceState.toggleData(false);
   */
  static async toggleData(enable: boolean): Promise<void> {
    await browser.execute('mobile: changeConnectivityState', {
      data: enable,
    });
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  NOTIFICATIONS (iOS only)
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Open the notification center (Notification Drawer on iOS).
   * iOS XCUITest only — uses `mobile: openNotifications`.
   *
   * @example
   * await DeviceState.openNotifications();
   */
  static async openNotifications(): Promise<void> {
    await browser.execute('mobile: openNotifications');
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  DEEP LINK
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Open a deep-link URL within the app.
   *
   * @param url  The deep-link URL, e.g. "myapp://home"
   *
   * @example
   * await DeviceState.openDeepLink('myapp://dashboard');
   */
  static async openDeepLink(url: string): Promise<void> {
    const isAndroid = (await driver.capabilities)?.platformName?.toLowerCase() === 'android';
    if (isAndroid) {
      await browser.execute('mobile: deepLink', { url, package: '' });
    } else {
      await browser.execute('mobile: deepLink', { url, bundleId: '' });
    }
  }
}
