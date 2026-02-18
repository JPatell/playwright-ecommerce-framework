const fs = require('fs');
const path = require('path');

/**
 * Global Setup
 * Runs once before all tests
 * Sets up Allure environment properties
 */
module.exports = async () => {
  // Ensure allure-results directory exists
  const allureDir = path.join(process.cwd(), 'allure-results');
  if (!fs.existsSync(allureDir)) {
    fs.mkdirSync(allureDir, { recursive: true });
  }

  // Write environment properties for Allure report
  // CUSTOMIZE THESE VALUES WITH YOUR DETAILS
  const envContent = `
Browser=Chromium, Firefox, WebKit
Framework=Playwright 1.42.1
Node.js=${process.version}
Application=SauceDemo
Author=Your Name
Environment=Production
Base.URL=https://www.saucedemo.com
OS=${process.platform}
`.trim();

  fs.writeFileSync(
    path.join(allureDir, 'environment.properties'),
    envContent
  );

  console.log('✓ Allure environment properties created');
};
