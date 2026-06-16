/**
 * login.spec.ts
 *
 * Happy-path login flow test suite.
 *
 * Validates:
 *  1. Login screen renders correctly
 *  2. Valid credentials result in successful authentication
 *  3. Invalid credentials show an error message
 *  4. App backgrounding and restoring preserves session state
 *  5. "Forgot Password" navigation works
 *
 * Environment variables:
 *   TEST_USERNAME — valid app username (default: 'testuser@example.com')
 *   TEST_PASSWORD — valid app password (default: 'Test@1234')
 */

import { LoginScreen } from '../../src/screens/LoginScreen.js';
import { WaitUtils }   from '../../src/utils/WaitUtils.js';
import { DeviceState } from '../../src/utils/DeviceState.js';
import { expect }      from '@wdio/globals';

// ─────────────────────────────────────────────────────────────────────────────
//  Test Data
// ─────────────────────────────────────────────────────────────────────────────
const VALID_USERNAME   = process.env.TEST_USERNAME ?? 'testuser@example.com';
const VALID_PASSWORD   = process.env.TEST_PASSWORD ?? 'Test@1234';
const INVALID_USERNAME = 'invalid@notreal.com';
const INVALID_PASSWORD = 'WrongPassword!';

// ─────────────────────────────────────────────────────────────────────────────
//  Suite Setup
// ─────────────────────────────────────────────────────────────────────────────
describe('Login Screen', () => {
  let loginScreen: LoginScreen;

  before(async () => {
    loginScreen = new LoginScreen();
    // Wait for the app to launch and render the login screen
    await loginScreen.waitForScreenToLoad(20_000);
  });

  afterEach(async () => {
    // Capture screenshot after each test for Allure reporting
    const screenshot = await DeviceState.takeScreenshot();
    await browser.takeScreenshot(); // triggers WDIO's built-in screenshot attachment
    void screenshot; // suppress unused-var lint — attach via allure addAttachment if needed
  });

  // ───────────────────────────────────────────────────────────────────────────
  //  Test 1: Screen Renders Correctly
  // ───────────────────────────────────────────────────────────────────────────
  it('should display the login screen with all required elements', async () => {
    const isVisible = await loginScreen.isDisplayed();
    expect(isVisible).toBe(true);

    const isLoginEnabled = await loginScreen.isLoginButtonEnabled();
    expect(isLoginEnabled).toBe(true);
  });

  // ───────────────────────────────────────────────────────────────────────────
  //  Test 2: Successful Login (Happy Path)
  // ───────────────────────────────────────────────────────────────────────────
  it('should successfully log in with valid credentials', async () => {
    // Act — perform login using the composed flow
    await loginScreen.login(VALID_USERNAME, VALID_PASSWORD);

    // Assert — the login screen should unload (navigate away)
    await WaitUtils.waitUntil(
      async () => !(await loginScreen.isDisplayed()),
      {
        timeout: 20_000,
        errorMessage: 'Login screen was still visible after submitting valid credentials',
      }
    );

    // Optionally check for a known post-login element (e.g., home screen)
    // await homeScreen.waitForScreenToLoad();
  });

  // ───────────────────────────────────────────────────────────────────────────
  //  Test 3: Failed Login — Invalid Credentials
  // ───────────────────────────────────────────────────────────────────────────
  it('should display an error message for invalid credentials', async () => {
    // Ensure we are on the login screen
    await loginScreen.waitForScreenToLoad(10_000);

    // Act
    await loginScreen.login(INVALID_USERNAME, INVALID_PASSWORD);

    // Assert — error banner should appear
    const isErrorVisible = await loginScreen.isErrorBannerVisible();
    expect(isErrorVisible).toBe(true);

    const errorText = await loginScreen.getErrorBannerText();
    expect(errorText.length).toBeGreaterThan(0);

    // Optionally validate the exact message
    // expect(errorText).toContain('Invalid username or password');
  });

  // ───────────────────────────────────────────────────────────────────────────
  //  Test 4: App Backgrounding Preserves State
  // ───────────────────────────────────────────────────────────────────────────
  it('should retain typed credentials after app is sent to background', async () => {
    await loginScreen.waitForScreenToLoad(10_000);

    // Type username
    await loginScreen.enterUsername(VALID_USERNAME);

    // Background the app for 5 seconds using Appium 3 mobile: execute
    await DeviceState.backgroundApp(5);

    // App returns to foreground automatically after `seconds`
    await WaitUtils.waitUntil(
      () => loginScreen.isDisplayed(),
      { timeout: 15_000, errorMessage: 'Login screen not visible after app returned from background' }
    );

    // Verify username field still has the value
    const currentValue = await loginScreen.getUsernameFieldValue();
    expect(currentValue).toBe(VALID_USERNAME);
  });

  // ───────────────────────────────────────────────────────────────────────────
  //  Test 5: Forgot Password Navigation
  // ───────────────────────────────────────────────────────────────────────────
  it('should navigate to Forgot Password screen when link is tapped', async () => {
    await loginScreen.waitForScreenToLoad(10_000);

    // Act — tap the link
    await loginScreen.tapForgotPassword();

    // Assert — login screen should unload
    await loginScreen.waitForScreenToUnload(10_000);

    // Navigate back for subsequent tests
    await browser.back();
    await loginScreen.waitForScreenToLoad(10_000);
  });

  // ───────────────────────────────────────────────────────────────────────────
  //  Test 6: Remember Me Toggle
  // ───────────────────────────────────────────────────────────────────────────
  it('should toggle the Remember Me option without errors', async () => {
    await loginScreen.waitForScreenToLoad(10_000);

    // Tap toggle — should not throw
    await expect(loginScreen.toggleRememberMe()).resolves.not.toThrow();
    // Toggle back
    await loginScreen.toggleRememberMe();
  });

  // ───────────────────────────────────────────────────────────────────────────
  //  Test 7: Login Button Disabled When Fields Are Empty
  // ───────────────────────────────────────────────────────────────────────────
  it('should not allow login with empty username', async () => {
    await loginScreen.waitForScreenToLoad(10_000);

    // Clear username and submit — app should prevent login or show validation
    await loginScreen.enterUsername('');
    await loginScreen.enterPassword(VALID_PASSWORD);
    await loginScreen.tapLoginButton();

    // Wait briefly and assert still on login screen
    await WaitUtils.pause(2_000);
    const isStillOnLogin = await loginScreen.isDisplayed();
    expect(isStillOnLogin).toBe(true);
  });
});
