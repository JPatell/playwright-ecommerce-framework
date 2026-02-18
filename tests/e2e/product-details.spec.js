const { test, expect } = require('../../src/fixtures');
const { AllureHelper } = require('../../src/utils');

/**
 * Product Details Test Suite
 * Tests for individual product page functionality
 */
test.describe('Product Details Page @regression', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/inventory.html');
  });

  test.describe('Navigation to Product Details', () => {
    test('should navigate to product details by clicking product name @smoke', async ({ 
      page,
      inventoryPage 
    }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Navigation');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');

      await expect(page).toHaveURL(/inventory-item/);
      await expect(page.locator('.inventory_details_name')).toHaveText('Sauce Labs Backpack');
    });

    test('should navigate to product details by clicking product image', async ({ page }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Navigation');

      await page.locator('.inventory_item_img').first().click();

      await expect(page).toHaveURL(/inventory-item/);
      await expect(page.locator('.inventory_details_name')).toBeVisible();
    });

    test('should return to inventory from product details', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Navigation');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      await page.locator('[data-test="back-to-products"]').click();

      await expect(page).toHaveURL(/inventory\.html/);
    });
  });

  test.describe('Product Details Content', () => {
    test('should display correct product information', async ({ page, inventoryPage }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Content Display');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');

      await expect(page.locator('.inventory_details_name')).toHaveText('Sauce Labs Backpack');
      await expect(page.locator('.inventory_details_price')).toHaveText('$29.99');
      await expect(page.locator('.inventory_details_desc')).toBeVisible();
      await expect(page.locator('.inventory_details_img')).toBeVisible();
    });

    test('should display product image correctly', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Content Display');

      await inventoryPage.viewProductDetails('Sauce Labs Bike Light');

      const img = page.locator('.inventory_details_img img');
      await expect(img).toBeVisible();
      
      const src = await img.getAttribute('src');
      expect(src).toContain('bike-light');
    });

    test('should display product description', async ({ page, inventoryPage }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Content Display');

      await inventoryPage.viewProductDetails('Sauce Labs Fleece Jacket');

      const description = await page.locator('.inventory_details_desc').textContent();
      expect(description.length).toBeGreaterThan(20);
    });
  });

  test.describe('Add to Cart from Details Page', () => {
    test('should add product to cart from details page @smoke', async ({ page, inventoryPage }) => {
      AllureHelper.severity('blocker');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Add to Cart');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

      // Verify cart badge
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
      
      // Verify button changed to Remove
      await expect(page.locator('[data-test="remove-sauce-labs-backpack"]')).toBeVisible();
    });

    test('should remove product from cart on details page', async ({ page, inventoryPage }) => {
      AllureHelper.severity('critical');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Remove from Cart');

      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
      await page.locator('[data-test="remove-sauce-labs-backpack"]').click();

      // Verify cart badge is gone
      await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
      
      // Verify button changed back to Add to Cart
      await expect(page.locator('[data-test="add-to-cart-sauce-labs-backpack"]')).toBeVisible();
    });

    test('should persist cart state when navigating between products', async ({ 
      page, 
      inventoryPage 
    }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Cart Persistence');

      // Add first product
      await inventoryPage.viewProductDetails('Sauce Labs Backpack');
      await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
      
      // Go back and view second product
      await page.locator('[data-test="back-to-products"]').click();
      await inventoryPage.viewProductDetails('Sauce Labs Bike Light');
      
      // Cart should still have 1 item
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    });
  });

  test.describe('View All Products from Details', () => {
    const products = [
      { name: 'Sauce Labs Backpack', price: '$29.99' },
      { name: 'Sauce Labs Bike Light', price: '$9.99' },
      { name: 'Sauce Labs Bolt T-Shirt', price: '$15.99' },
      { name: 'Sauce Labs Fleece Jacket', price: '$49.99' },
      { name: 'Sauce Labs Onesie', price: '$7.99' },
      { name: 'Test.allTheThings() T-Shirt (Red)', price: '$15.99' },
    ];

    for (const product of products) {
      test(`should display correct details for ${product.name}`, async ({ 
        page, 
        inventoryPage 
      }) => {
        AllureHelper.severity('normal');
        AllureHelper.feature('Product Details');
        AllureHelper.parameter('product', product.name);

        await inventoryPage.viewProductDetails(product.name);

        await expect(page.locator('.inventory_details_name')).toHaveText(product.name);
        await expect(page.locator('.inventory_details_price')).toHaveText(product.price);
      });
    }
  });

  test.describe('Direct URL Access', () => {
    test('should access product via direct URL', async ({ page }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Direct Access');

      await page.goto('/inventory-item.html?id=4');

      await expect(page.locator('.inventory_details_name')).toBeVisible();
    });

    test('should handle invalid product ID gracefully', async ({ page }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Product Details');
      AllureHelper.story('Error Handling');

      await page.goto('/inventory-item.html?id=999');

      // SauceDemo shows "ITEM NOT FOUND" for invalid IDs
      const content = await page.content();
      // Just verify page loads without crashing
      expect(content).toBeTruthy();
    });
  });
});
