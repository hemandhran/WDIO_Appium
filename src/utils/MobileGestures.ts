/**
 * MobileGestures.ts
 *
 * W3C-compliant gesture utilities for Appium 3 + WebdriverIO v9.
 *
 * All gestures use EITHER:
 *  1. Appium 3 `mobile: *` execute scripts (recommended for driver-specific gestures)
 *  2. WebdriverIO W3C Pointer Actions API (cross-platform, spec-compliant)
 *
 * ⚠️  Legacy TouchAction / MultiTouchAction APIs are NOT used — they are removed in Appium 3.
 *
 * Usage:
 *   import { MobileGestures } from '@utils/MobileGestures';
 *   await MobileGestures.swipe({ direction: 'up' });
 *   await MobileGestures.tap(element);
 */

import type { ChainablePromiseElement } from 'webdriverio';

export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

export interface SwipeOptions {
  /** Direction to swipe */
  direction: SwipeDirection;
  /** Speed of the swipe gesture (pixels per second). Android only. Default: 1000 */
  speed?: number;
  /** Percentage of the screen to scroll (0–1). iOS only. Default: 0.75 */
  percent?: number;
  /** Element to scroll within. If omitted, scrolls the whole screen. */
  element?: ChainablePromiseElement;
}

export interface ScrollToElementOptions {
  /** The scrollable container element (optional — defaults to whole screen) */
  scrollableContainer?: ChainablePromiseElement;
  /** Direction to scroll while searching. Default: 'up' */
  direction?: SwipeDirection;
  /** Maximum number of scroll attempts before throwing. Default: 10 */
  maxScrolls?: number;
}

export interface DragOptions {
  /** Starting X coordinate (absolute pixels) */
  fromX: number;
  /** Starting Y coordinate (absolute pixels) */
  fromY: number;
  /** Ending X coordinate (absolute pixels) */
  toX: number;
  /** Ending Y coordinate (absolute pixels) */
  toY: number;
  /** Duration of the drag in milliseconds. Default: 800 */
  durationMs?: number;
}

export interface PinchZoomOptions {
  /** Scale factor: <1 pinches in, >1 zooms out. iOS only. Default: 0.5 */
  scale?: number;
  /** Velocity of the pinch. iOS only. Default: 1.0 */
  velocity?: number;
  /** Element to perform gesture on */
  element?: ChainablePromiseElement;
}

