const { test: setup } = require('@playwright/test');
const { LoginPage } = require('../src/pages');

const authFile = 'playwright/.auth/user.json';

/**
 * Authentication Setup
 * Logs in once and saves the browser state for reuse in other tests
 */
setup('authenticate', async ({ page }) => {
  const loginPage = new LoginPage(page);
  
  // Navigate to login page
  await loginPage.goto();
  
  // Perform login
  await loginPage.loginAsStandardUser();
  
  // Wait for successful login
  await page.waitForURL('**/inventory.html');
  
  // Save signed-in state to file
  await page.context().storageState({ path: authFile });
});
