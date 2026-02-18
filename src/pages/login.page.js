const { BasePage } = require('./base.page');

/**
 * LoginPage - Page object for the login page
 * URL: https://www.saucedemo.com/
 */
class LoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    
    // Selectors
    this.selectors = {
      usernameInput: '[data-test="username"]',
      passwordInput: '[data-test="password"]',
      loginButton: '[data-test="login-button"]',
      errorMessage: '[data-test="error"]',
      errorButton: '.error-button',
      logo: '.login_logo',
      loginCredentials: '#login_credentials',
      acceptedPasswords: '.login_password',
    };
  }

  /**
   * Navigate to login page
   */
  async goto() {
    await this.navigate('/');
    await this.waitForElement(this.selectors.loginButton);
  }

  /**
   * Enter username
   * @param {string} username
   */
  async enterUsername(username) {
    await this.fill(this.selectors.usernameInput, username);
  }

  /**
   * Enter password
   * @param {string} password
   */
  async enterPassword(password) {
    await this.fill(this.selectors.passwordInput, password);
  }

  /**
   * Click login button
   */
  async clickLogin() {
    await this.click(this.selectors.loginButton);
  }

  /**
   * Perform complete login flow
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  /**
   * Login with standard user credentials
   */
  async loginAsStandardUser() {
    await this.login('standard_user', 'secret_sauce');
  }

  /**
   * Login with locked out user credentials
   */
  async loginAsLockedOutUser() {
    await this.login('locked_out_user', 'secret_sauce');
  }

  /**
   * Login with problem user credentials
   */
  async loginAsProblemUser() {
    await this.login('problem_user', 'secret_sauce');
  }

  /**
   * Login with performance glitch user credentials
   */
  async loginAsPerformanceGlitchUser() {
    await this.login('performance_glitch_user', 'secret_sauce');
  }

  /**
   * Get error message text
   * @returns {Promise<string>}
   */
  async getErrorMessage() {
    return await this.getText(this.selectors.errorMessage);
  }

  /**
   * Check if error message is displayed
   * @returns {Promise<boolean>}
   */
  async isErrorDisplayed() {
    return await this.isVisible(this.selectors.errorMessage);
  }

  /**
   * Close error message
   */
  async closeError() {
    if (await this.isErrorDisplayed()) {
      await this.click(this.selectors.errorButton);
    }
  }

  /**
   * Check if login page is displayed
   * @returns {Promise<boolean>}
   */
  async isDisplayed() {
    return await this.isVisible(this.selectors.loginButton);
  }

  /**
   * Get username input value
   * @returns {Promise<string>}
   */
  async getUsernameValue() {
    return await this.getAttribute(this.selectors.usernameInput, 'value');
  }

  /**
   * Get password input value
   * @returns {Promise<string>}
   */
  async getPasswordValue() {
    return await this.getAttribute(this.selectors.passwordInput, 'value');
  }

  /**
   * Check if login button is enabled
   * @returns {Promise<boolean>}
   */
  async isLoginButtonEnabled() {
    return await this.isEnabled(this.selectors.loginButton);
  }

  /**
   * Get available test usernames from the page
   * @returns {Promise<string[]>}
   */
  async getAvailableUsernames() {
    const credentialsText = await this.getText(this.selectors.loginCredentials);
    const usernames = credentialsText
      .split('\n')
      .filter(line => line.includes('_user'))
      .map(line => line.trim());
    return usernames;
  }

  /**
   * Clear login form
   */
  async clearForm() {
    await this.page.locator(this.selectors.usernameInput).clear();
    await this.page.locator(this.selectors.passwordInput).clear();
  }
}

module.exports = { LoginPage };
