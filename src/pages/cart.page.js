const { BasePage } = require('./base.page');

/**
 * CartPage - Page object for the shopping cart page
 * URL: https://www.saucedemo.com/cart.html
 */
class CartPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    
    // Selectors
    this.selectors = {
      // Page elements
      pageTitle: '.title',
      cartList: '.cart_list',
      
      // Cart items
      cartItem: '.cart_item',
      cartItemName: '.inventory_item_name',
      cartItemDescription: '.inventory_item_desc',
      cartItemPrice: '.inventory_item_price',
      cartItemQuantity: '.cart_quantity',
      
      // Item actions
      removeButton: '[data-test^="remove"]',
      
      // Navigation buttons
      continueShoppingButton: '[data-test="continue-shopping"]',
      checkoutButton: '[data-test="checkout"]',
      
      // Cart badge
      shoppingCartBadge: '.shopping_cart_badge',
    };
  }

  /**
   * Navigate to cart page
   */
  async goto() {
    await this.navigate('/cart.html');
    await this.waitForElement(this.selectors.cartList);
  }

  /**
   * Check if cart page is displayed
   * @returns {Promise<boolean>}
   */
  async isDisplayed() {
    return await this.isVisible(this.selectors.cartList);
  }

  /**
   * Get page title
   * @returns {Promise<string>}
   */
  async getPageTitle() {
    return await this.getText(this.selectors.pageTitle);
  }

  /**
   * Get number of items in cart
   * @returns {Promise<number>}
   */
  async getCartItemCount() {
    return await this.getElementCount(this.selectors.cartItem);
  }

  /**
   * Check if cart is empty
   * @returns {Promise<boolean>}
   */
  async isCartEmpty() {
    const count = await this.getCartItemCount();
    return count === 0;
  }

  /**
   * Get all cart item names
   * @returns {Promise<string[]>}
   */
  async getCartItemNames() {
    return await this.getAllTexts(this.selectors.cartItemName);
  }

  /**
   * Get all cart item prices
   * @returns {Promise<string[]>}
   */
  async getCartItemPrices() {
    return await this.getAllTexts(this.selectors.cartItemPrice);
  }

  /**
   * Get cart total (sum of all item prices)
   * @returns {Promise<number>}
   */
  async getCartTotal() {
    const prices = await this.getCartItemPrices();
    return prices.reduce((total, price) => {
      return total + parseFloat(price.replace('$', ''));
    }, 0);
  }

  /**
   * Get cart item details
   * @param {number} index
   * @returns {Promise<{name: string, description: string, price: string, quantity: string}>}
   */
  async getCartItemDetails(index) {
    const items = this.page.locator(this.selectors.cartItem);
    const item = items.nth(index);
    
    return {
      name: await item.locator('.inventory_item_name').textContent(),
      description: await item.locator('.inventory_item_desc').textContent(),
      price: await item.locator('.inventory_item_price').textContent(),
      quantity: await item.locator('.cart_quantity').textContent(),
    };
  }

  /**
   * Remove item from cart by name
   * @param {string} productName
   */
  async removeItem(productName) {
    const productId = productName.toLowerCase().replace(/\s+/g, '-');
    const selector = `[data-test="remove-${productId}"]`;
    await this.click(selector);
  }

  /**
   * Remove item from cart by index
   * @param {number} index
   */
  async removeItemByIndex(index) {
    const items = this.page.locator(this.selectors.cartItem);
    const item = items.nth(index);
    await item.locator(this.selectors.removeButton).click();
  }

  /**
   * Remove all items from cart
   */
  async removeAllItems() {
    const count = await this.getCartItemCount();
    for (let i = 0; i < count; i++) {
      await this.removeItemByIndex(0);
    }
  }

  /**
   * Check if item is in cart
   * @param {string} productName
   * @returns {Promise<boolean>}
   */
  async isItemInCart(productName) {
    const items = await this.getCartItemNames();
    return items.includes(productName);
  }

  /**
   * Continue shopping (go back to inventory)
   */
  async continueShopping() {
    await this.click(this.selectors.continueShoppingButton);
  }

  /**
   * Proceed to checkout
   */
  async proceedToCheckout() {
    await this.click(this.selectors.checkoutButton);
  }

  /**
   * Get quantity for a specific item
   * @param {string} productName
   * @returns {Promise<string>}
   */
  async getItemQuantity(productName) {
    const items = this.page.locator(this.selectors.cartItem);
    const itemCount = await items.count();
    
    for (let i = 0; i < itemCount; i++) {
      const item = items.nth(i);
      const name = await item.locator('.inventory_item_name').textContent();
      if (name === productName) {
        return await item.locator('.cart_quantity').textContent();
      }
    }
    return '0';
  }

  /**
   * Get all cart items as array of objects
   * @returns {Promise<Array<{name: string, description: string, price: string, quantity: string}>>}
   */
  async getAllCartItems() {
    const count = await this.getCartItemCount();
    const items = [];
    
    for (let i = 0; i < count; i++) {
      items.push(await this.getCartItemDetails(i));
    }
    
    return items;
  }
}

module.exports = { CartPage };
