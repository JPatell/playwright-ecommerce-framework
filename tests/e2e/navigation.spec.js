const { test, expect } = require('../../src/fixtures');
const { AllureHelper } = require('../../src/utils');

/**
 * Navigation & Sidebar Test Suite
 * Tests for site navigation and sidebar menu
 */
test.describe('Navigation & Sidebar @regression', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory.html');
  });

  test.describe('Header Navigation', () => {
    test('should display header on all pages @smoke', async ({ page, header }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Header');

      expect(await header.verifyHeaderElements()).toBe(true);
      
      // Navigate to cart
      await header.clickCart();
      expect(await header.verifyHeaderElements()).toBe(true);
    });

    test('should display correct logo text', async ({ header }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Header');

      const logoText = await header.getLogoText();
      expect(logoText).toBe('Swag Labs');
    });

    test('should navigate to cart from header', async ({ page, header }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Header');

      await header.clickCart();
      await expect(page).toHaveURL(/cart/);
    });

    test('should show cart badge count', async ({ inventoryPage, header }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Cart Badge');

      expect(await header.getCartBadgeCount()).toBe(0);
      
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      expect(await header.getCartBadgeCount()).toBe(1);
      
      await inventoryPage.addProductToCart('Sauce Labs Bike Light');
      expect(await header.getCartBadgeCount()).toBe(2);
    });

    test('should hide cart badge when cart is empty', async ({ header }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Cart Badge');

      expect(await header.isCartBadgeVisible()).toBe(false);
    });
  });

  test.describe('Sidebar Menu', () => {
    test('should open sidebar menu @smoke', async ({ sidebar }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Sidebar');

      await sidebar.open();
      expect(await sidebar.isOpen()).toBe(true);
    });

    test('should close sidebar menu', async ({ sidebar }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Sidebar');

      await sidebar.open();
      await sidebar.close();
      expect(await sidebar.isOpen()).toBe(false);
    });

    test('should display all menu items', async ({ sidebar }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Sidebar');

      expect(await sidebar.verifyMenuItems()).toBe(true);
    });

    test('should navigate to All Items page', async ({ page, sidebar }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Sidebar Links');

      // Navigate away first
      await page.goto('/cart.html');
      
      await sidebar.goToAllItems();
      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('should navigate to About page', async ({ page, sidebar }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Sidebar Links');

      await sidebar.goToAbout();
      await expect(page).toHaveURL(/saucelabs\.com/);
    });

    test('should logout successfully @smoke', async ({ page, sidebar }) => {
      AllureHelper.severity('blocker');
      AllureHelper.feature('Authentication');
      AllureHelper.story('Logout');

      await sidebar.logout();
      await expect(page).toHaveURL(/.*saucedemo\.com\/?$/);
      await expect(page.locator('[data-test="login-button"]')).toBeVisible();
    });

    test('should reset app state', async ({ inventoryPage, sidebar }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Reset App');

      // Add items to cart
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.addProductToCart('Sauce Labs Bike Light');
      expect(await inventoryPage.getCartItemCount()).toBe(2);

      // Reset app state
      await sidebar.resetAppState();

      // Cart should be cleared
      expect(await inventoryPage.getCartItemCount()).toBe(0);
    });
  });

  test.describe('Page Titles', () => {
    test('should display correct title on inventory page', async ({ header }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Page Titles');

      const title = await header.getPageTitle();
      expect(title).toBe('Products');
    });

    test('should display correct title on cart page', async ({ page, header }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Page Titles');

      await page.goto('/cart.html');
      const title = await header.getPageTitle();
      expect(title).toBe('Your Cart');
    });

    test('should display correct title on checkout step one', async ({ 
      page, 
      inventoryPage, 
      cartPage,
      header 
    }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Page Titles');

      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();

      const title = await header.getPageTitle();
      expect(title).toBe('Checkout: Your Information');
    });
  });

  test.describe('Browser Navigation', () => {
    test('should handle browser back button', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Browser Navigation');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      await page.goBack();

      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('should handle browser forward button', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Browser Navigation');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      await page.goBack();
      await page.goForward();

      await expect(page).toHaveURL(/inventory-item/);
    });

    test('should handle page refresh', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Navigation');
      AllureHelper.story('Browser Navigation');

      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await page.reload();

      // Cart should persist after refresh
      expect(await inventoryPage.getCartItemCount()).toBe(1);
    });
  });

  test.describe('Protected Routes', () => {
    test('should redirect to login when accessing inventory without auth', async ({ browser }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Security');
      AllureHelper.story('Protected Routes');

      // Create new context without saved auth
      const context = await browser.newContext();
      const page = await context.newPage();

      await page.goto('https://www.saucedemo.com/inventory.html');
      
      // Wait for page to settle
      await page.waitForLoadState('networkidle');

      // Should be redirected to login (URL ends with saucedemo.com or saucedemo.com/)
      const url = page.url();
      expect(url).toMatch(/saucedemo\.com\/?$/);
      
      // Should show error message about being locked out
      await expect(page.locator('[data-test="error"]')).toBeVisible({ timeout: 5000 });

      await context.close();
    });

    test('should redirect to login when accessing cart without auth', async ({ browser }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Security');
      AllureHelper.story('Protected Routes');

      const context = await browser.newContext();
      const page = await context.newPage();

      await page.goto('https://www.saucedemo.com/cart.html');
      
      // Wait for page to settle
      await page.waitForLoadState('networkidle');

      // Should be redirected to login
      const url = page.url();
      expect(url).toMatch(/saucedemo\.com\/?$/);
      
      await expect(page.locator('[data-test="error"]')).toBeVisible({ timeout: 5000 });

      await context.close();
    });
  });
});
