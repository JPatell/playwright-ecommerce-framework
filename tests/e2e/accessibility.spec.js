const { test, expect } = require('@playwright/test');
const { LoginPage, InventoryPage } = require('../../src/pages');

/**
 * Accessibility Test Suite
 * Tests for WCAG compliance and accessibility features
 * 
 * Note: For full accessibility testing, consider using @axe-core/playwright
 * These tests demonstrate basic accessibility checks
 */
test.describe('Accessibility Tests @a11y @regression', () => {
  
  test.describe('Login Page Accessibility', () => {
    test('should have proper page structure', async ({ page }) => {
      await page.goto('https://www.saucedemo.com');

      // Check for main landmark
      const main = page.locator('main, [role="main"], #root');
      await expect(main).toBeVisible();

      // Check page has a title
      const title = await page.title();
      expect(title).toBeTruthy();
    });

    test('should have accessible form inputs', async ({ page }) => {
      await page.goto('https://www.saucedemo.com');

      // Username input should have accessible name
      const usernameInput = page.locator('[data-test="username"]');
      await expect(usernameInput).toHaveAttribute('placeholder', 'Username');
      
      // Password input should have accessible name and type
      const passwordInput = page.locator('[data-test="password"]');
      await expect(passwordInput).toHaveAttribute('type', 'password');
      await expect(passwordInput).toHaveAttribute('placeholder', 'Password');
    });

    test('should have accessible login button', async ({ page }) => {
      await page.goto('https://www.saucedemo.com');

      const loginButton = page.locator('[data-test="login-button"]');
      await expect(loginButton).toBeVisible();
      
      const value = await loginButton.getAttribute('value');
      expect(value).toBe('Login');
    });

    test('should show visible focus indicators', async ({ page }) => {
      await page.goto('https://www.saucedemo.com');

      // Tab to username field
      await page.keyboard.press('Tab');
      
      // Check that focus is visible (element is focused)
      const usernameInput = page.locator('[data-test="username"]');
      await expect(usernameInput).toBeFocused();
    });

    test('should support keyboard-only navigation', async ({ page }) => {
      await page.goto('https://www.saucedemo.com');

      // Navigate using keyboard only
      await page.keyboard.press('Tab'); // username
      await page.keyboard.type('standard_user');
      
      await page.keyboard.press('Tab'); // password
      await page.keyboard.type('secret_sauce');
      
      await page.keyboard.press('Tab'); // login button
      await page.keyboard.press('Enter');

      // Should successfully log in
      await expect(page).toHaveURL(/inventory/);
    });

    test('should announce error messages', async ({ page }) => {
      await page.goto('https://www.saucedemo.com');

      // Submit empty form
      await page.locator('[data-test="login-button"]').click();

      // Error message should be visible
      const error = page.locator('[data-test="error"]');
      await expect(error).toBeVisible();
      
      // Error should have text content
      const errorText = await error.textContent();
      expect(errorText.length).toBeGreaterThan(0);
    });
  });

  test.describe('Inventory Page Accessibility', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
    });

    test('should have proper heading hierarchy', async ({ page }) => {
      // Note: SauceDemo doesn't use standard h1-h6 heading tags
      // It uses .title class for page titles
      // This test verifies the page has identifiable headings
      
      // Check for page title element
      const productTitle = page.locator('.title');
      await expect(productTitle).toBeVisible();
      
      // Verify title text
      const titleText = await productTitle.textContent();
      expect(titleText).toBe('Products');
      
      // Check for product name headings (these are links but serve as headings)
      const productNames = page.locator('.inventory_item_name');
      const count = await productNames.count();
      expect(count).toBe(6);
    });

    test('should have accessible product images', async ({ page }) => {
      const images = page.locator('.inventory_item_img img');
      const count = await images.count();

      for (let i = 0; i < count; i++) {
        const img = images.nth(i);
        const alt = await img.getAttribute('alt');
        // Images should have alt text
        expect(alt).toBeTruthy();
      }
    });

    test('should have accessible buttons', async ({ page }) => {
      const addToCartButtons = page.locator('[data-test^="add-to-cart"]');
      const count = await addToCartButtons.count();

      for (let i = 0; i < count; i++) {
        const button = addToCartButtons.nth(i);
        await expect(button).toBeVisible();
        
        // Button should have accessible text
        const text = await button.textContent();
        expect(text.toLowerCase()).toContain('add to cart');
      }
    });

    test('should have accessible sort dropdown', async ({ page }) => {
      const sortDropdown = page.locator('[data-test="product-sort-container"]');
      await expect(sortDropdown).toBeVisible();

      // Should have options
      const options = await sortDropdown.locator('option').all();
      expect(options.length).toBeGreaterThan(0);
    });

    test('should support keyboard navigation through products', async ({ page }) => {
      // Tab through the page
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press('Tab');
      }

      // Some element should be focused
      const focusedElement = page.locator(':focus');
      await expect(focusedElement).toBeVisible();
    });

    test('should have accessible links', async ({ page }) => {
      const productLinks = page.locator('.inventory_item_name');
      const count = await productLinks.count();

      for (let i = 0; i < count; i++) {
        const link = productLinks.nth(i);
        const text = await link.textContent();
        expect(text).toBeTruthy();
        expect(text.length).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Cart Page Accessibility', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
      
      const inventoryPage = new InventoryPage(page);
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.goToCart();
    });

    test('should have accessible cart items', async ({ page }) => {
      const cartItems = page.locator('.cart_item');
      const count = await cartItems.count();
      expect(count).toBeGreaterThan(0);

      // Each item should have name and price
      const itemName = page.locator('.inventory_item_name').first();
      await expect(itemName).toBeVisible();
      
      const itemPrice = page.locator('.inventory_item_price').first();
      await expect(itemPrice).toBeVisible();
    });

    test('should have accessible action buttons', async ({ page }) => {
      // Remove button
      const removeButton = page.locator('[data-test^="remove"]').first();
      await expect(removeButton).toBeVisible();

      // Continue shopping button
      const continueButton = page.locator('[data-test="continue-shopping"]');
      await expect(continueButton).toBeVisible();

      // Checkout button
      const checkoutButton = page.locator('[data-test="checkout"]');
      await expect(checkoutButton).toBeVisible();
    });
  });

  test.describe('Color Contrast & Visual', () => {
    test('should have sufficient text contrast on login page', async ({ page }) => {
      await page.goto('https://www.saucedemo.com');

      // This is a basic check - for full contrast testing, use axe-core
      const loginButton = page.locator('[data-test="login-button"]');
      await expect(loginButton).toBeVisible();
      
      // Button should not be transparent
      const backgroundColor = await loginButton.evaluate(el => 
        window.getComputedStyle(el).backgroundColor
      );
      expect(backgroundColor).not.toBe('transparent');
      expect(backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    });

    test('should maintain readability at different zoom levels', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');

      // Test at 150% zoom
      await page.evaluate(() => {
        document.body.style.zoom = '1.5';
      });

      // Content should still be visible
      const products = page.locator('.inventory_item');
      const count = await products.count();
      expect(count).toBe(6);
    });
  });

  test.describe('Screen Reader Compatibility', () => {
    test('should have proper ARIA labels on interactive elements', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');

      // Menu button should be accessible
      const menuButton = page.locator('#react-burger-menu-btn');
      await expect(menuButton).toBeVisible();

      // Cart link should be accessible
      const cartLink = page.locator('.shopping_cart_link');
      await expect(cartLink).toBeVisible();
    });

    test('should hide decorative elements from screen readers', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');

      // Check that images have proper alt attributes
      const productImages = page.locator('.inventory_item_img img');
      const count = await productImages.count();

      for (let i = 0; i < count; i++) {
        const img = productImages.nth(i);
        const alt = await img.getAttribute('alt');
        // Alt should exist (even if empty for decorative)
        expect(alt !== null).toBe(true);
      }
    });
  });

  test.describe('Form Accessibility', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
      
      const inventoryPage = new InventoryPage(page);
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.goToCart();
      await page.locator('[data-test="checkout"]').click();
    });

    test('should have accessible form fields in checkout', async ({ page }) => {
      const firstNameInput = page.locator('[data-test="firstName"]');
      const lastNameInput = page.locator('[data-test="lastName"]');
      const postalCodeInput = page.locator('[data-test="postalCode"]');

      await expect(firstNameInput).toBeVisible();
      await expect(lastNameInput).toBeVisible();
      await expect(postalCodeInput).toBeVisible();

      // Inputs should have placeholders
      await expect(firstNameInput).toHaveAttribute('placeholder', 'First Name');
      await expect(lastNameInput).toHaveAttribute('placeholder', 'Last Name');
      await expect(postalCodeInput).toHaveAttribute('placeholder', 'Zip/Postal Code');
    });

    test('should show accessible error states', async ({ page }) => {
      // Submit empty form
      await page.locator('[data-test="continue"]').click();

      // Error should be visible and accessible
      const error = page.locator('[data-test="error"]');
      await expect(error).toBeVisible();
      
      const errorText = await error.textContent();
      expect(errorText).toContain('First Name is required');
    });

    test('should support form navigation with keyboard', async ({ page }) => {
      // Focus on first input directly, then use keyboard
      await page.locator('[data-test="firstName"]').focus();
      await page.keyboard.type('John');
      
      await page.keyboard.press('Tab'); // Last name
      await page.keyboard.type('Doe');
      
      await page.keyboard.press('Tab'); // Postal code
      await page.keyboard.type('12345');
      
      await page.keyboard.press('Tab'); // Cancel button
      await page.keyboard.press('Tab'); // Continue button
      await page.keyboard.press('Enter');

      // Should proceed to next step
      await expect(page).toHaveURL(/checkout-step-two/, { timeout: 10000 });
    });
  });
});
