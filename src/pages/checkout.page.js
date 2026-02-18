const { BasePage } = require('./base.page');

/**
 * CheckoutPage - Page object for checkout flow (step one, step two, complete)
 */
class CheckoutPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    
    // Selectors - Step One (Your Information)
    this.stepOneSelectors = {
      pageTitle: '.title',
      firstNameInput: '[data-test="firstName"]',
      lastNameInput: '[data-test="lastName"]',
      postalCodeInput: '[data-test="postalCode"]',
      continueButton: '[data-test="continue"]',
      cancelButton: '[data-test="cancel"]',
      errorMessage: '[data-test="error"]',
      errorButton: '.error-button',
    };
    
    // Selectors - Step Two (Overview)
    this.stepTwoSelectors = {
      pageTitle: '.title',
      cartItem: '.cart_item',
      cartItemName: '.inventory_item_name',
      cartItemPrice: '.inventory_item_price',
      cartQuantity: '.cart_quantity',
      paymentInfo: '.summary_value_label:nth-of-type(1)',
      shippingInfo: '.summary_value_label:nth-of-type(2)',
      subtotalLabel: '.summary_subtotal_label',
      taxLabel: '.summary_tax_label',
      totalLabel: '.summary_total_label',
      finishButton: '[data-test="finish"]',
      cancelButton: '[data-test="cancel"]',
    };
    
    // Selectors - Complete
    this.completeSelectors = {
      pageTitle: '.title',
      completeHeader: '.complete-header',
      completeText: '.complete-text',
      ponyExpressImage: '.pony_express',
      backHomeButton: '[data-test="back-to-products"]',
    };
  }

  // ========== Step One Methods ==========

  /**
   * Navigate to checkout step one
   */
  async gotoStepOne() {
    await this.navigate('/checkout-step-one.html');
    await this.waitForElement(this.stepOneSelectors.firstNameInput);
  }

  /**
   * Check if step one is displayed
   * @returns {Promise<boolean>}
   */
  async isStepOneDisplayed() {
    return await this.isVisible(this.stepOneSelectors.firstNameInput);
  }

  /**
   * Fill in first name
   * @param {string} firstName
   */
  async enterFirstName(firstName) {
    await this.fill(this.stepOneSelectors.firstNameInput, firstName);
  }

  /**
   * Fill in last name
   * @param {string} lastName
   */
  async enterLastName(lastName) {
    await this.fill(this.stepOneSelectors.lastNameInput, lastName);
  }

  /**
   * Fill in postal code
   * @param {string} postalCode
   */
  async enterPostalCode(postalCode) {
    await this.fill(this.stepOneSelectors.postalCodeInput, postalCode);
  }

  /**
   * Fill all checkout information
   * @param {Object} info
   * @param {string} info.firstName
   * @param {string} info.lastName
   * @param {string} info.postalCode
   */
  async fillCheckoutInfo({ firstName, lastName, postalCode }) {
    await this.enterFirstName(firstName);
    await this.enterLastName(lastName);
    await this.enterPostalCode(postalCode);
  }

  /**
   * Click continue button on step one
   */
  async clickContinue() {
    await this.click(this.stepOneSelectors.continueButton);
  }

  /**
   * Click cancel button on step one
   */
  async clickCancelStepOne() {
    await this.click(this.stepOneSelectors.cancelButton);
  }

  /**
   * Complete step one and proceed to step two
   * @param {Object} info
   */
  async completeStepOne(info) {
    await this.fillCheckoutInfo(info);
    await this.clickContinue();
  }

  /**
   * Get error message on step one
   * @returns {Promise<string>}
   */
  async getStepOneError() {
    return await this.getText(this.stepOneSelectors.errorMessage);
  }

  /**
   * Check if error is displayed on step one
   * @returns {Promise<boolean>}
   */
  async isStepOneErrorDisplayed() {
    return await this.isVisible(this.stepOneSelectors.errorMessage);
  }

  // ========== Step Two Methods ==========

  /**
   * Navigate to checkout step two
   */
  async gotoStepTwo() {
    await this.navigate('/checkout-step-two.html');
    await this.waitForElement(this.stepTwoSelectors.finishButton);
  }

  /**
   * Check if step two is displayed
   * @returns {Promise<boolean>}
   */
  async isStepTwoDisplayed() {
    return await this.isVisible(this.stepTwoSelectors.finishButton);
  }

  /**
   * Get all item names on checkout overview
   * @returns {Promise<string[]>}
   */
  async getCheckoutItemNames() {
    return await this.getAllTexts(this.stepTwoSelectors.cartItemName);
  }

  /**
   * Get subtotal amount
   * @returns {Promise<number>}
   */
  async getSubtotal() {
    const subtotalText = await this.getText(this.stepTwoSelectors.subtotalLabel);
    const match = subtotalText.match(/\$?([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }

  /**
   * Get tax amount
   * @returns {Promise<number>}
   */
  async getTax() {
    const taxText = await this.getText(this.stepTwoSelectors.taxLabel);
    const match = taxText.match(/\$?([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }

  /**
   * Get total amount
   * @returns {Promise<number>}
   */
  async getTotal() {
    const totalText = await this.getText(this.stepTwoSelectors.totalLabel);
    const match = totalText.match(/\$?([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }

  /**
   * Get payment information
   * @returns {Promise<string>}
   */
  async getPaymentInfo() {
    const labels = this.page.locator('.summary_value_label');
    return await labels.nth(0).textContent();
  }

  /**
   * Get shipping information
   * @returns {Promise<string>}
   */
  async getShippingInfo() {
    const labels = this.page.locator('.summary_value_label');
    return await labels.nth(1).textContent();
  }

  /**
   * Click finish button
   */
  async clickFinish() {
    await this.click(this.stepTwoSelectors.finishButton);
  }

  /**
   * Click cancel button on step two
   */
  async clickCancelStepTwo() {
    await this.click(this.stepTwoSelectors.cancelButton);
  }

  /**
   * Verify totals are correct
   * @returns {Promise<boolean>}
   */
  async verifyTotals() {
    const subtotal = await this.getSubtotal();
    const tax = await this.getTax();
    const total = await this.getTotal();
    
    const expectedTotal = Math.round((subtotal + tax) * 100) / 100;
    return Math.abs(total - expectedTotal) < 0.01;
  }

  // ========== Complete Page Methods ==========

  /**
   * Navigate to checkout complete
   */
  async gotoComplete() {
    await this.navigate('/checkout-complete.html');
    await this.waitForElement(this.completeSelectors.completeHeader);
  }

  /**
   * Check if complete page is displayed
   * @returns {Promise<boolean>}
   */
  async isCompletePageDisplayed() {
    return await this.isVisible(this.completeSelectors.completeHeader);
  }

  /**
   * Get completion header text
   * @returns {Promise<string>}
   */
  async getCompleteHeader() {
    return await this.getText(this.completeSelectors.completeHeader);
  }

  /**
   * Get completion message text
   * @returns {Promise<string>}
   */
  async getCompleteText() {
    return await this.getText(this.completeSelectors.completeText);
  }

  /**
   * Click back home button
   */
  async clickBackHome() {
    await this.click(this.completeSelectors.backHomeButton);
  }

  /**
   * Verify order completion
   * @returns {Promise<boolean>}
   */
  async isOrderComplete() {
    const header = await this.getCompleteHeader();
    return header.toLowerCase().includes('thank you');
  }

  // ========== Full Flow Helper ==========

  /**
   * Complete entire checkout flow
   * @param {Object} customerInfo
   * @param {string} customerInfo.firstName
   * @param {string} customerInfo.lastName
   * @param {string} customerInfo.postalCode
   * @returns {Promise<boolean>} True if checkout completed successfully
   */
  async completeCheckout(customerInfo) {
    // Step One
    await this.fillCheckoutInfo(customerInfo);
    await this.clickContinue();
    
    // Wait for Step Two
    await this.waitForElement(this.stepTwoSelectors.finishButton);
    
    // Step Two
    await this.clickFinish();
    
    // Verify completion
    await this.waitForElement(this.completeSelectors.completeHeader);
    return await this.isOrderComplete();
  }
}

module.exports = { CheckoutPage };
