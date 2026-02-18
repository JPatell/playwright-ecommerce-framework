/**
 * ProductCardComponent - Reusable product card component on inventory page
 */
class ProductCardComponent {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').Locator} [rootLocator] - Optional root locator for the card
   */
  constructor(page, rootLocator = null) {
    this.page = page;
    this.root = rootLocator || page.locator('.inventory_item');
    
    // Selectors relative to card
    this.selectors = {
      image: '.inventory_item_img img',
      name: '.inventory_item_name',
      description: '.inventory_item_desc',
      price: '.inventory_item_price',
      addToCartButton: '[data-test^="add-to-cart"]',
      removeButton: '[data-test^="remove"]',
    };
  }

  /**
   * Get product card at specific index
   * @param {number} index
   * @returns {ProductCardComponent}
   */
  at(index) {
    return new ProductCardComponent(
      this.page, 
      this.page.locator('.inventory_item').nth(index)
    );
  }

  /**
   * Get product card by name
   * @param {string} productName
   * @returns {ProductCardComponent}
   */
  byName(productName) {
    return new ProductCardComponent(
      this.page,
      this.page.locator('.inventory_item').filter({ hasText: productName })
    );
  }

  /**
   * Get product name
   * @returns {Promise<string>}
   */
  async getName() {
    return await this.root.locator(this.selectors.name).textContent();
  }

  /**
   * Get product description
   * @returns {Promise<string>}
   */
  async getDescription() {
    return await this.root.locator(this.selectors.description).textContent();
  }

  /**
   * Get product price as string
   * @returns {Promise<string>}
   */
  async getPrice() {
    return await this.root.locator(this.selectors.price).textContent();
  }

  /**
   * Get product price as number
   * @returns {Promise<number>}
   */
  async getPriceAsNumber() {
    const priceText = await this.getPrice();
    return parseFloat(priceText.replace('$', ''));
  }

  /**
   * Get product image source
   * @returns {Promise<string>}
   */
  async getImageSrc() {
    return await this.root.locator(this.selectors.image).getAttribute('src');
  }

  /**
   * Click on product image or name to view details
   */
  async clickToViewDetails() {
    await this.root.locator(this.selectors.name).click();
  }

  /**
   * Add product to cart
   */
  async addToCart() {
    await this.root.locator(this.selectors.addToCartButton).click();
  }

  /**
   * Remove product from cart
   */
  async removeFromCart() {
    await this.root.locator(this.selectors.removeButton).click();
  }

  /**
   * Check if add to cart button is visible
   * @returns {Promise<boolean>}
   */
  async isAddToCartVisible() {
    return await this.root.locator(this.selectors.addToCartButton).isVisible();
  }

  /**
   * Check if remove button is visible
   * @returns {Promise<boolean>}
   */
  async isRemoveVisible() {
    return await this.root.locator(this.selectors.removeButton).isVisible();
  }

  /**
   * Check if product is in cart (has remove button)
   * @returns {Promise<boolean>}
   */
  async isInCart() {
    return await this.isRemoveVisible();
  }

  /**
   * Get all product details as object
   * @returns {Promise<{name: string, description: string, price: string, priceNumber: number, inCart: boolean}>}
   */
  async getDetails() {
    return {
      name: await this.getName(),
      description: await this.getDescription(),
      price: await this.getPrice(),
      priceNumber: await this.getPriceAsNumber(),
      inCart: await this.isInCart(),
    };
  }

  /**
   * Get total count of product cards
   * @returns {Promise<number>}
   */
  async getCount() {
    return await this.page.locator('.inventory_item').count();
  }

  /**
   * Get all product cards
   * @returns {Promise<ProductCardComponent[]>}
   */
  async getAll() {
    const count = await this.getCount();
    const cards = [];
    
    for (let i = 0; i < count; i++) {
      cards.push(this.at(i));
    }
    
    return cards;
  }
}

module.exports = { ProductCardComponent };
