/**
 * WaitUtils.ts
 *
 * Enterprise-grade dynamic wait utilities for Appium 3 + WebdriverIO v9.
 * All waits are condition-based (no hard sleep) and provide rich error context.
 *
 * Usage:
 *   import { WaitUtils } from '@utils/WaitUtils';
 *   await WaitUtils.waitForElement($('~myElement'));
 */

import type { ChainablePromiseElement } from 'webdriverio';

export interface WaitOptions {
  /** Maximum time to wait in milliseconds. Default: 10_000 */
  timeout?: number;
  /** Polling interval in milliseconds. Default: 500 */
  interval?: number;
  /** Custom error message to throw on timeout */
  errorMessage?: string;
  /** Reverse the condition — wait until element is NOT present/visible */
  reverse?: boolean;
}

const DEFAULT_TIMEOUT = 10_000;
const DEFAULT_INTERVAL = 500;

export class WaitUtils {
  /**
   * Wait for an element to exist in the DOM / app hierarchy.
   */
  static async waitForElement(
    element: ChainablePromiseElement,
    options: WaitOptions = {}
  ): Promise<void> {
    const {
      timeout = DEFAULT_TIMEOUT,
      interval = DEFAULT_INTERVAL,
      errorMessage,
      reverse = false,
    } = options;

    await element.waitForExist({
      timeout,
      interval,
      reverse,
      timeoutMsg:
        errorMessage ??
        `Element did not ${reverse ? 'disappear' : 'appear'} within ${timeout}ms`,
    });
  }

  /**
   * Wait for an element to be visible (rendered on screen, non-zero size, not hidden).
   */
  static async waitForVisible(
    element: ChainablePromiseElement,
    options: WaitOptions = {}
  ): Promise<void> {
    const {
      timeout = DEFAULT_TIMEOUT,
      interval = DEFAULT_INTERVAL,
      errorMessage,
      reverse = false,
    } = options;

    await element.waitForDisplayed({
      timeout,
      interval,
      reverse,
      timeoutMsg:
        errorMessage ??
        `Element did not become ${reverse ? 'hidden' : 'visible'} within ${timeout}ms`,
    });
  }

  /**
   * Wait for an element to be clickable / enabled.
   */
  static async waitForClickable(
    element: ChainablePromiseElement,
    options: WaitOptions = {}
  ): Promise<void> {
    const {
      timeout = DEFAULT_TIMEOUT,
      interval = DEFAULT_INTERVAL,
      errorMessage,
    } = options;

    await element.waitForEnabled({
      timeout,
      interval,
      timeoutMsg:
        errorMessage ?? `Element was not clickable within ${timeout}ms`,
    });
  }

  /**
   * Wait for an element's text to match a given string or RegExp.
   */
  static async waitForText(
    element: ChainablePromiseElement,
    expectedText: string | RegExp,
    options: WaitOptions = {}
  ): Promise<void> {
    const {
      timeout = DEFAULT_TIMEOUT,
      interval = DEFAULT_INTERVAL,
      errorMessage,
    } = options;

    const condition = typeof expectedText === 'string'
      ? (text: string) => text.includes(expectedText)
      : (text: string) => (expectedText as RegExp).test(text);

    await browser.waitUntil(
      async () => {
        try {
          const text = await element.getText();
          return condition(text);
        } catch {
          return false;
        }
      },
      {
        timeout,
        interval,
        timeoutMsg:
          errorMessage ??
          `Element text did not match "${String(expectedText)}" within ${timeout}ms`,
      }
    );
  }

  /**
   * Wait for an element's attribute value to match.
   */
  static async waitForAttribute(
    element: ChainablePromiseElement,
    attribute: string,
    expectedValue: string | RegExp,
    options: WaitOptions = {}
  ): Promise<void> {
    const {
      timeout = DEFAULT_TIMEOUT,
      interval = DEFAULT_INTERVAL,
      errorMessage,
    } = options;

    const condition = typeof expectedValue === 'string'
      ? (val: string | null) => val === expectedValue
      : (val: string | null) => val != null && (expectedValue as RegExp).test(val);

    await browser.waitUntil(
      async () => {
        try {
          const val = await element.getAttribute(attribute);
          return condition(val);
        } catch {
          return false;
        }
      },
      {
        timeout,
        interval,
        timeoutMsg:
          errorMessage ??
          `Attribute "${attribute}" did not match "${String(expectedValue)}" within ${timeout}ms`,
      }
    );
  }

  /**
   * Generic condition waiter — pass any async boolean-returning function.
   *
   * @example
   * await WaitUtils.waitUntil(
   *   async () => (await $$('~listItem')).length >= 3,
   *   { timeout: 15_000, errorMessage: 'List did not load 3 items' }
   * );
   */
  static async waitUntil(
    condition: () => Promise<boolean>,
    options: WaitOptions = {}
  ): Promise<void> {
    const {
      timeout = DEFAULT_TIMEOUT,
      interval = DEFAULT_INTERVAL,
      errorMessage,
    } = options;

    await browser.waitUntil(condition, {
      timeout,
      interval,
      timeoutMsg: errorMessage ?? `Condition was not met within ${timeout}ms`,
    });
  }

  /**
   * Pause execution for a fixed number of milliseconds.
   * Use sparingly — prefer condition-based waits where possible.
   */
  static async pause(ms: number): Promise<void> {
    await browser.pause(ms);
  }

  /**
   * Wait for all pending network / animation activity to settle.
   * Implemented as a short configurable pause — extend with native idle hooks as needed.
   */
  static async waitForIdle(ms = 1_000): Promise<void> {
    await browser.pause(ms);
  }
}
