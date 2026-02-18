const { test, expect } = require('../../src/fixtures');
const { AllureHelper } = require('../../src/utils');

/**
 * User Journey Test Suite
 * End-to-end scenario tests simulating real user workflows
 */
test.describe('User Journeys @e2e @smoke', () => {
  
  test.describe('Complete Shopping Journey', () => {
    test('should complete full shopping journey from login to order confirmation @smoke', async ({ 
      page,
      loginPage,
      inventoryPage,
      cartPage,
      checkoutPage,
      dataGenerator 
    }) => {
      AllureHelper.severity('blocker');
      AllureHelper.feature('E2E Journey');
      AllureHelper.story('Complete Purchase');
      AllureHelper.epic('User Journeys');

      // Step 1: Login
      await AllureHelper.step('Login to the application', async () => {
        await loginPage.goto();
        await loginPage.loginAsStandardUser();
        await expect(page).toHaveURL(/inventory/);
      });

      // Step 2: Browse products
      await AllureHelper.step('Browse and select products', async () => {
        const productCount = await inventoryPage.getProductCount();
        expect(productCount).toBe(6);
        
        // View a product detail
        await inventoryPage.viewProductDetails('Sauce Labs Backpack');
        await expect(page).toHaveURL(/inventory-item/);
        await page.goBack();
      });

      // Step 3: Add items to cart
      await AllureHelper.step('Add items to cart', async () => {
        await inventoryPage.addProductToCart('Sauce Labs Backpack');
        await inventoryPage.addProductToCart('Sauce Labs Bike Light');
        await inventoryPage.addProductToCart('Sauce Labs Bolt T-Shirt');
        expect(await inventoryPage.getCartItemCount()).toBe(3);
      });

      // Step 4: Review cart
      await AllureHelper.step('Review shopping cart', async () => {
        await inventoryPage.goToCart();
        expect(await cartPage.getCartItemCount()).toBe(3);
        
        const items = await cartPage.getCartItemNames();
        expect(items).toContain('Sauce Labs Backpack');
        expect(items).toContain('Sauce Labs Bike Light');
        expect(items).toContain('Sauce Labs Bolt T-Shirt');
      });

      // Step 5: Remove one item
      await AllureHelper.step('Modify cart - remove one item', async () => {
        await cartPage.removeItem('Sauce Labs Bike Light');
        expect(await cartPage.getCartItemCount()).toBe(2);
      });

      // Step 6: Proceed to checkout
      await AllureHelper.step('Proceed to checkout', async () => {
        await cartPage.proceedToCheckout();
        await expect(checkoutPage.isStepOneDisplayed()).resolves.toBe(true);
      });

      // Step 7: Enter shipping information
      await AllureHelper.step('Enter shipping information', async () => {
        const customerInfo = dataGenerator.generateCheckoutInfo();
        await checkoutPage.fillCheckoutInfo(customerInfo);
        await checkoutPage.clickContinue();
        await expect(checkoutPage.isStepTwoDisplayed()).resolves.toBe(true);
      });

      // Step 8: Review order
      await AllureHelper.step('Review order summary', async () => {
        const items = await checkoutPage.getCheckoutItemNames();
        expect(items.length).toBe(2);
        
        const subtotal = await checkoutPage.getSubtotal();
        const tax = await checkoutPage.getTax();
        const total = await checkoutPage.getTotal();
        
        expect(subtotal).toBeGreaterThan(0);
        expect(tax).toBeGreaterThan(0);
        expect(total).toBeCloseTo(subtotal + tax, 2);
      });

      // Step 9: Complete purchase
      await AllureHelper.step('Complete purchase', async () => {
        await checkoutPage.clickFinish();
        await expect(checkoutPage.isCompletePageDisplayed()).resolves.toBe(true);
        
        const header = await checkoutPage.getCompleteHeader();
        expect(header.toLowerCase()).toContain('thank you');
      });

      // Step 10: Return to products
      await AllureHelper.step('Return to products page', async () => {
        await checkoutPage.clickBackHome();
        await expect(page).toHaveURL(/inventory/);
        expect(await inventoryPage.getCartItemCount()).toBe(0);
      });
    });
  });

  test.describe('Browse and Compare Journey', () => {
    test('should browse, compare prices, and select cheapest item', async ({ 
      page,
      inventoryPage 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('E2E Journey');
      AllureHelper.story('Price Comparison');

      await page.goto('/inventory.html');

      // Step 1: Sort by price
      await AllureHelper.step('Sort products by price low to high', async () => {
        await inventoryPage.sortByPriceLowToHigh();
        const prices = await inventoryPage.getAllProductPricesAsNumbers();
        
        // Verify sorted correctly
        for (let i = 1; i < prices.length; i++) {
          expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
        }
      });

      // Step 2: Select cheapest item
      await AllureHelper.step('Add cheapest item to cart', async () => {
        const firstProduct = await inventoryPage.getProductDetailsByIndex(0);
        expect(firstProduct.name).toBe('Sauce Labs Onesie');
        
        await inventoryPage.addProductToCart('Sauce Labs Onesie');
        expect(await inventoryPage.getCartItemCount()).toBe(1);
      });

      // Step 3: Check most expensive
      await AllureHelper.step('View most expensive item', async () => {
        await inventoryPage.sortByPriceHighToLow();
        const firstProduct = await inventoryPage.getProductDetailsByIndex(0);
        expect(firstProduct.name).toBe('Sauce Labs Fleece Jacket');
      });
    });
  });

  test.describe('Cart Abandonment and Recovery Journey', () => {
    test('should abandon cart and recover it later', async ({ 
      page,
      loginPage,
      inventoryPage,
      cartPage,
      sidebar 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('E2E Journey');
      AllureHelper.story('Cart Recovery');

      // Step 1: Add items to cart
      await page.goto('/inventory.html');
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.addProductToCart('Sauce Labs Fleece Jacket');
      expect(await inventoryPage.getCartItemCount()).toBe(2);

      // Step 2: Abandon cart by logging out
      await AllureHelper.step('Abandon cart by logging out', async () => {
        await sidebar.logout();
        await expect(page).toHaveURL(/.*saucedemo\.com\/?$/);
      });

      // Step 3: Log back in
      await AllureHelper.step('Log back in', async () => {
        await loginPage.loginAsStandardUser();
        await expect(page).toHaveURL(/inventory/);
      });

      // Step 4: Check if cart persisted (Note: SauceDemo resets cart on logout)
      await AllureHelper.step('Check cart state after re-login', async () => {
        // SauceDemo doesn't persist cart after logout
        // This tests the actual behavior
        const cartCount = await inventoryPage.getCartItemCount();
        // Document the behavior
        console.log(`Cart items after re-login: ${cartCount}`);
      });
    });
  });

  test.describe('Product Research Journey', () => {
    test('should research products before purchasing', async ({ 
      page,
      inventoryPage 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('E2E Journey');
      AllureHelper.story('Product Research');

      await page.goto('/inventory.html');

      // Step 1: View all products
      await AllureHelper.step('View all available products', async () => {
        const count = await inventoryPage.getProductCount();
        expect(count).toBe(6);
      });

      // Step 2: Read each product description
      await AllureHelper.step('Research product details', async () => {
        const productNames = await inventoryPage.getAllProductNames();
        
        for (const name of productNames.slice(0, 3)) { // Check first 3
          await inventoryPage.viewProductDetails(name);
          await expect(page.locator('.inventory_details_desc')).toBeVisible();
          await page.goBack();
        }
      });

      // Step 3: Compare prices
      await AllureHelper.step('Compare product prices', async () => {
        await inventoryPage.sortByPriceLowToHigh();
        const lowPrices = await inventoryPage.getAllProductPricesAsNumbers();
        
        await inventoryPage.sortByPriceHighToLow();
        const highPrices = await inventoryPage.getAllProductPricesAsNumbers();
        
        // Verify sorting works
        expect(lowPrices[0]).toBeLessThan(highPrices[0]);
      });

      // Step 4: Add best value item
      await AllureHelper.step('Select and add best value item', async () => {
        await inventoryPage.sortByPriceLowToHigh();
        await inventoryPage.addProductToCart('Sauce Labs Onesie');
        expect(await inventoryPage.getCartItemCount()).toBe(1);
      });
    });
  });

  test.describe('Quick Purchase Journey', () => {
    test('should complete express checkout in minimum steps', async ({ 
      page,
      inventoryPage,
      cartPage,
      checkoutPage 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('E2E Journey');
      AllureHelper.story('Express Checkout');

      await page.goto('/inventory.html');

      // One-click journey
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();
      
      await checkoutPage.fillCheckoutInfo({
        firstName: 'Quick',
        lastName: 'Buyer',
        postalCode: '12345',
      });
      await checkoutPage.clickContinue();
      await checkoutPage.clickFinish();

      await expect(checkoutPage.isOrderComplete()).resolves.toBe(true);
    });
  });

  test.describe('Bulk Purchase Journey', () => {
    test('should handle purchasing all available products', async ({ 
      page,
      inventoryPage,
      cartPage,
      checkoutPage,
      productNames 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('E2E Journey');
      AllureHelper.story('Bulk Purchase');

      await page.goto('/inventory.html');

      // Add all products
      await AllureHelper.step('Add all products to cart', async () => {
        for (const product of productNames) {
          await inventoryPage.addProductToCart(product);
        }
        expect(await inventoryPage.getCartItemCount()).toBe(6);
      });

      // Verify cart
      await AllureHelper.step('Verify all items in cart', async () => {
        await inventoryPage.goToCart();
        const items = await cartPage.getCartItemNames();
        expect(items.length).toBe(6);
      });

      // Calculate expected total
      await AllureHelper.step('Verify cart total', async () => {
        const total = await cartPage.getCartTotal();
        // Sum of all products: 29.99 + 9.99 + 15.99 + 49.99 + 7.99 + 15.99 = 129.94
        expect(total).toBeCloseTo(129.94, 2);
      });

      // Complete checkout
      await AllureHelper.step('Complete bulk checkout', async () => {
        await cartPage.proceedToCheckout();
        await checkoutPage.fillCheckoutInfo({
          firstName: 'Bulk',
          lastName: 'Buyer',
          postalCode: '99999',
        });
        await checkoutPage.clickContinue();
        
        const checkoutTotal = await checkoutPage.getTotal();
        expect(checkoutTotal).toBeGreaterThan(129.94); // Including tax
        
        await checkoutPage.clickFinish();
        await expect(checkoutPage.isOrderComplete()).resolves.toBe(true);
      });
    });
  });

  test.describe('Return Customer Journey', () => {
    test('should simulate return customer behavior', async ({ 
      page,
      inventoryPage,
      sidebar 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('E2E Journey');
      AllureHelper.story('Return Customer');

      await page.goto('/inventory.html');

      // Step 1: Return customer knows what they want
      await AllureHelper.step('Navigate directly to favorite product', async () => {
        await inventoryPage.viewProductDetails('Sauce Labs Fleece Jacket');
        await expect(page.locator('.inventory_details_name')).toHaveText('Sauce Labs Fleece Jacket');
      });

      // Step 2: Add to cart from detail page
      await AllureHelper.step('Add to cart from product page', async () => {
        await page.locator('[data-test="add-to-cart-sauce-labs-fleece-jacket"]').click();
        await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
      });

      // Step 3: Go directly to checkout
      await AllureHelper.step('Proceed directly to checkout', async () => {
        await page.locator('.shopping_cart_link').click();
        await page.locator('[data-test="checkout"]').click();
        await expect(page).toHaveURL(/checkout-step-one/);
      });
    });
  });

  test.describe('Window Shopping Journey', () => {
    test('should browse without purchasing', async ({ 
      page,
      inventoryPage,
      sidebar 
    }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('E2E Journey');
      AllureHelper.story('Window Shopping');

      await page.goto('/inventory.html');

      // Browse all products
      await AllureHelper.step('Browse all product details', async () => {
        const productNames = await inventoryPage.getAllProductNames();
        
        for (const name of productNames) {
          await inventoryPage.viewProductDetails(name);
          await expect(page.locator('.inventory_details_name')).toBeVisible();
          await page.goBack();
        }
      });

      // Sort and browse
      await AllureHelper.step('Sort and browse by different criteria', async () => {
        await inventoryPage.sortByNameZA();
        await inventoryPage.sortByPriceLowToHigh();
        await inventoryPage.sortByPriceHighToLow();
        await inventoryPage.sortByNameAZ();
      });

      // Cart should be empty
      await AllureHelper.step('Verify cart remains empty', async () => {
        expect(await inventoryPage.getCartItemCount()).toBe(0);
      });

      // Logout without purchase
      await AllureHelper.step('Leave without purchasing', async () => {
        await sidebar.logout();
        await expect(page).toHaveURL(/.*saucedemo\.com\/?$/);
      });
    });
  });
});
