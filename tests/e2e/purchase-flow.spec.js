const { test, expect } = require('../../src/fixtures');
const { AllureHelper } = require('../../src/utils');

/**
 * Purchase Flow Test Suite
 * End-to-end tests for the complete checkout process
 */
test.describe('Purchase Flow @smoke @regression', () => {
  
  test.beforeEach(async ({ page }) => {
    // Tests start with authenticated state from setup
    await page.goto('/inventory.html');
  });

  test('should complete a single item purchase @smoke', async ({ 
    page, 
    inventoryPage, 
    cartPage, 
    checkoutPage,
    dataGenerator 
  }) => {
    AllureHelper.severity('blocker');
    AllureHelper.feature('Checkout');
    AllureHelper.story('Single Item Purchase');

    // Add item to cart
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    expect(await inventoryPage.getCartItemCount()).toBe(1);

    // Go to cart
    await inventoryPage.goToCart();
    expect(await cartPage.isItemInCart('Sauce Labs Backpack')).toBe(true);

    // Proceed to checkout
    await cartPage.proceedToCheckout();

    // Fill checkout info
    const customerInfo = dataGenerator.generateCheckoutInfo();
    await checkoutPage.fillCheckoutInfo(customerInfo);
    await checkoutPage.clickContinue();

    // Verify overview
    await expect(checkoutPage.isStepTwoDisplayed()).resolves.toBe(true);
    const items = await checkoutPage.getCheckoutItemNames();
    expect(items).toContain('Sauce Labs Backpack');

    // Complete purchase
    await checkoutPage.clickFinish();

    // Verify success
    await expect(checkoutPage.isCompletePageDisplayed()).resolves.toBe(true);
    const header = await checkoutPage.getCompleteHeader();
    expect(header.toLowerCase()).toContain('thank you');
  });

  test('should complete a multi-item purchase', async ({ 
    page, 
    inventoryPage, 
    cartPage, 
    checkoutPage,
    dataGenerator 
  }) => {
    AllureHelper.severity('critical');
    AllureHelper.feature('Checkout');
    AllureHelper.story('Multi Item Purchase');

    const products = [
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
      'Sauce Labs Bolt T-Shirt',
    ];

    // Add multiple items
    for (const product of products) {
      await inventoryPage.addProductToCart(product);
    }
    expect(await inventoryPage.getCartItemCount()).toBe(3);

    // Go to cart and verify
    await inventoryPage.goToCart();
    for (const product of products) {
      expect(await cartPage.isItemInCart(product)).toBe(true);
    }

    // Complete checkout
    await cartPage.proceedToCheckout();
    await checkoutPage.completeStepOne(dataGenerator.generateCheckoutInfo());

    // Verify totals on overview
    const subtotal = await checkoutPage.getSubtotal();
    const total = await checkoutPage.getTotal();
    expect(subtotal).toBeGreaterThan(0);
    expect(total).toBeGreaterThan(subtotal); // Total includes tax

    // Complete purchase
    await checkoutPage.clickFinish();
    await expect(checkoutPage.isOrderComplete()).resolves.toBe(true);
  });

  test('should calculate totals correctly', async ({ 
    page, 
    inventoryPage, 
    cartPage, 
    checkoutPage,
    dataGenerator,
    testData 
  }) => {
    AllureHelper.severity('critical');
    AllureHelper.feature('Checkout');
    AllureHelper.story('Price Calculation');

    const products = ['Sauce Labs Backpack', 'Sauce Labs Onesie'];
    const expectedSubtotal = testData.products.prices['Sauce Labs Backpack'] + 
                             testData.products.prices['Sauce Labs Onesie'];

    // Add items
    await inventoryPage.addMultipleProductsToCart(products);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await checkoutPage.completeStepOne(dataGenerator.generateCheckoutInfo());

    // Verify calculations
    const subtotal = await checkoutPage.getSubtotal();
    const tax = await checkoutPage.getTax();
    const total = await checkoutPage.getTotal();

    expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(tax).toBeGreaterThan(0);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  test('should preserve cart across page navigation', async ({ 
    page, 
    inventoryPage, 
    cartPage 
  }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Cart');
    AllureHelper.story('Cart Persistence');

    // Add items
    await inventoryPage.addProductToCart('Sauce Labs Fleece Jacket');
    await inventoryPage.addProductToCart('Sauce Labs Onesie');

    // Navigate to cart and back
    await inventoryPage.goToCart();
    expect(await cartPage.getCartItemCount()).toBe(2);

    await cartPage.continueShopping();
    expect(await inventoryPage.getCartItemCount()).toBe(2);

    // Navigate to a product and back
    await inventoryPage.viewProductDetails('Sauce Labs Backpack');
    await page.goBack();
    expect(await inventoryPage.getCartItemCount()).toBe(2);
  });

  test('should handle checkout cancellation at step one', async ({ 
    page, 
    inventoryPage, 
    cartPage, 
    checkoutPage 
  }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Checkout');
    AllureHelper.story('Checkout Cancellation');

    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    // Cancel at step one
    await checkoutPage.clickCancelStepOne();

    // Should return to cart
    await expect(page).toHaveURL(/cart/);
    expect(await cartPage.getCartItemCount()).toBe(1);
  });

  test('should handle checkout cancellation at step two', async ({ 
    page, 
    inventoryPage, 
    cartPage, 
    checkoutPage,
    dataGenerator 
  }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Checkout');
    AllureHelper.story('Checkout Cancellation');

    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await checkoutPage.completeStepOne(dataGenerator.generateCheckoutInfo());

    // Cancel at step two
    await checkoutPage.clickCancelStepTwo();

    // Should return to inventory
    await expect(page).toHaveURL(/inventory/);
    expect(await inventoryPage.getCartItemCount()).toBe(1);
  });

  test('should return to products after checkout completion', async ({ 
    page, 
    inventoryPage, 
    cartPage, 
    checkoutPage,
    dataGenerator 
  }) => {
    AllureHelper.severity('minor');
    AllureHelper.feature('Checkout');
    AllureHelper.story('Post Checkout Navigation');

    await inventoryPage.addProductToCart('Sauce Labs Bike Light');
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    await checkoutPage.completeStepOne(dataGenerator.generateCheckoutInfo());
    await checkoutPage.clickFinish();
    await checkoutPage.clickBackHome();

    // Should return to inventory with empty cart
    await expect(page).toHaveURL(/inventory/);
    expect(await inventoryPage.getCartItemCount()).toBe(0);
  });

  test.describe('Checkout Validation', () => {
    test('should require first name', async ({ 
      inventoryPage, 
      cartPage, 
      checkoutPage 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Checkout');
      AllureHelper.story('Form Validation');

      await inventoryPage.addProductToCart('Sauce Labs Onesie');
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();

      await checkoutPage.fillCheckoutInfo({
        firstName: '',
        lastName: 'Doe',
        postalCode: '12345',
      });
      await checkoutPage.clickContinue();

      const error = await checkoutPage.getStepOneError();
      expect(error).toContain('First Name is required');
    });

    test('should require last name', async ({ 
      inventoryPage, 
      cartPage, 
      checkoutPage 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Checkout');
      AllureHelper.story('Form Validation');

      await inventoryPage.addProductToCart('Sauce Labs Onesie');
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();

      await checkoutPage.fillCheckoutInfo({
        firstName: 'John',
        lastName: '',
        postalCode: '12345',
      });
      await checkoutPage.clickContinue();

      const error = await checkoutPage.getStepOneError();
      expect(error).toContain('Last Name is required');
    });

    test('should require postal code', async ({ 
      inventoryPage, 
      cartPage, 
      checkoutPage 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Checkout');
      AllureHelper.story('Form Validation');

      await inventoryPage.addProductToCart('Sauce Labs Onesie');
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();

      await checkoutPage.fillCheckoutInfo({
        firstName: 'John',
        lastName: 'Doe',
        postalCode: '',
      });
      await checkoutPage.clickContinue();

      const error = await checkoutPage.getStepOneError();
      expect(error).toContain('Postal Code is required');
    });
  });
});
