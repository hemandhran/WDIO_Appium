/**
 * LoginScreen.ts
 *
 * Centralized object repository for the Login Screen.
 * Contains both shared cross-platform locators (Accessibility IDs)
 * and OS-specific locators (XPath/UIAutomator/XCUITest).
 */

export const LoginLocators = {
  // ─────────────────────────────────────────────────────────────────────────────
  // 1. Shared / Cross-Platform Locators
  // Appium automatically maps '~' to 'content-desc' (Android) and 'accessibilityIdentifier' (iOS)
  // ─────────────────────────────────────────────────────────────────────────────
  root:               '~loginScreen',
  logo:               '~appLogo',             
  forgotPasswordLink: '~forgotPasswordLink',
  signUpLink:         '~signUpLink',
  errorBanner:        '~loginErrorBanner',
  googleLoginButton:  '~googleLoginButton',
  rememberMeToggle:   '~rememberMeToggle',

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. OS-Specific Locators
  // Using getters allows 'driver.isAndroid' to be evaluated at runtime.
  // ─────────────────────────────────────────────────────────────────────────────
  get usernameField(): string {
    return driver.isAndroid
      ? '//android.widget.EditText[@content-desc="usernameInput"]'
      : '//XCUIElementTypeTextField[@name="usernameInput"]';
  },

  get passwordField(): string {
    return driver.isAndroid
      ? '//android.widget.EditText[@content-desc="passwordInput"]'
      : '//XCUIElementTypeSecureTextField[@name="passwordInput"]';
  },

  get loginButton(): string {
    return driver.isAndroid
      ? '//*[@content-desc="loginButton"]'
      : '//XCUIElementTypeButton[@name="loginButton"]';
  }
};
