/**
 * BaseScreen.ts
 *
 * Abstract base class for all Page Object (Screen) classes.
 *
 * Every Screen inherits:
 *  - WaitUtils  — dynamic, condition-based waits
 *  - MobileGestures — W3C-compliant touch gestures
 *  - DeviceState    — Appium 3 device & app lifecycle control
 *
 * Pattern:
 *   - Concrete screens extend BaseScreen and declare their element selectors.
 *   - The constructor validates that the screen is loaded via `waitForScreenToLoad()`.
 *
 * Usage:
 *   export class LoginScreen extends BaseScreen {
 *     constructor() { super('~loginScreen'); }
 *     protected async waitForScreenToLoad() { ... }
 *   }
 */

import { WaitUtils } from '../utils/WaitUtils.js';
import { MobileGestures } from '../utils/MobileGestures.js';
import { DeviceState } from '../utils/DeviceState.js';

export abstract class BaseScreen {
  /** Selector for the root/container element that identifies this screen */
  protected readonly rootSelector: string;

  /** Re-exported WaitUtils so subclasses can call this.waitUtils.waitForVisible(...) */
  protected readonly waitUtils = WaitUtils;

  /** Re-exported MobileGestures so subclasses can call this.gestures.swipe(...) */
  protected readonly gestures = MobileGestures;

  /** Re-exported DeviceState so subclasses can call this.device.backgroundApp(...) */
  protected readonly device = DeviceState;

  /**
   * @param rootSelector  A selector string that uniquely identifies this screen.
   *                      Accessibility IDs are preferred for cross-platform support.
   *                      Example: '~loginScreen' or '//XCUIElementTypeWindow[1]'
   */
  constructor(rootSelector: string) {
    this.rootSelector = rootSelector;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  SCREEN LOAD VALIDATION
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Assert that this screen is currently displayed.
   * Override in subclasses for custom, multi-element validation logic.
   *
   * @param timeout Maximum time in ms to wait. Default: 10_000
   */
  async waitForScreenToLoad(timeout = 10_000): Promise<void> {
    await WaitUtils.waitForVisible($(this.rootSelector), {
      timeout,
      errorMessage: `Screen "${this.constructor.name}" (selector: ${this.rootSelector}) was not visible within ${timeout}ms`,
    });
  }

  /**
   * Assert that this screen is NO LONGER visible (navigated away).
   *
   * @param timeout Maximum time in ms to wait. Default: 10_000
   */
  async waitForScreenToUnload(timeout = 10_000): Promise<void> {
    await WaitUtils.waitForVisible($(this.rootSelector), {
      timeout,
      reverse: true,
      errorMessage: `Screen "${this.constructor.name}" was still visible after ${timeout}ms`,
    });
  }

  /**
   * Returns true if the root element of this screen is currently displayed.
   */
  async isDisplayed(): Promise<boolean> {
    try {
      return await $(this.rootSelector).isDisplayed();
    } catch {
      return false;
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  ELEMENT HELPERS
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Find an element scoped within this screen's root container.
   * Useful for avoiding cross-screen selector collisions.
   *
   * @param selector  Any WebdriverIO-compatible selector string
   */
  protected findElement(selector: string) {
    return $(this.rootSelector).$(selector);
  }

  /**
   * Find all matching elements scoped within this screen's root container.
   *
   * @param selector  Any WebdriverIO-compatible selector string
   */
  protected findElements(selector: string) {
    return $(this.rootSelector).$$(selector);
  }

  /**
   * Tap an element after waiting for it to be clickable.
   *
   * @param element  ChainablePromiseElement to interact with
   * @param timeout  Optional wait timeout in ms
   */
  protected async tapElement(
    element: ReturnType<typeof $>,
    timeout?: number
  ): Promise<void> {
    await WaitUtils.waitForClickable(element, { timeout });
    await MobileGestures.tap(element);
  }

  /**
   * Clear a text field and type new text into it.
   *
   * @param element  Input element
   * @param text     Text to type
   */
  protected async clearAndType(
    element: ReturnType<typeof $>,
    text: string
  ): Promise<void> {
    await WaitUtils.waitForClickable(element);
    await element.clearValue();
    await element.setValue(text);
  }

  /**
   * Get the trimmed text content of an element.
   *
   * @param element  Target element
   */
  protected async getText(element: ReturnType<typeof $>): Promise<string> {
    await WaitUtils.waitForVisible(element);
    return (await element.getText()).trim();
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  SCROLL HELPERS
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Scroll up on this screen.
   */
  async scrollUp(): Promise<void> {
    await MobileGestures.swipe({ direction: 'down' });
  }

  /**
   * Scroll down on this screen.
   */
  async scrollDown(): Promise<void> {
    await MobileGestures.swipe({ direction: 'up' });
  }

  /**
   * Scroll until the target element becomes visible.
   *
   * @param targetElement  Element to scroll into view
   * @param direction      Scroll direction. Default: 'up'
   */
  async scrollToElement(
    targetElement: ReturnType<typeof $>,
    direction: 'up' | 'down' = 'up'
  ): Promise<void> {
    await MobileGestures.scrollToElement(targetElement, { direction });
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  SCREENSHOT HELPER
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Take a screenshot of the current screen state.
   * The base64 result can be attached to Allure reports.
   */
  async captureScreenshot(): Promise<string> {
    return DeviceState.takeScreenshot();
  }
}
