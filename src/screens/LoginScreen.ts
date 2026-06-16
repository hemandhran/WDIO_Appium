/**
 * LoginScreen.ts
 *
 * Page Object for the Login Screen.
 *
 * Extends BaseScreen — inheriting WaitUtils, MobileGestures, and DeviceState.
 *
 * Cross-platform selectors using Accessibility ID (~accessibilityId) are
 * preferred. XPath fallbacks are provided as comments for discovery purposes.
 *
 * Usage:
 *   const loginScreen = new LoginScreen();
 *   await loginScreen.waitForScreenToLoad();
 *   await loginScreen.login('user@example.com', 'SecurePass123!');
 */

import { BaseScreen } from './BaseScreen.js';
import { LoginLocators } from '../objectrepo/LoginScreen.js';

export class LoginScreen extends BaseScreen {
  // ─────────────────────────────────────────────────────────────────────────────
  //  Root Selector — uniquely identifies this screen is visible
  //  ~accessibilityId works cross-platform (Android content-desc / iOS accessibilityIdentifier)
  // ─────────────────────────────────────────────────────────────────────────────
  constructor() {
    super(LoginLocators.root);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  Element Getters
  // ─────────────────────────────────────────────────────────────────────────────
  private get logo()               { return $(LoginLocators.logo); }
  private get usernameField()      { return $(LoginLocators.usernameField); }
  private get passwordField()      { return $(LoginLocators.passwordField); }
  private get loginButton()        { return $(LoginLocators.loginButton); }
  private get forgotPasswordLink() { return $(LoginLocators.forgotPasswordLink); }
  private get signUpLink()         { return $(LoginLocators.signUpLink); }
  private get errorBanner()        { return $(LoginLocators.errorBanner); }
  private get googleLoginButton()  { return $(LoginLocators.googleLoginButton); }
  private get rememberMeToggle()   { return $(LoginLocators.rememberMeToggle); }

  // ─────────────────────────────────────────────────────────────────────────────
  //  Screen Load Validation
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Wait for all key login screen elements to be visible.
   * Overrides BaseScreen.waitForScreenToLoad() for a richer assertion.
   */
  override async waitForScreenToLoad(timeout = 15_000): Promise<void> {
    await this.waitUtils.waitForVisible($(this.rootSelector), {
      timeout,
      errorMessage: `Login Screen did not appear within ${timeout}ms`,
    });
    // Also confirm the form elements are ready
    await this.waitUtils.waitForVisible(this.usernameField, { timeout: 5_000 });
    await this.waitUtils.waitForVisible(this.passwordField, { timeout: 5_000 });
    await this.waitUtils.waitForVisible(this.loginButton,   { timeout: 5_000 });
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  Actions
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Type the username / email into the username field.
   *
   * @param username  Email address or username string
   */
  async enterUsername(username: string): Promise<void> {
    await this.clearAndType(this.usernameField, username);
  }

  /**
   * Type the password into the password field.
   * Hides keyboard after entry to avoid overlay issues.
   *
   * @param password  Password string
   */
  async enterPassword(password: string): Promise<void> {
    await this.clearAndType(this.passwordField, password);
    await this.device.hideKeyboard().catch(() => void 0); // swallow if no keyboard shown
  }

  /**
   * Tap the Login button.
   * Waits for the button to be clickable before tapping.
   */
  async tapLoginButton(): Promise<void> {
    await this.tapElement(this.loginButton);
  }

  /**
   * Tap the "Forgot Password?" link.
   */
  async tapForgotPassword(): Promise<void> {
    await this.tapElement(this.forgotPasswordLink);
  }

  /**
   * Tap the "Sign Up" link to navigate to the registration screen.
   */
  async tapSignUp(): Promise<void> {
    await this.tapElement(this.signUpLink);
  }

  /**
   * Toggle "Remember Me" checkbox.
   */
  async toggleRememberMe(): Promise<void> {
    await this.tapElement(this.rememberMeToggle);
  }

  /**
   * Tap the Google SSO login button.
   */
  async tapGoogleLogin(): Promise<void> {
    await this.tapElement(this.googleLoginButton);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  Composed Flows
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Execute the full happy-path login flow.
   *
   * @param username  Email or username
   * @param password  Account password
   *
   * @example
   * await loginScreen.login('user@example.com', 'MyP@ssword!');
   */
  async login(username: string, password: string): Promise<void> {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.tapLoginButton();
  }

  // ─────────────────────────────────────────────────────────────────────────────
  //  Assertions / State Queries
  // ─────────────────────────────────────────────────────────────────────────────

  /**
   * Check whether the error banner is visible.
   */
  async isErrorBannerVisible(): Promise<boolean> {
    return this.errorBanner.isDisplayed().catch(() => false);
  }

  /**
   * Get the text content of the error banner.
   */
  async getErrorBannerText(): Promise<string> {
    await this.waitUtils.waitForVisible(this.errorBanner, {
      timeout: 5_000,
      errorMessage: 'Error banner was not displayed',
    });
    return this.getText(this.errorBanner);
  }

  /**
   * Get the current value of the username input field.
   */
  async getUsernameFieldValue(): Promise<string> {
    return this.usernameField.getValue() as Promise<string>;
  }

  /**
   * Check if the login button is enabled.
   */
  async isLoginButtonEnabled(): Promise<boolean> {
    return this.loginButton.isEnabled();
  }
}
