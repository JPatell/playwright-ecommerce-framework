/**
 * BasePage - Abstract base class for all page objects
 * Contains common methods and utilities shared across pages
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page - Playwright page instance
   */
  constructor(page) {
    this.page = page;
    this.timeout = 10000;
  }

  /**
   * Navigate to a specific URL path
   * @param {string} path - URL path to navigate to
   */
  async navigate(path = '') {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Wait for page to be fully loaded
   */
  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get the current page URL
   * @returns {string} Current URL
   */
  getCurrentUrl() {
    return this.page.url();
  }

  /**
   * Get the page title
   * @returns {Promise<string>} Page title
   */
  async getTitle() {
    return await this.page.title();
  }

  /**
   * Click an element with retry logic
   * @param {string} selector - Element selector
   * @param {Object} options - Click options
   */
  async click(selector, options = {}) {
    const element = this.page.locator(selector);
    await element.waitFor({ state: 'visible', timeout: this.timeout });
    await element.click(options);
  }

  /**
   * Fill a text input field
   * @param {string} selector - Input selector
   * @param {string} text - Text to fill
   */
  async fill(selector, text) {
    const element = this.page.locator(selector);
    await element.waitFor({ state: 'visible', timeout: this.timeout });
    await element.clear();
    await element.fill(text);
  }

  /**
   * Get text content of an element
   * @param {string} selector - Element selector
   * @returns {Promise<string>} Element text content
   */
  async getText(selector) {
    const element = this.page.locator(selector);
    await element.waitFor({ state: 'visible', timeout: this.timeout });
    return await element.textContent();
  }

  /**
   * Get all text contents for multiple elements
   * @param {string} selector - Elements selector
   * @returns {Promise<string[]>} Array of text contents
   */
  async getAllTexts(selector) {
    const elements = this.page.locator(selector);
    return await elements.allTextContents();
  }

  /**
   * Check if element is visible
   * @param {string} selector - Element selector
   * @returns {Promise<boolean>} True if visible
   */
  async isVisible(selector) {
    const element = this.page.locator(selector);
    return await element.isVisible();
  }

  /**
   * Check if element is enabled
   * @param {string} selector - Element selector
   * @returns {Promise<boolean>} True if enabled
   */
  async isEnabled(selector) {
    const element = this.page.locator(selector);
    return await element.isEnabled();
  }

  /**
   * Wait for element to be visible
   * @param {string} selector - Element selector
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForElement(selector, timeout = this.timeout) {
    await this.page.locator(selector).waitFor({ 
      state: 'visible', 
      timeout 
    });
  }

  /**
   * Wait for element to be hidden
   * @param {string} selector - Element selector
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForElementHidden(selector, timeout = this.timeout) {
    await this.page.locator(selector).waitFor({ 
      state: 'hidden', 
      timeout 
    });
  }

  /**
   * Select option from dropdown
   * @param {string} selector - Select element selector
   * @param {string} value - Value to select
   */
  async selectOption(selector, value) {
    await this.page.locator(selector).selectOption(value);
  }

  /**
   * Get attribute value of an element
   * @param {string} selector - Element selector
   * @param {string} attribute - Attribute name
   * @returns {Promise<string|null>} Attribute value
   */
  async getAttribute(selector, attribute) {
    const element = this.page.locator(selector);
    return await element.getAttribute(attribute);
  }

  /**
   * Get count of elements matching selector
   * @param {string} selector - Element selector
   * @returns {Promise<number>} Element count
   */
  async getElementCount(selector) {
    return await this.page.locator(selector).count();
  }

  /**
   * Take a screenshot
   * @param {string} name - Screenshot name
   */
  async takeScreenshot(name) {
    await this.page.screenshot({ 
      path: `test-results/screenshots/${name}.png`,
      fullPage: true 
    });
  }

  /**
   * Scroll element into view
   * @param {string} selector - Element selector
   */
  async scrollIntoView(selector) {
    await this.page.locator(selector).scrollIntoViewIfNeeded();
  }

  /**
   * Hover over an element
   * @param {string} selector - Element selector
   */
  async hover(selector) {
    await this.page.locator(selector).hover();
  }

  /**
   * Press a keyboard key
   * @param {string} key - Key to press
   */
  async pressKey(key) {
    await this.page.keyboard.press(key);
  }

  /**
   * Wait for a specific amount of time (use sparingly)
   * @param {number} ms - Milliseconds to wait
   */
  async wait(ms) {
    await this.page.waitForTimeout(ms);
  }

  /**
   * Accept browser dialog
   */
  async acceptDialog() {
    this.page.on('dialog', dialog => dialog.accept());
  }

  /**
   * Dismiss browser dialog
   */
  async dismissDialog() {
    this.page.on('dialog', dialog => dialog.dismiss());
  }
}

module.exports = { BasePage };
