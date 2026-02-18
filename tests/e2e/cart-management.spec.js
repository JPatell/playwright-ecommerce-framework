const { test, expect } = require('../../src/fixtures');
const { AllureHelper } = require('../../src/utils');

/**
 * Cart Management Test Suite
 * Tests for shopping cart functionality
 */
test.describe('Cart Management @regression', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory.html');
  });

  test('should add single item to cart @smoke', async ({ inventoryPage }) => {
    AllureHelper.severity('blocker');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Add to Cart');

    await inventoryPage.addProductToCart('Sauce Labs Backpack');

    expect(await inventoryPage.getCartItemCount()).toBe(1);
    expect(await inventoryPage.isProductInCart('Sauce Labs Backpack')).toBe(true);
  });

  test('should add multiple items to cart', async ({ inventoryPage }) => {
    AllureHelper.severity('critical');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Add to Cart');

    const products = [
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
      'Sauce Labs Bolt T-Shirt',
    ];

    for (const product of products) {
      await inventoryPage.addProductToCart(product);
    }

    expect(await inventoryPage.getCartItemCount()).toBe(3);
    
    for (const product of products) {
      expect(await inventoryPage.isProductInCart(product)).toBe(true);
    }
  });

  test('should remove item from cart on inventory page', async ({ inventoryPage }) => {
    AllureHelper.severity('critical');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Remove from Cart');

    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    expect(await inventoryPage.getCartItemCount()).toBe(1);

    await inventoryPage.removeProductFromCart('Sauce Labs Backpack');
    expect(await inventoryPage.getCartItemCount()).toBe(0);
  });

  test('should remove item from cart page', async ({ inventoryPage, cartPage }) => {
    AllureHelper.severity('critical');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Remove from Cart');

    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.addProductToCart('Sauce Labs Bike Light');
    await inventoryPage.goToCart();

    expect(await cartPage.getCartItemCount()).toBe(2);

    await cartPage.removeItem('Sauce Labs Backpack');
    expect(await cartPage.getCartItemCount()).toBe(1);
    expect(await cartPage.isItemInCart('Sauce Labs Backpack')).toBe(false);
    expect(await cartPage.isItemInCart('Sauce Labs Bike Light')).toBe(true);
  });

  test('should remove all items from cart', async ({ inventoryPage, cartPage }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Remove from Cart');

    await inventoryPage.addMultipleProductsToCart([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
      'Sauce Labs Onesie',
    ]);
    await inventoryPage.goToCart();

    await cartPage.removeAllItems();
    expect(await cartPage.isCartEmpty()).toBe(true);
  });

  test('should display correct item details in cart', async ({ inventoryPage, cartPage, testData }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Cart Display');

    await inventoryPage.addProductToCart('Sauce Labs Fleece Jacket');
    await inventoryPage.goToCart();

    const itemDetails = await cartPage.getCartItemDetails(0);
    
    expect(itemDetails.name).toBe('Sauce Labs Fleece Jacket');
    expect(itemDetails.quantity.trim()).toBe('1');
    expect(itemDetails.price).toContain('$49.99');
  });

  test('should calculate cart total correctly', async ({ inventoryPage, cartPage, testData }) => {
    AllureHelper.severity('critical');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Price Calculation');

    const products = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];
    const expectedTotal = 
      testData.products.prices['Sauce Labs Backpack'] + 
      testData.products.prices['Sauce Labs Bike Light'];

    await inventoryPage.addMultipleProductsToCart(products);
    await inventoryPage.goToCart();

    const actualTotal = await cartPage.getCartTotal();
    expect(actualTotal).toBeCloseTo(expectedTotal, 2);
  });

  test('should continue shopping from cart', async ({ inventoryPage, cartPage, page }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Cart Navigation');

    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.continueShopping();

    await expect(page).toHaveURL(/inventory/);
    expect(await inventoryPage.getCartItemCount()).toBe(1);
  });

  test('should update cart badge when adding items', async ({ inventoryPage }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Cart Badge');

    expect(await inventoryPage.getCartItemCount()).toBe(0);

    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    expect(await inventoryPage.getCartItemCount()).toBe(1);

    await inventoryPage.addProductToCart('Sauce Labs Bike Light');
    expect(await inventoryPage.getCartItemCount()).toBe(2);

    await inventoryPage.addProductToCart('Sauce Labs Onesie');
    expect(await inventoryPage.getCartItemCount()).toBe(3);
  });

  test('should update cart badge when removing items', async ({ inventoryPage }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Cart Badge');

    await inventoryPage.addMultipleProductsToCart([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
      'Sauce Labs Onesie',
    ]);
    expect(await inventoryPage.getCartItemCount()).toBe(3);

    await inventoryPage.removeProductFromCart('Sauce Labs Bike Light');
    expect(await inventoryPage.getCartItemCount()).toBe(2);

    await inventoryPage.removeProductFromCart('Sauce Labs Backpack');
    expect(await inventoryPage.getCartItemCount()).toBe(1);
  });

  test('should persist cart after page reload', async ({ page, inventoryPage }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Cart Persistence');

    await inventoryPage.addMultipleProductsToCart([
      'Sauce Labs Backpack',
      'Sauce Labs Fleece Jacket',
    ]);
    expect(await inventoryPage.getCartItemCount()).toBe(2);

    // Reload page
    await page.reload();

    // Cart should persist
    expect(await inventoryPage.getCartItemCount()).toBe(2);
    expect(await inventoryPage.isProductInCart('Sauce Labs Backpack')).toBe(true);
    expect(await inventoryPage.isProductInCart('Sauce Labs Fleece Jacket')).toBe(true);
  });

  test('should add all products to cart', async ({ inventoryPage, productNames }) => {
    AllureHelper.severity('minor');
    AllureHelper.feature('Shopping Cart');
    AllureHelper.story('Add to Cart');

    for (const product of productNames) {
      await inventoryPage.addProductToCart(product);
    }

    expect(await inventoryPage.getCartItemCount()).toBe(6);
  });

  test.describe('Cart with Product Card Component', () => {
    test('should add item via product card component', async ({ productCard }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Shopping Cart');
      AllureHelper.story('Product Card');

      const card = productCard.byName('Sauce Labs Backpack');
      
      expect(await card.isInCart()).toBe(false);
      await card.addToCart();
      expect(await card.isInCart()).toBe(true);
    });

    test('should remove item via product card component', async ({ productCard }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Shopping Cart');
      AllureHelper.story('Product Card');

      const card = productCard.byName('Sauce Labs Backpack');
      
      await card.addToCart();
      expect(await card.isInCart()).toBe(true);
      
      await card.removeFromCart();
      expect(await card.isInCart()).toBe(false);
    });

    test('should display correct product details', async ({ productCard, testData }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Display');
      AllureHelper.story('Product Card');

      const card = productCard.byName('Sauce Labs Backpack');
      const details = await card.getDetails();

      expect(details.name).toBe('Sauce Labs Backpack');
      expect(details.priceNumber).toBe(testData.products.prices['Sauce Labs Backpack']);
    });
  });
});
