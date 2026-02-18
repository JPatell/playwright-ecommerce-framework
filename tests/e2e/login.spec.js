const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../src/pages');
const { AllureHelper } = require('../../src/utils');

/**
 * Login Test Suite
 * Tests for authentication functionality
 */
test.describe('Login Functionality @smoke @regression', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('should display login page correctly', async ({ page }) => {
    AllureHelper.severity('critical');
    AllureHelper.feature('Authentication');
    AllureHelper.story('Login Page Display');

    // Verify page elements
    await expect(page.locator('.login_logo')).toBeVisible();
    await expect(page.locator('[data-test="username"]')).toBeVisible();
    await expect(page.locator('[data-test="password"]')).toBeVisible();
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();
  });

  test('should login successfully with valid credentials @smoke', async ({ page }) => {
    AllureHelper.severity('blocker');
    AllureHelper.feature('Authentication');
    AllureHelper.story('Successful Login');

    await loginPage.login('standard_user', 'secret_sauce');

    // Verify redirect to inventory page
    await expect(page).toHaveURL(/inventory/);
    await expect(page.locator('.title')).toHaveText('Products');
  });

  test('should show error for locked out user', async ({ page }) => {
    AllureHelper.severity('critical');
    AllureHelper.feature('Authentication');
    AllureHelper.story('Locked User');

    await loginPage.loginAsLockedOutUser();

    // Verify error message
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toContain('locked out');
  });

  test('should show error for invalid username', async ({ page }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Authentication');
    AllureHelper.story('Invalid Credentials');

    await loginPage.login('invalid_user', 'secret_sauce');

    await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toContain('do not match');
  });

  test('should show error for invalid password', async ({ page }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Authentication');
    AllureHelper.story('Invalid Credentials');

    await loginPage.login('standard_user', 'wrong_password');

    await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toContain('do not match');
  });

  test('should show error for empty username', async ({ page }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Authentication');
    AllureHelper.story('Form Validation');

    await loginPage.login('', 'secret_sauce');

    await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toContain('Username is required');
  });

  test('should show error for empty password', async ({ page }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Authentication');
    AllureHelper.story('Form Validation');

    await loginPage.login('standard_user', '');

    await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toContain('Password is required');
  });

  test('should show error for empty credentials', async ({ page }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Authentication');
    AllureHelper.story('Form Validation');

    await loginPage.clickLogin();

    await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).toContain('Username is required');
  });

  test('should close error message when clicking X button', async ({ page }) => {
    AllureHelper.severity('minor');
    AllureHelper.feature('Authentication');
    AllureHelper.story('Error Handling');

    await loginPage.clickLogin();
    await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);

    await loginPage.closeError();
    await expect(loginPage.isErrorDisplayed()).resolves.toBe(false);
  });

  test('should clear form and login again after error', async ({ page }) => {
    AllureHelper.severity('normal');
    AllureHelper.feature('Authentication');
    AllureHelper.story('Error Recovery');

    // First attempt with wrong credentials
    await loginPage.login('invalid_user', 'wrong_password');
    await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);

    // Clear and try again with correct credentials
    await loginPage.clearForm();
    await loginPage.login('standard_user', 'secret_sauce');

    // Should succeed
    await expect(page).toHaveURL(/inventory/);
  });

  test.describe('Performance User Tests', () => {
    test('should eventually login with performance glitch user', async ({ page }) => {
      AllureHelper.severity('normal');
      AllureHelper.feature('Authentication');
      AllureHelper.story('Performance');

      // Increase timeout for this slow user
      test.setTimeout(30000);

      await loginPage.loginAsPerformanceGlitchUser();
      await expect(page).toHaveURL(/inventory/, { timeout: 20000 });
    });
  });

  test.describe('Data-Driven Login Tests', () => {
    const testCases = [
      { username: 'standard_user', password: 'secret_sauce', shouldPass: true },
      { username: 'problem_user', password: 'secret_sauce', shouldPass: true },
      { username: 'locked_out_user', password: 'secret_sauce', shouldPass: false },
    ];

    for (const { username, password, shouldPass } of testCases) {
      test(`login with ${username} should ${shouldPass ? 'succeed' : 'fail'}`, async ({ page }) => {
        await loginPage.login(username, password);

        if (shouldPass) {
          await expect(page).toHaveURL(/inventory/);
        } else {
          await expect(loginPage.isErrorDisplayed()).resolves.toBe(true);
        }
      });
    }
  });
});
