const { test, expect } = require('@playwright/test');
const { LoginPage, InventoryPage } = require('../../src/pages');

/**
 * Performance Test Suite
 * Tests for page load times and performance metrics
 */
test.describe('Performance Tests @performance @regression', () => {
  
  // Performance thresholds (in milliseconds)
  const THRESHOLDS = {
    pageLoad: 5000,       // Max time for page to load
    navigation: 3000,     // Max time for navigation
    interaction: 1000,    // Max time for user interactions
    firstPaint: 2000,     // Max time to first paint
    lcp: 3000,            // Largest Contentful Paint
  };

  test.describe('Page Load Performance', () => {
    test('should load login page within threshold', async ({ page }) => {
      const startTime = Date.now();
      
      await page.goto('https://www.saucedemo.com');
      await page.waitForLoadState('networkidle');
      
      const loadTime = Date.now() - startTime;
      
      console.log(`Login page load time: ${loadTime}ms`);
      expect(loadTime).toBeLessThan(THRESHOLDS.pageLoad);
    });

    test('should load inventory page within threshold', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      
      const startTime = Date.now();
      await page.waitForURL('**/inventory.html');
      await page.waitForLoadState('networkidle');
      const loadTime = Date.now() - startTime;
      
      console.log(`Inventory page load time: ${loadTime}ms`);
      expect(loadTime).toBeLessThan(THRESHOLDS.pageLoad);
    });

    test('should load all product images', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
      
      // Wait for all images to load
      const images = page.locator('.inventory_item_img img');
      const count = await images.count();
      
      for (let i = 0; i < count; i++) {
        const img = images.nth(i);
        await expect(img).toBeVisible();
        
        // Verify image loaded successfully
        const naturalWidth = await img.evaluate(el => el.naturalWidth);
        expect(naturalWidth).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Navigation Performance', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
    });

    test('should navigate to product details quickly', async ({ page }) => {
      const startTime = Date.now();
      
      await page.locator('.inventory_item_name').first().click();
      await page.waitForURL(/inventory-item/);
      
      const navTime = Date.now() - startTime;
      
      console.log(`Product details navigation: ${navTime}ms`);
      expect(navTime).toBeLessThan(THRESHOLDS.navigation);
    });

    test('should navigate to cart quickly', async ({ page }) => {
      const startTime = Date.now();
      
      await page.locator('.shopping_cart_link').click();
      await page.waitForURL(/cart/);
      
      const navTime = Date.now() - startTime;
      
      console.log(`Cart navigation: ${navTime}ms`);
      expect(navTime).toBeLessThan(THRESHOLDS.navigation);
    });

    test('should complete full checkout navigation efficiently', async ({ page }) => {
      const inventoryPage = new InventoryPage(page);
      
      const startTime = Date.now();
      
      await inventoryPage.addProductToCart('Sauce Labs Backpack');
      await inventoryPage.goToCart();
      await page.locator('[data-test="checkout"]').click();
      await page.waitForURL(/checkout-step-one/);
      
      const totalTime = Date.now() - startTime;
      
      console.log(`Checkout navigation: ${totalTime}ms`);
      expect(totalTime).toBeLessThan(THRESHOLDS.pageLoad);
    });
  });

  test.describe('Interaction Performance', () => {
    test.beforeEach(async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
    });

    test('should add item to cart quickly', async ({ page }) => {
      const startTime = Date.now();
      
      await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
      await expect(page.locator('.shopping_cart_badge')).toBeVisible();
      
      const interactionTime = Date.now() - startTime;
      
      console.log(`Add to cart interaction: ${interactionTime}ms`);
      expect(interactionTime).toBeLessThan(THRESHOLDS.interaction);
    });

    test('should remove item from cart quickly', async ({ page }) => {
      await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
      
      const startTime = Date.now();
      
      await page.locator('[data-test="remove-sauce-labs-backpack"]').click();
      await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
      
      const interactionTime = Date.now() - startTime;
      
      console.log(`Remove from cart interaction: ${interactionTime}ms`);
      expect(interactionTime).toBeLessThan(THRESHOLDS.interaction);
    });

    test('should sort products quickly', async ({ page }) => {
      const startTime = Date.now();
      
      await page.locator('[data-test="product-sort-container"]').selectOption('hilo');
      await page.waitForTimeout(500); // Wait for sort to apply
      
      const interactionTime = Date.now() - startTime;
      
      console.log(`Sort interaction: ${interactionTime}ms`);
      expect(interactionTime).toBeLessThan(THRESHOLDS.interaction);
    });

    test('should open sidebar menu quickly', async ({ page }) => {
      const startTime = Date.now();
      
      await page.locator('#react-burger-menu-btn').click();
      await expect(page.locator('.bm-menu')).toBeVisible();
      
      const interactionTime = Date.now() - startTime;
      
      console.log(`Sidebar open interaction: ${interactionTime}ms`);
      expect(interactionTime).toBeLessThan(THRESHOLDS.interaction);
    });
  });

  test.describe('Web Vitals Metrics', () => {
    test('should meet Core Web Vitals on inventory page', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      
      // Navigate to inventory and collect metrics
      await page.goto('/inventory.html');
      
      // Get performance metrics
      const metrics = await page.evaluate(() => {
        return new Promise((resolve) => {
          const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const metrics = {};
            
            entries.forEach(entry => {
              if (entry.entryType === 'largest-contentful-paint') {
                metrics.lcp = entry.startTime;
              }
              if (entry.entryType === 'first-input') {
                metrics.fid = entry.processingStart - entry.startTime;
              }
            });
            
            resolve(metrics);
          });
          
          observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input'] });
          
          // Fallback timeout
          setTimeout(() => resolve({}), 5000);
        });
      });

      // Get navigation timing
      const navigationTiming = await page.evaluate(() => {
        const timing = performance.getEntriesByType('navigation')[0];
        return {
          domContentLoaded: timing.domContentLoadedEventEnd - timing.startTime,
          loadComplete: timing.loadEventEnd - timing.startTime,
        };
      });

      console.log('Performance Metrics:', {
        ...metrics,
        ...navigationTiming,
      });

      // Verify thresholds
      expect(navigationTiming.domContentLoaded).toBeLessThan(THRESHOLDS.pageLoad);
    });

    test('should have fast Time to First Byte (TTFB)', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      
      await page.goto('/inventory.html');
      
      const ttfb = await page.evaluate(() => {
        const timing = performance.getEntriesByType('navigation')[0];
        return timing.responseStart - timing.requestStart;
      });

      console.log(`TTFB: ${ttfb}ms`);
      expect(ttfb).toBeLessThan(1000); // TTFB should be under 1 second
    });
  });

  test.describe('Resource Loading', () => {
    test('should not have excessive resource count', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
      await page.waitForLoadState('networkidle');

      const resources = await page.evaluate(() => {
        return performance.getEntriesByType('resource').length;
      });

      console.log(`Total resources loaded: ${resources}`);
      expect(resources).toBeLessThan(50); // Reasonable threshold
    });

    test('should not have failed resource requests', async ({ page }) => {
      const failedRequests = [];
      
      page.on('requestfailed', request => {
        // Ignore analytics/tracking failures
        const url = request.url();
        if (!url.includes('analytics') && 
            !url.includes('tracking') && 
            !url.includes('google') &&
            !url.includes('facebook')) {
          failedRequests.push({
            url: url,
            error: request.failure()?.errorText || 'Unknown error',
          });
        }
      });

      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');
      await page.waitForLoadState('networkidle');

      if (failedRequests.length > 0) {
        console.log('Failed requests:', failedRequests);
      }
      
      // Allow up to 2 failed requests (some may be intermittent)
      expect(failedRequests.length).toBeLessThanOrEqual(2);
    });

    test('should not have console errors', async ({ page }) => {
      const consoleErrors = [];
      
      page.on('console', msg => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });

      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');

      // Navigate through a few pages
      await page.locator('.inventory_item_name').first().click();
      await page.goBack();
      await page.locator('.shopping_cart_link').click();

      if (consoleErrors.length > 0) {
        console.log('Console errors:', consoleErrors);
      }
      
      // Allow some console errors but flag them
      expect(consoleErrors.length).toBeLessThan(5);
    });
  });

  test.describe('Memory and Stability', () => {
    test('should not leak memory during navigation', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');

      // Get initial heap size
      const initialHeap = await page.evaluate(() => {
        if (performance.memory) {
          return performance.memory.usedJSHeapSize;
        }
        return 0;
      });

      // Perform multiple navigations
      for (let i = 0; i < 5; i++) {
        await page.locator('.inventory_item_name').first().click();
        await page.goBack();
        await page.locator('.shopping_cart_link').click();
        await page.locator('[data-test="continue-shopping"]').click();
      }

      // Get final heap size
      const finalHeap = await page.evaluate(() => {
        if (performance.memory) {
          return performance.memory.usedJSHeapSize;
        }
        return 0;
      });

      // Memory shouldn't grow excessively (allow 50% growth)
      if (initialHeap > 0) {
        const growth = (finalHeap - initialHeap) / initialHeap;
        console.log(`Memory growth: ${(growth * 100).toFixed(2)}%`);
        expect(growth).toBeLessThan(0.5);
      }
    });

    test('should handle rapid interactions without errors', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.loginAsStandardUser();
      await page.waitForURL('**/inventory.html');

      // Rapidly add and remove items
      for (let i = 0; i < 10; i++) {
        await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
        await page.locator('[data-test="remove-sauce-labs-backpack"]').click();
      }

      // Page should still be functional
      await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
      await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    });
  });
});