export class MobileGestures {
  // ─────────────────────────────────────────────────────────────────────────────
  //  SWIPE
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Perform a swipe gesture.
   *
   * On Android (UiAutomator2): uses `mobile: swipeGesture` execute script.
   * On iOS (XCUITest):         uses `mobile: swipe` execute script.
   *
   * @example
   * await MobileGestures.swipe({ direction: 'up' });
   * await MobileGestures.swipe({ direction: 'down', speed: 800 });
   */
  static async swipe(options: SwipeOptions): Promise<void> {
    const { direction, speed = 1000, percent = 0.75, element } = options;
    const isAndroid = (await driver.capabilities)?.platformName?.toLowerCase() === 'android';

    if (isAndroid) {
      // Appium 3 UiAutomator2 — mobile: swipeGesture
      const { width, height } = await browser.getWindowSize();
      const elementId = element ? (await element.elementId) : undefined;

      await browser.execute('mobile: swipeGesture', {
        left: Math.round(width * 0.1),
        top: Math.round(height * 0.1),
        width: Math.round(width * 0.8),
        height: Math.round(height * 0.8),
        direction,
        percent,
        speed,
        ...(elementId && { elementId }),
      });
    } else {
      // Appium 3 XCUITest — mobile: swipe
      const elementId = element ? (await element.elementId) : undefined;
      await browser.execute('mobile: swipe', {
        direction,
        velocity: speed,
        ...(elementId && { elementId }),
      });
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  SCROLL
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Scroll until a target element is visible using Appium 3 `mobile: scroll`.
   *
   * @example
   * const btn = $('~submitButton');
   * await MobileGestures.scrollToElement(btn);
   */
  static async scrollToElement(
    targetElement: ChainablePromiseElement,
    options: ScrollToElementOptions = {}
  ): Promise<void> {
    const { direction = 'up', maxScrolls = 10 } = options;
    const isAndroid = (await driver.capabilities)?.platformName?.toLowerCase() === 'android';

    for (let attempt = 0; attempt < maxScrolls; attempt++) {
      const isVisible = await targetElement.isDisplayed().catch(() => false);
      if (isVisible) return;

      if (isAndroid) {
        await browser.execute('mobile: scroll', { direction });
      } else {
        await browser.execute('mobile: scroll', {
          direction,
          predicateString: 'value == "dummy_scroll_trigger"',
        });
        // Fall back to swipe if iOS scroll doesn't advance
        await MobileGestures.swipe({ direction });
      }

      await browser.pause(400);
    }

    throw new Error(
      `Could not scroll target element into view after ${maxScrolls} attempts (direction: ${direction})`
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  TAP (W3C Pointer Actions)
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Perform a precise tap on an element using W3C Pointer Actions.
   * More reliable than element.click() for native mobile elements.
   *
   * @example
   * await MobileGestures.tap($('~loginButton'));
   */
  static async tap(element: ChainablePromiseElement): Promise<void> {
    const { x, y, width, height } = await element.getLocation().then(
      async (loc) => {
        const size = await element.getSize();
        return { ...loc, ...size };
      }
    );

    const centerX = Math.round(x + width / 2);
    const centerY = Math.round(y + height / 2);

    await browser.action('pointer', {
      parameters: { pointerType: 'touch' },
    })
      .move({ x: centerX, y: centerY })
      .down()
      .pause(80)
      .up()
      .perform();
  }

  /**
   * Tap at absolute screen coordinates using W3C Pointer Actions.
   *
   * @example
   * await MobileGestures.tapAtCoordinates(540, 960);
   */
  static async tapAtCoordinates(x: number, y: number): Promise<void> {
    await browser.action('pointer', {
      parameters: { pointerType: 'touch' },
    })
      .move({ x, y })
      .down()
      .pause(80)
      .up()
      .perform();
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  LONG PRESS (W3C Pointer Actions)
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Perform a long-press on an element using W3C Pointer Actions.
   *
   * @param element  Target element
   * @param durationMs Hold duration in ms. Default: 1500
   *
   * @example
   * await MobileGestures.longPress($('~itemToDelete'), 2000);
   */
  static async longPress(
    element: ChainablePromiseElement,
    durationMs = 1500
  ): Promise<void> {
    const { x, y, width, height } = await element.getLocation().then(
      async (loc) => {
        const size = await element.getSize();
        return { ...loc, ...size };
      }
    );

    const centerX = Math.round(x + width / 2);
    const centerY = Math.round(y + height / 2);

    await browser.action('pointer', {
      parameters: { pointerType: 'touch' },
    })
      .move({ x: centerX, y: centerY })
      .down()
      .pause(durationMs)
      .up()
      .perform();
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  DRAG & DROP (W3C Pointer Actions)
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Drag from one screen coordinate to another using W3C Pointer Actions.
   *
   * @example
   * await MobileGestures.drag({ fromX: 100, fromY: 300, toX: 100, toY: 800 });
   */
  static async drag(options: DragOptions): Promise<void> {
    const { fromX, fromY, toX, toY, durationMs = 800 } = options;

    await browser.action('pointer', {
      parameters: { pointerType: 'touch' },
    })
      .move({ x: fromX, y: fromY })
      .down()
      .pause(durationMs)
      .move({ x: toX, y: toY, duration: durationMs })
      .up()
      .perform();
  }

  /**
   * Drag one element to another element's location using W3C Pointer Actions.
   *
   * @example
   * await MobileGestures.dragElement($('~sourceEl'), $('~targetEl'));
   */
  static async dragElement(
    source: ChainablePromiseElement,
    target: ChainablePromiseElement,
    durationMs = 800
  ): Promise<void> {
    const srcLoc  = await source.getLocation();
    const srcSize = await source.getSize();
    const tgtLoc  = await target.getLocation();
    const tgtSize = await target.getSize();

    await MobileGestures.drag({
      fromX: Math.round(srcLoc.x + srcSize.width / 2),
      fromY: Math.round(srcLoc.y + srcSize.height / 2),
      toX:   Math.round(tgtLoc.x + tgtSize.width / 2),
      toY:   Math.round(tgtLoc.y + tgtSize.height / 2),
      durationMs,
    });
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  PINCH & ZOOM (Appium 3 mobile: execute — iOS XCUITest)
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Pinch or zoom an element using `mobile: pinch` (iOS XCUITest).
   * For Android, use W3C multi-pointer actions — see dragElement for the pattern.
   *
   * @example
   * await MobileGestures.pinchZoom({ scale: 2.0, velocity: 1.5, element: $('~map') });
   */
  static async pinchZoom(options: PinchZoomOptions = {}): Promise<void> {
    const { scale = 0.5, velocity = 1.0, element } = options;
    const elementId = element ? (await element.elementId) : undefined;

    await browser.execute('mobile: pinch', {
      scale,
      velocity,
      ...(elementId && { elementId }),
    });
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  DOUBLE TAP (Appium 3 mobile: execute + W3C fallback)
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Double-tap an element.
   *
   * On iOS: uses `mobile: doubleTap` execute script.
   * On Android: issues two rapid W3C pointer taps.
   *
   * @example
   * await MobileGestures.doubleTap($('~zoomableImage'));
   */
  static async doubleTap(element: ChainablePromiseElement): Promise<void> {
    const isAndroid = (await driver.capabilities)?.platformName?.toLowerCase() === 'android';

    if (isAndroid) {
      await MobileGestures.tap(element);
      await browser.pause(100);
      await MobileGestures.tap(element);
    } else {
      const elementId = await element.elementId;
      await browser.execute('mobile: doubleTap', { elementId });
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  TWO-FINGER SCROLL (W3C Multi-Pointer Actions)
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Perform a two-finger swipe (e.g., for maps or drawing canvases)
   * using W3C Pointer Actions with two concurrent touch pointers.
   *
   * @example
   * await MobileGestures.twoFingerSwipe('up', 300);
   */
  static async twoFingerSwipe(
    direction: SwipeDirection,
    distancePx = 300
  ): Promise<void> {
    const { width, height } = await browser.getWindowSize();
    const centerX = Math.round(width / 2);
    const centerY = Math.round(height / 2);
    const offset   = Math.round(distancePx / 2);

    const vectors: Record<SwipeDirection, { dx: number; dy: number }> = {
      up:    { dx: 0,       dy: -distancePx },
      down:  { dx: 0,       dy: distancePx  },
      left:  { dx: -distancePx, dy: 0       },
      right: { dx: distancePx,  dy: 0       },
    };
    const { dx, dy } = vectors[direction];

    // Finger 1: slightly left/up of center
    // Finger 2: slightly right/down of center
    const f1StartX = centerX - offset;
    const f1StartY = centerY - offset;
    const f2StartX = centerX + offset;
    const f2StartY = centerY + offset;

    await browser.actions([
      browser.action('pointer', { parameters: { pointerType: 'touch' } })
        .move({ x: f1StartX, y: f1StartY })
        .down()
        .pause(100)
        .move({ x: f1StartX + dx, y: f1StartY + dy, duration: 600 })
        .up(),
      browser.action('pointer', { parameters: { pointerType: 'touch' } })
        .move({ x: f2StartX, y: f2StartY })
        .down()
        .pause(100)
        .move({ x: f2StartX + dx, y: f2StartY + dy, duration: 600 })
        .up(),
    ]);
  }
}
