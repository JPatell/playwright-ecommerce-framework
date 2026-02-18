const base = require('@playwright/test');
const { LoginPage, InventoryPage, CartPage, CheckoutPage } = require('../pages');
const { HeaderComponent, SidebarComponent, ProductCardComponent } = require('../components');
const { ApiClient } = require('../api/api-client');

/**
 * Extended test fixtures with page objects and components
 * 
 * This custom fixture provides:
 * - Pre-instantiated page objects
 * - Pre-instantiated components
 * - API client for hybrid testing
 * - Helper methods for common operations
 */
const test = base.test.extend({
  // Page Objects
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  inventoryPage: async ({ page }, use) => {
    const inventoryPage = new InventoryPage(page);
    await use(inventoryPage);
  },

  cartPage: async ({ page }, use) => {
    const cartPage = new CartPage(page);
    await use(cartPage);
  },

  checkoutPage: async ({ page }, use) => {
    const checkoutPage = new CheckoutPage(page);
    await use(checkoutPage);
  },

  // Components
  header: async ({ page }, use) => {
    const header = new HeaderComponent(page);
    await use(header);
  },

  sidebar: async ({ page }, use) => {
    const sidebar = new SidebarComponent(page);
    await use(sidebar);
  },

  productCard: async ({ page }, use) => {
    const productCard = new ProductCardComponent(page);
    await use(productCard);
  },

  // API Client
  apiClient: async ({ request }, use) => {
    const apiClient = new ApiClient(request);
    await use(apiClient);
  },

  // Helper fixture: Authenticated page
  // Automatically logs in before test
  authenticatedPage: async ({ page, loginPage }, use) => {
    await loginPage.goto();
    await loginPage.loginAsStandardUser();
    await page.waitForURL('**/inventory.html');
    await use(page);
  },

  // Helper fixture: Cart with items
  // Sets up cart with specified products
  cartWithItems: async ({ page, loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.loginAsStandardUser();
    await page.waitForURL('**/inventory.html');
    
    // Add default items to cart
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.addProductToCart('Sauce Labs Bike Light');
    
    await use({
      page,
      inventoryPage,
      products: ['Sauce Labs Backpack', 'Sauce Labs Bike Light'],
    });
  },
});

// Re-export expect for convenience
const { expect } = base;

module.exports = { test, expect };
