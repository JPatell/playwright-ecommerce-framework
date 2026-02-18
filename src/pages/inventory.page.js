const { BasePage } = require('./base.page');

/**
 * InventoryPage - Page object for the inventory/products page
 * URL: https://www.saucedemo.com/inventory.html
 */
class InventoryPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    
    // Selectors
    this.selectors = {
      // Page elements
      pageTitle: '.title',
      productList: '.inventory_list',
      
      // Product items
      productItem: '.inventory_item',
      productName: '.inventory_item_name',
      productDescription: '.inventory_item_desc',
      productPrice: '.inventory_item_price',
      productImage: '.inventory_item_img',
      
      // Add to cart buttons
      addToCartButton: '[data-test^="add-to-cart"]',
      removeButton: '[data-test^="remove"]',
      
      // Sorting
      sortDropdown: '[data-test="product-sort-container"]',
      
      // Shopping cart
      shoppingCartBadge: '.shopping_cart_badge',
      shoppingCartLink: '.shopping_cart_link',
      
      // Sidebar menu
      menuButton: '#react-burger-menu-btn',
      closeMenuButton: '#react-burger-cross-btn',
      menuItems: '.bm-item-list a',
      logoutLink: '#logout_sidebar_link',
      resetAppLink: '#reset_sidebar_link',
      allItemsLink: '#inventory_sidebar_link',
      aboutLink: '#about_sidebar_link',
    };
  }

  /**
   * Navigate to inventory page
   */
  async goto() {
    await this.navigate('/inventory.html');
    await this.waitForElement(this.selectors.productList);
  }

  /**
   * Check if inventory page is displayed
   * @returns {Promise<boolean>}
   */
  async isDisplayed() {
    return await this.isVisible(this.selectors.productList);
  }

  /**
   * Get page title
   * @returns {Promise<string>}
   */
  async getPageTitle() {
    return await this.getText(this.selectors.pageTitle);
  }

  /**
   * Get all product names
   * @returns {Promise<string[]>}
   */
  async getAllProductNames() {
    return await this.getAllTexts(this.selectors.productName);
  }

  /**
   * Get all product prices
   * @returns {Promise<string[]>}
   */
  async getAllProductPrices() {
    return await this.getAllTexts(this.selectors.productPrice);
  }

  /**
   * Get all product prices as numbers
   * @returns {Promise<number[]>}
   */
  async getAllProductPricesAsNumbers() {
    const prices = await this.getAllProductPrices();
    return prices.map(price => parseFloat(price.replace('$', '')));
  }

  /**
   * Get number of products displayed
   * @returns {Promise<number>}
   */
  async getProductCount() {
    return await this.getElementCount(this.selectors.productItem);
  }

  /**
   * Add product to cart by name
   * @param {string} productName
   */
  async addProductToCart(productName) {
    const productId = this.convertNameToId(productName);
    const selector = `[data-test="add-to-cart-${productId}"]`;
    await this.click(selector);
  }

  /**
   * Remove product from cart by name
   * @param {string} productName
   */
  async removeProductFromCart(productName) {
    const productId = this.convertNameToId(productName);
    const selector = `[data-test="remove-${productId}"]`;
    await this.click(selector);
  }

  /**
   * Convert product name to ID format
   * @param {string} name
   * @returns {string}
   */
  convertNameToId(name) {
    return name.toLowerCase().replace(/\s+/g, '-');
  }

  /**
   * Get cart item count
   * @returns {Promise<number>}
   */
  async getCartItemCount() {
    const isVisible = await this.isVisible(this.selectors.shoppingCartBadge);
    if (!isVisible) return 0;
    const count = await this.getText(this.selectors.shoppingCartBadge);
    return parseInt(count, 10);
  }

  /**
   * Click on shopping cart
   */
  async goToCart() {
    await this.click(this.selectors.shoppingCartLink);
  }

  /**
   * Sort products
   * @param {'az' | 'za' | 'lohi' | 'hilo'} sortOption
   */
  async sortProducts(sortOption) {
    await this.selectOption(this.selectors.sortDropdown, sortOption);
    // Wait for sort to apply
    await this.wait(500);
  }

  /**
   * Sort products by name A-Z
   */
  async sortByNameAZ() {
    await this.sortProducts('az');
  }

  /**
   * Sort products by name Z-A
   */
  async sortByNameZA() {
    await this.sortProducts('za');
  }

  /**
   * Sort products by price low to high
   */
  async sortByPriceLowToHigh() {
    await this.sortProducts('lohi');
  }

  /**
   * Sort products by price high to low
   */
  async sortByPriceHighToLow() {
    await this.sortProducts('hilo');
  }

  /**
   * Open sidebar menu
   */
  async openMenu() {
    await this.click(this.selectors.menuButton);
    await this.waitForElement(this.selectors.logoutLink);
  }

  /**
   * Close sidebar menu
   */
  async closeMenu() {
    await this.click(this.selectors.closeMenuButton);
    await this.waitForElementHidden(this.selectors.logoutLink);
  }

  /**
   * Logout from application
   */
  async logout() {
    await this.openMenu();
    await this.click(this.selectors.logoutLink);
  }

  /**
   * Reset app state
   */
  async resetAppState() {
    await this.openMenu();
    await this.click(this.selectors.resetAppLink);
    await this.closeMenu();
  }

  /**
   * Click on a product to view details
   * @param {string} productName
   */
  async viewProductDetails(productName) {
    const selector = `${this.selectors.productName}:has-text("${productName}")`;
    await this.click(selector);
  }

  /**
   * Check if product is in cart (has Remove button)
   * @param {string} productName
   * @returns {Promise<boolean>}
   */
  async isProductInCart(productName) {
    const productId = this.convertNameToId(productName);
    const selector = `[data-test="remove-${productId}"]`;
    return await this.isVisible(selector);
  }

  /**
   * Get product details by index
   * @param {number} index
   * @returns {Promise<{name: string, description: string, price: string}>}
   */
  async getProductDetailsByIndex(index) {
    const items = this.page.locator(this.selectors.productItem);
    const item = items.nth(index);
    
    return {
      name: await item.locator('.inventory_item_name').textContent(),
      description: await item.locator('.inventory_item_desc').textContent(),
      price: await item.locator('.inventory_item_price').textContent(),
    };
  }

  /**
   * Add multiple products to cart
   * @param {string[]} productNames
   */
  async addMultipleProductsToCart(productNames) {
    for (const name of productNames) {
      await this.addProductToCart(name);
    }
  }
}

module.exports = { InventoryPage };
