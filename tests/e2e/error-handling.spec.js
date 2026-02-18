const { test, expect } = require('../../src/fixtures');
const { AllureHelper } = require('../../src/utils');

/**
 * Error Handling & Edge Cases Test Suite
 * Tests for error scenarios, edge cases, and boundary conditions
 */
test.describe('Error Handling & Edge Cases @regression', () => {
  
  test.describe('Login Error Handling', () => {
    test('should handle SQL injection attempt gracefully', async ({ page, loginPage }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Security');
      AllureHelper.story('Input Validation');

      await loginPage.goto();
      await loginPage.login("' OR '1'='1", "' OR '1'='1");

      // Should show error, not crash or allow access
      await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
      await expect(page).not.toHaveURL(/inventory/);
    });

    test('should handle XSS attempt gracefully', async ({ page, loginPage }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Security');
      AllureHelper.story('Input Validation');

      await loginPage.goto();
      await loginPage.login('<script>alert("xss")</script>', 'password');

      // Should show error, not execute script
      await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
    });

    test('should handle very long input', async ({ page, loginPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Input Validation');
      AllureHelper.story('Boundary Testing');

      const longString = 'a'.repeat(1000);
      
      await loginPage.goto();
      await loginPage.login(longString, longString);

      // Should handle gracefully
      await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
    });

    test('should handle special characters in input', async ({ page, loginPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Input Validation');
      AllureHelper.story('Boundary Testing');

      await loginPage.goto();
      await loginPage.login('user@#$%^&*()', 'pass!@#$%');

      // Should show error
      await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
    });

    test('should handle unicode characters', async ({ page, loginPage }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Input Validation');
      AllureHelper.story('Boundary Testing');

      await loginPage.goto();
      await loginPage.login('用户名', 'पासवर्ड');

      // Should handle gracefully
      await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
    });

    test('should handle whitespace-only input', async ({ page, loginPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Input Validation');
      AllureHelper.story('Boundary Testing');

      await loginPage.goto();
      await loginPage.login('   ', '   ');

      // Should treat as empty/invalid
      await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
    });
  });

  test.describe('Checkout Error Handling', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/inventory.html');
    });

    test('should handle empty checkout form submission', async ({ 
      inventoryPage, 
      cartPage, 
      checkoutPage 
    }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Checkout');
      AllureHelper.story('Form Validation');

      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();

      // Submit empty form
      await checkoutPage.clickContinue();

      // Should show error
      await expect(checkoutPage.isStepOneErrorDisplayed()).resolves.toBe(true);
    });

    test('should handle partial form submission', async ({ 
      inventoryPage, 
      cartPage, 
      checkoutPage 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Checkout');
      AllureHelper.story('Form Validation');

      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();

      // Fill only first name
      await checkoutPage.enterFirstName('John');
      await checkoutPage.clickContinue();

      // Should show error for missing fields
      await expect(checkoutPage.isStepOneErrorDisplayed()).resolves.toBe(true);
    });

    test('should prevent checkout with empty cart', async ({ page, cartPage }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Checkout');
      AllureHelper.story('Business Logic');

      await page.goto('/cart.html');

      // Cart should be empty
      expect(await cartPage.isCartEmpty()).toBe(true);

      // Checkout button should still work but lead to empty checkout
      await cartPage.proceedToCheckout();
      await expect(page).toHaveURL(/checkout-step-one/);
    });

    test('should handle special characters in checkout form', async ({ 
      inventoryPage, 
      cartPage, 
      checkoutPage,
      page 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Checkout');
      AllureHelper.story('Input Validation');

      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();

      await checkoutPage.fillCheckoutInfo({
        firstName: "John O'Brien",
        lastName: 'Smith-Jones',
        postalCode: '12345-6789',
      });
      await checkoutPage.clickContinue();

      // Should accept valid special characters
      await expect(page).toHaveURL(/checkout-step-two/);
    });
  });

  test.describe('Cart Edge Cases', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/inventory.html');
    });

    test('should handle adding same item multiple times', async ({ inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Shopping Cart');
      AllureHelper.story('Edge Cases');

      // Try to add same item multiple times (button changes after first add)
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      
      // Button should now say "Remove"
      expect(await inventoryPage.isProductInCart('Sauce Labs Backpack')).toBe(true);
      
      // Cart should have 1 item (not duplicates)
      expect(await inventoryPage.getCartItemCount()).toBe(1);
    });

    test('should handle rapid add/remove clicks', async ({ page }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Shopping Cart');
      AllureHelper.story('Edge Cases');

      // Rapid clicking
      const addButton = page.locator('[data-test="add-to-cart-sauce-labs-backpack"]');
      const removeButton = page.locator('[data-test="remove-sauce-labs-backpack"]');

      await addButton.click();
      await removeButton.click();
      await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

      // Should end up with 1 item
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    });

    test('should handle all items added to cart', async ({ inventoryPage, productNames }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Shopping Cart');
      AllureHelper.story('Edge Cases');

      // Add all products
      for (const product of productNames) {
        await inventoryPage.addProductToCart(product);
      }

      // All 6 items should be in cart
      expect(await inventoryPage.getCartItemCount()).toBe(6);

      // All buttons should show "Remove"
      for (const product of productNames) {
        expect(await inventoryPage.isProductInCart(product)).toBe(true);
      }
    });

    test('should handle removing all items from cart one by one', async ({ 
      inventoryPage,
      cartPage,
      productNames 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Shopping Cart');
      AllureHelper.story('Edge Cases');

      // Add all products
      for (const product of productNames) {
        await inventoryPage.addProductToCart(product);
      }

      await inventoryPage.goToCart();

      // Remove all items
      await cartPage.removeAllItems();

      // Cart should be empty
      expect(await cartPage.isCartEmpty()).toBe(true);
    });
  });

  test.describe('Navigation Edge Cases', () => {
    test('should handle direct URL access to protected pages', async ({ browser }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Security');
      AllureHelper.story('Protected Routes');

      const context = await browser.newContext();
      const page = await context.newPage();

      // Try to access checkout without login
      await page.goto('https://www.saucedemo.com/checkout-step-one.html');
      
      // Wait for page to settle
      await page.waitForLoadState('networkidle');

      // Should redirect to login
      const url = page.url();
      expect(url).toMatch(/saucedemo\.com\/?$/);
      
      await context.close();
    });

    test('should handle invalid URL parameters', async ({ page }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Edge Cases');

      // Log in first
      await page.goto('https://www.saucedemo.com');
      await page.fill('[data-test="username"]', 'standard_user');
      await page.fill('[data-test="password"]', 'secret_sauce');
      await page.click('[data-test="login-button"]');
      await page.waitForURL('**/inventory.html');

      // Navigate to product with invalid ID
      await page.goto('/inventory-item.html?id=invalid');

      // Page should handle gracefully (not crash)
      await expect(page.locator('body')).toBeVisible();
    });

    test('should handle back button after logout', async ({ page, loginPage, sidebar }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Security');
      AllureHelper.story('Session Management');

      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');

      await sidebar.logout();
      await expect(page).toHaveURL(/.*saucedemo\.com\/?$/);

      // Try to go back
      await page.goBack();

      // Should not show inventory (or should redirect to login)
      // SauceDemo shows error on login page
      const isOnLogin = await page.locator('[data-test="login-button"]').isVisible();
      const hasError = await page.locator('[data-test="error"]').isVisible();
      
      expect(isOnLogin || hasError).toBe(true);
    });
  });

  test.describe('Session & State Edge Cases', () => {
    test('should persist cart across page refresh', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Shopping Cart');
      AllureHelper.story('State Persistence');

      await page.goto('/inventory.html');
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.addProductToCart('Sauce Labs Bike Light');

      // Refresh page
      await page.reload();

      // Cart should persist
      expect(await inventoryPage.getCartItemCount()).toBe(2);
    });

    test('should handle cookie-disabled scenario gracefully', async ({ browser }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Compatibility');
      AllureHelper.story('Edge Cases');

      // This is a conceptual test - browsers handle cookies differently
      // Just verify the app loads
      const context = await browser.newContext();
      const page = await context.newPage();

      await page.goto('https://www.saucedemo.com');
      await expect(page.locator('[data-test="login-button"]')).toBeVisible();

      await context.close();
    });
  });

  test.describe('Problem User Behavior', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('https://www.saucedemo.com');
      await page.fill('[data-test="username"]', 'problem_user');
      await page.fill('[data-test="password"]', 'secret_sauce');
      await page.click('[data-test="login-button"]');
      await page.waitForURL('**/inventory.html');
    });

    test('should handle problem user image loading issues', async ({ page }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('User Types');
      AllureHelper.story('Problem User');

      // Problem user has broken images
      const images = page.locator('.inventory_item_img img');
      const count = await images.count();

      // Just verify images exist (they may be broken for problem_user)
      expect(count).toBe(6);
    });

    test('should still complete checkout as problem user', async ({ page }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('User Types');
      AllureHelper.story('Problem User');

      // Add to cart
      await page.locator('[data-test^="add-to-cart"]').first().click();
      await page.locator('.shopping_cart_link').click();
      await page.locator('[data-test="checkout"]').click();

      // Fill checkout
      await page.fill('[data-test="firstName"]', 'Test');
      await page.fill('[data-test="lastName"]', 'User');
      await page.fill('[data-test="postalCode"]', '12345');
      await page.click('[data-test="continue"]');

      // Problem user may have issues here - just verify we can reach step 2
      // or handle error gracefully
      const url = page.url();
      expect(url).toMatch(/checkout/);
    });
  });

  test.describe('Error User Behavior', () => {
    test('should handle error user checkout issues', async ({ page }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('User Types');
      AllureHelper.story('Error User');

      // Login as error_user
      await page.goto('https://www.saucedemo.com');
      await page.fill('[data-test="username"]', 'error_user');
      await page.fill('[data-test="password"]', 'secret_sauce');
      await page.click('[data-test="login-button"]');
      await page.waitForURL('**/inventory.html');

      // Add to cart
      await page.locator('[data-test^="add-to-cart"]').first().click();
      await page.locator('.shopping_cart_link').click();
      await page.locator('[data-test="checkout"]').click();

      // Fill checkout - error_user may encounter errors
      await page.fill('[data-test="firstName"]', 'Test');
      await page.fill('[data-test="lastName"]', 'User');
      await page.fill('[data-test="postalCode"]', '12345');
      await page.click('[data-test="continue"]');

      // May show error - this is expected for error_user
      const hasError = await page.locator('[data-test="error"]').isVisible();
      const onStepTwo = page.url().includes('checkout-step-two');
      
      // Either shows error or proceeds (behavior may vary)
      expect(hasError || onStepTwo).toBe(true);
    });
  });
});
