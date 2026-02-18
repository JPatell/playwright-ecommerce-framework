# 🎭 Playwright E-Commerce Test Framework

![CI Status](https://img.shields.io/github/actions/workflow/status/JPatell/playwright-ecommerce-framework/ci.yml?branch=main&label=CI)
![Playwright](https://img.shields.io/badge/Playwright-1.42.1-45ba4b)
![Node](https://img.shields.io/badge/Node.js-18+-339933)
![License](https://img.shields.io/badge/License-MIT-blue)

A production-ready, enterprise-grade Playwright testing framework demonstrating modern E2E testing best practices for e-commerce applications.

## 🎯 Overview

This framework provides a complete testing solution featuring:

- **Page Object Model** with reusable components
- **Custom Fixtures** for dependency injection and test setup
- **Hybrid API + UI Testing** patterns
- **Visual Regression Testing** with screenshot comparison
- **Data-Driven Tests** with external JSON data and Faker.js
- **Parallel Execution** across multiple browsers
- **Docker Support** for containerized test runs
- **CI/CD Integration** with GitHub Actions
- **Allure Reporting** with rich test insights

**Target Application:** [SauceDemo](https://www.saucedemo.com/) - A demo e-commerce site for testing

## 🏗️ Architecture

```
playwright-ecommerce-framework/
├── src/
│   ├── pages/              # Page Object classes
│   │   ├── base.page.js    # Abstract base with common methods
│   │   ├── login.page.js   # Login page interactions
│   │   ├── inventory.page.js
│   │   ├── cart.page.js
│   │   └── checkout.page.js
│   ├── components/         # Reusable UI components
│   │   ├── header.component.js
│   │   ├── product-card.component.js
│   │   └── sidebar.component.js
│   ├── fixtures/           # Custom Playwright fixtures
│   │   ├── base.fixture.js # Page objects & components
│   │   └── test-data.fixture.js # Data generators
│   ├── api/                # API client for hybrid tests
│   │   └── api-client.js
│   └── utils/              # Helper utilities
│       ├── test-data-generator.js
│       ├── screenshot-helper.js
│       └── allure-helper.js
├── tests/
│   ├── e2e/                # End-to-end tests
│   ├── visual/             # Visual regression tests
│   └── api/                # API tests
├── test-data/              # Test data files
├── .github/workflows/      # CI/CD pipelines
├── playwright.config.js    # Playwright configuration
├── Dockerfile              # Container configuration
└── docker-compose.yml      # Multi-container setup
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Docker (optional, for containerized runs)

### Local Setup

```bash
# Clone the repository
git clone https://github.com/JPatell/playwright-ecommerce-framework.git
cd playwright-ecommerce-framework

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install --with-deps

# Run all tests
npm test

# Run tests with UI mode (great for debugging)
npm run test:ui
```

### Docker Setup

```bash
# Run all tests in Docker
docker-compose up test-all

# Run smoke tests only
docker-compose up test-smoke

# Run specific browser
docker-compose up test-chrome

# View reports
docker-compose up report-server
# Open http://localhost:8080
```

## 📁 Project Structure

### Page Objects

Each page object encapsulates page-specific selectors and actions:

```javascript
// src/pages/login.page.js
const { BasePage } = require('./base.page');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.selectors = {
      usernameInput: '[data-test="username"]',
      passwordInput: '[data-test="password"]',
      loginButton: '[data-test="login-button"]',
    };
  }

  async login(username, password) {
    await this.fill(this.selectors.usernameInput, username);
    await this.fill(this.selectors.passwordInput, password);
    await this.click(this.selectors.loginButton);
  }
}
```

### Custom Fixtures

Fixtures provide dependency injection for tests:

```javascript
// Using fixtures in tests
const { test, expect } = require('../../src/fixtures');

test('should complete purchase', async ({ 
  inventoryPage,    // Pre-instantiated page object
  cartPage,
  checkoutPage,
  dataGenerator     // Test data generator
}) => {
  await inventoryPage.addProductToCart('Sauce Labs Backpack');
  await inventoryPage.goToCart();
  await cartPage.proceedToCheckout();
  
  const customer = dataGenerator.generateCheckoutInfo();
  await checkoutPage.completeCheckout(customer);
});
```

## 🧪 Running Tests

### All Tests
```bash
npm test
```

### By Test Type
```bash
# Smoke tests (critical path)
npm run test:smoke

# Full regression
npm run test:regression

# Visual regression
npm run test:visual

# API tests
npm run test:api
```

### By Browser
```bash
npm run test:chrome
npm run test:firefox
npm run test:safari
```

### Interactive Mode
```bash
# UI Mode - visual test runner
npm run test:ui

# Debug mode - step through tests
npm run test:debug

# Headed mode - see browser
npm run test:headed
```

### Parallel Execution
```bash
# Run with 4 workers
npm run test:parallel
```

## 📊 Reports

### Playwright HTML Report
```bash
# Generate and open report
npm run report
```

### Allure Report
```bash
# Generate Allure report
npm run report:allure
```

### GitHub Pages

Reports are automatically published to GitHub Pages on main branch pushes:
- **Playwright Report:** `https://JPatell.github.io/playwright-ecommerce-framework/playwright-report`
- **Allure Report:** `https://JPatell.github.io/playwright-ecommerce-framework/`

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

| Variable | Default | Description |
|----------|---------|-------------|
| `BASE_URL` | `https://www.saucedemo.com` | Application URL |
| `API_BASE_URL` | - | API endpoint (if applicable) |
| `CI` | `false` | CI environment flag |
| `WORKERS` | `4` | Parallel workers |

### Playwright Config

Key configuration options in `playwright.config.js`:

```javascript
module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [
    ['html'],
    ['allure-playwright'],
  ],
  use: {
    baseURL: process.env.BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },
});
```

## 🏷️ Test Tags

Use tags to run specific test groups:

```javascript
test('critical test @smoke @regression', async () => {
  // This test runs in both smoke and regression suites
});
```

Run tagged tests:
```bash
npx playwright test --grep @smoke
npx playwright test --grep @regression
npx playwright test --grep "@smoke|@critical"
```

## 🐳 Docker Commands

```bash
# Build image
docker build -t playwright-tests .

# Run all tests
docker-compose up test-all

# Run specific suite
docker-compose up test-smoke
docker-compose up test-regression
docker-compose up test-visual
docker-compose up test-api

# Run specific browser
docker-compose up test-chrome
docker-compose up test-firefox
docker-compose up test-webkit

# Interactive development
docker-compose run --rm dev bash

# View Allure reports (live updating)
docker-compose up allure-serve
# Open http://localhost:5050

# View Playwright report
docker-compose up report-server
# Open http://localhost:8080
```

## 🔄 CI/CD

### GitHub Actions Workflows

**On Push/PR (`ci.yml`):**
1. Install dependencies
2. Run smoke tests (quick feedback)
3. Run full E2E tests across browsers (parallel)
4. Run API tests
5. Generate and publish reports

**Nightly (`scheduled.yml`):**
1. Full regression across all browsers + mobile
2. Visual regression tests
3. Generate combined reports
4. Create issue on failure

### Manual Triggers

Run specific test suites via GitHub Actions:
1. Go to Actions tab
2. Select "Playwright Tests"
3. Click "Run workflow"
4. Choose test suite

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Use descriptive test names
- Follow Page Object pattern
- Add JSDoc comments to public methods
- Tag tests appropriately (`@smoke`, `@regression`, etc.)

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details.

---

## 💼 About

This framework was built to demonstrate enterprise-grade test automation practices. It showcases:

- Clean architecture with separation of concerns
- Reusable patterns that scale
- Modern JavaScript practices
- CI/CD best practices
- Comprehensive reporting

**Jay Patel**

**  [LinkedIn](https://www.linkedin.com/in/jpatell/)**

**Built with ❤️ for the QA community**
