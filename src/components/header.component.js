/**
 * HeaderComponent - Reusable header component present across pages
 */
class HeaderComponent {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    
    // Selectors
    this.selectors = {
      header: '.header_container',
      appLogo: '.app_logo',
      menuButton: '#react-burger-menu-btn',
      shoppingCartLink: '.shopping_cart_link',
      shoppingCartBadge: '.shopping_cart_badge',
      secondaryHeader: '.header_secondary_container',
      pageTitle: '.title',
    };
  }

  /**
   * Check if header is visible
   * @returns {Promise<boolean>}
   */
  async isVisible() {
    return await this.page.locator(this.selectors.header).isVisible();
  }

  /**
   * Get app logo text
   * @returns {Promise<string>}
   */
  async getLogoText() {
    return await this.page.locator(this.selectors.appLogo).textContent();
  }

  /**
   * Click on menu button to open sidebar
   */
  async openMenu() {
    await this.page.locator(this.selectors.menuButton).click();
  }

  /**
   * Click on shopping cart
   */
  async clickCart() {
    await this.page.locator(this.selectors.shoppingCartLink).click();
  }

  /**
   * Get cart badge count
   * @returns {Promise<number>}
   */
  async getCartBadgeCount() {
    const badge = this.page.locator(this.selectors.shoppingCartBadge);
    const isVisible = await badge.isVisible();
    
    if (!isVisible) return 0;
    
    const text = await badge.textContent();
    return parseInt(text, 10) || 0;
  }

  /**
   * Check if cart badge is visible
   * @returns {Promise<boolean>}
   */
  async isCartBadgeVisible() {
    return await this.page.locator(this.selectors.shoppingCartBadge).isVisible();
  }

  /**
   * Get current page title from header
   * @returns {Promise<string>}
   */
  async getPageTitle() {
    return await this.page.locator(this.selectors.pageTitle).textContent();
  }

  /**
   * Verify header elements are present
   * @returns {Promise<boolean>}
   */
  async verifyHeaderElements() {
    const logoVisible = await this.page.locator(this.selectors.appLogo).isVisible();
    const menuVisible = await this.page.locator(this.selectors.menuButton).isVisible();
    const cartVisible = await this.page.locator(this.selectors.shoppingCartLink).isVisible();
    
    return logoVisible && menuVisible && cartVisible;
  }
}

module.exports = { HeaderComponent };
