const { test, expect } = require('@playwright/test');
const { LoginPage, InventoryPage, CartPage } = require('../../src/pages');

/**
 * Visual Regression Test Suite
 * Screenshot-based visual comparison tests
 */
test.describe('Visual Regression Tests @visual', () => {
  
  test.describe('Login Page', () => {
    test('login page should match baseline', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();

      await expect(page).toHaveScreenshot('login-page.png', {
        maxDiffPixels: 100,
      });
    });

    test('login error state should match baseline', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login('invalid_user', 'invalid_pass');

      await expect(page).toHaveScreenshot('login-error.png', {
        maxDiffPixels: 100,
      });
    });
  });

  test.describe('Inventory Page', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
    });

    test('inventory page should match baseline', async ({ page }) => {
      // Wait for images to load
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('inventory-page.png', {
        maxDiffPixels: 200,
        animations: 'disabled',
      });
    });

    test('inventory page sorted by price high to low', async ({ page }) => {
      const inventoryPage = new InventoryPage(page);
      await inventoryPage.sortByPriceHighToLow();
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('inventory-sorted-price-desc.png', {
        maxDiffPixels: 200,
      });
    });

    test('product card with item in cart', async ({ page }) => {
      const inventoryPage = new InventoryPage(page);
      await inventoryPage.addProductToCart('Sauce Labs Backpack');

      // Screenshot just the first product card
      const productCard = page.locator('.inventory_item').first();
      await expect(productCard).toHaveScreenshot('product-card-in-cart.png', {
        maxDiffPixels: 50,
      });
    });
  });

  test.describe('Cart Page', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
    });

    test('empty cart should match baseline', async ({ page }) => {
      const inventoryPage = new InventoryPage(page);
      await inventoryPage.goToCart();

      await expect(page).toHaveScreenshot('cart-empty.png', {
        maxDiffPixels: 100,
      });
    });

    test('cart with items should match baseline', async ({ page }) => {
      const inventoryPage = new InventoryPage(page);
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.addProductToCart('Sauce Labs Bike Light');
      await inventoryPage.goToCart();

      await expect(page).toHaveScreenshot('cart-with-items.png', {
        maxDiffPixels: 150,
      });
    });
  });

  test.describe('Checkout Pages', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');

      const inventoryPage = new InventoryPage(page);
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.goToCart();

      const cartPage = new CartPage(page);
      await cartPage.proceedToCheckout();
    });

    test('checkout step one should match baseline', async ({ page }) => {
      await expect(page).toHaveScreenshot('checkout-step-one.png', {
        maxDiffPixels: 100,
      });
    });

    test('checkout step one with validation errors', async ({ page }) => {
      await page.click('[data-test="continue"]');

      await expect(page).toHaveScreenshot('checkout-step-one-error.png', {
        maxDiffPixels: 100,
      });
    });

    test('checkout step two should match baseline', async ({ page }) => {
      await page.fill('[data-test="firstName"]', 'John');
      await page.fill('[data-test="lastName"]', 'Doe');
      await page.fill('[data-test="postalCode"]', '12345');
      await page.click('[data-test="continue"]');

      await expect(page).toHaveScreenshot('checkout-step-two.png', {
        maxDiffPixels: 150,
      });
    });

    test('checkout complete should match baseline', async ({ page }) => {
      await page.fill('[data-test="firstName"]', 'John');
      await page.fill('[data-test="lastName"]', 'Doe');
      await page.fill('[data-test="postalCode"]', '12345');
      await page.click('[data-test="continue"]');
      await page.click('[data-test="finish"]');

      await expect(page).toHaveScreenshot('checkout-complete.png', {
        maxDiffPixels: 100,
      });
    });
  });

  test.describe('Responsive Design', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
    });

    test('inventory page on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('inventory-tablet.png', {
        maxDiffPixels: 200,
      });
    });

    test('inventory page on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('inventory-mobile.png', {
        maxDiffPixels: 200,
      });
    });
  });

  test.describe('Component Screenshots', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
    });

    test('header component should match baseline', async ({ page }) => {
      const header = page.locator('.header_container');
      await expect(header).toHaveScreenshot('header-component.png', {
        maxDiffPixels: 50,
      });
    });

    test('sidebar menu should match baseline', async ({ page }) => {
      await page.click('#react-burger-menu-btn');
      await page.waitForSelector('.bm-menu', { state: 'visible' });

      const sidebar = page.locator('.bm-menu-wrap');
      await expect(sidebar).toHaveScreenshot('sidebar-menu.png', {
        maxDiffPixels: 50,
      });
    });

    test('product sort dropdown should match baseline', async ({ page }) => {
      const sortContainer = page.locator('.product_sort_container');
      await expect(sortContainer).toHaveScreenshot('sort-dropdown.png', {
        maxDiffPixels: 30,
      });
    });
  });
});
