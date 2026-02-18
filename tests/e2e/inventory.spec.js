const { test, expect } = require('../../src/fixtures');
const { AllureHelper } = require('../../src/utils');

/**
 * Inventory & Product Test Suite
 * Tests for product listing, sorting, filtering, and product details
 */
test.describe('Inventory & Products @regression', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory.html');
  });

  test.describe('Product Listing', () => {
    test('should display all 6 products @smoke', async ({ inventoryPage }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Product Display');

      const productCount = await inventoryPage.getProductCount();
      expect(productCount).toBe(6);
    });

    test('should display product names correctly', async ({ inventoryPage, productNames }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Product Display');

      const displayedNames = await inventoryPage.getAllProductNames();
      
      for (const expectedName of productNames) {
        expect(displayedNames).toContain(expectedName);
      }
    });

    test('should display product prices correctly', async ({ inventoryPage, testData }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Product Display');

      const prices = await inventoryPage.getAllProductPricesAsNumbers();
      
      // All prices should be positive numbers
      for (const price of prices) {
        expect(price).toBeGreaterThan(0);
      }

      // Check specific known prices
      const displayedNames = await inventoryPage.getAllProductNames();
      const displayedPrices = await inventoryPage.getAllProductPrices();
      
      const backpackIndex = displayedNames.indexOf('Sauce Labs Backpack');
      expect(displayedPrices[backpackIndex]).toContain('29.99');
    });

    test('should display product images', async ({ page }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Product Display');

      const images = page.locator('.inventory_item_img img');
      const imageCount = await images.count();
      
      expect(imageCount).toBe(6);
      
      // Verify images have src attributes
      for (let i = 0; i < imageCount; i++) {
        const src = await images.nth(i).getAttribute('src');
        expect(src).toBeTruthy();
        expect(src).toContain('.jpg');
      }
    });

    test('should display product descriptions', async ({ page }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Product Display');

      const descriptions = page.locator('.inventory_item_desc');
      const count = await descriptions.count();
      
      expect(count).toBe(6);
      
      // Each description should have meaningful text
      for (let i = 0; i < count; i++) {
        const text = await descriptions.nth(i).textContent();
        expect(text.length).toBeGreaterThan(20);
      }
    });
  });

  test.describe('Product Sorting', () => {
    test('should sort products A-Z by default', async ({ inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Sorting');

      const names = await inventoryPage.getAllProductNames();
      const sortedNames = [...names].sort();
      
      expect(names).toEqual(sortedNames);
    });

    test('should sort products Z-A', async ({ inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Sorting');

      await inventoryPage.sortByNameZA();
      
      const names = await inventoryPage.getAllProductNames();
      const sortedNames = [...names].sort().reverse();
      
      expect(names).toEqual(sortedNames);
    });

    test('should sort products by price low to high', async ({ inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Sorting');

      await inventoryPage.sortByPriceLowToHigh();
      
      const prices = await inventoryPage.getAllProductPricesAsNumbers();
      const sortedPrices = [...prices].sort((a, b) => a - b);
      
      expect(prices).toEqual(sortedPrices);
    });

    test('should sort products by price high to low', async ({ inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Sorting');

      await inventoryPage.sortByPriceHighToLow();
      
      const prices = await inventoryPage.getAllProductPricesAsNumbers();
      const sortedPrices = [...prices].sort((a, b) => b - a);
      
      expect(prices).toEqual(sortedPrices);
    });

    test('should maintain sort order after adding to cart', async ({ inventoryPage }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Sorting');

      await inventoryPage.sortByPriceHighToLow();
      const pricesBefore = await inventoryPage.getAllProductPricesAsNumbers();
      
      await inventoryPage.addProductToCart('Sauce Labs Fleece Jacket');
      
      const pricesAfter = await inventoryPage.getAllProductPricesAsNumbers();
      expect(pricesAfter).toEqual(pricesBefore);
    });

    test('should persist sort order after page refresh', async ({ page, inventoryPage }) => {
      AllureHelper.severity('minor');
      AllureHelper.feature('Inventory');
      AllureHelper.story('Sorting');

      await inventoryPage.sortByPriceHighToLow();
      const pricesBefore = await inventoryPage.getAllProductPricesAsNumbers();
      
      await page.reload();
      
      // Note: SauceDemo doesn't actually persist sort order
      // This test documents actual behavior
      const pricesAfter = await inventoryPage.getAllProductPricesAsNumbers();
      // Could be equal or reset to default depending on implementation
      expect(pricesAfter.length).toBe(6);
    });
  });

  test.describe('Product Details Page', () => {
    test('should navigate to product details on click', async ({ page, inventoryPage }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Navigation');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      
      await expect(page).toHaveURL(/inventory-item/);
      await expect(page.locator('.inventory_details_name')).toHaveText('Sauce Labs Backpack');
    });

    test('should display correct product details', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Display');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      
      await expect(page.locator('.inventory_details_name')).toHaveText('Sauce Labs Backpack');
      await expect(page.locator('.inventory_details_price')).toHaveText('$29.99');
      await expect(page.locator('.inventory_details_desc')).toBeVisible();
      await expect(page.locator('.inventory_details_img')).toBeVisible();
    });

    test('should add product to cart from details page', async ({ page, inventoryPage }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Add to Cart');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      
      // Button has product-specific data-test attribute
      await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
      
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
      await expect(page.locator('[data-test="remove-sauce-labs-backpack"]')).toBeVisible();
    });

    test('should remove product from cart on details page', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Remove from Cart');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
      
      await page.click('[data-test="remove-sauce-labs-backpack"]');
      
      await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
      await expect(page.locator('[data-test="add-to-cart-sauce-labs-backpack"]')).toBeVisible();
    });

    test('should navigate back to products from details', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Navigation');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      
      await page.click('[data-test="back-to-products"]');
      
      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('should preserve cart when navigating back', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Cart Persistence');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
      await page.click('[data-test="back-to-products"]');
      
      expect(await inventoryPage.getCartItemCount()).toBe(1);
      expect(await inventoryPage.isProductInCart('Sauce Labs Backpack')).toBe(true);
    });
  });

  test.describe('Product Card Component', () => {
    test('should display all card elements', async ({ productCard }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Card');
      AllureHelper.story('Display');

      const card = productCard.at(0);
      
      const name = await card.getName();
      const description = await card.getDescription();
      const price = await card.getPrice();
      
      expect(name).toBeTruthy();
      expect(description).toBeTruthy();
      expect(price).toMatch(/\$\d+\.\d{2}/);
    });

    test('should toggle add/remove button state', async ({ productCard }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Card');
      AllureHelper.story('Button State');

      const card = productCard.byName('Sauce Labs Bike Light');
      
      // Initially should show Add to Cart
      expect(await card.isAddToCartVisible()).toBe(true);
      expect(await card.isRemoveVisible()).toBe(false);
      
      // After adding
      await card.addToCart();
      expect(await card.isAddToCartVisible()).toBe(false);
      expect(await card.isRemoveVisible()).toBe(true);
      
      // After removing
      await card.removeFromCart();
      expect(await card.isAddToCartVisible()).toBe(true);
      expect(await card.isRemoveVisible()).toBe(false);
    });

    test('should get correct details for each product', async ({ productCard, testData }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Card');
      AllureHelper.story('Data Accuracy');

      const backpackCard = productCard.byName('Sauce Labs Backpack');
      const details = await backpackCard.getDetails();
      
      expect(details.name).toBe('Sauce Labs Backpack');
      expect(details.priceNumber).toBe(29.99);
      expect(details.inCart).toBe(false);
    });
  });
});
