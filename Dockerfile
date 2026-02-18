# Playwright Docker Image
# Multi-stage build for optimal image size

FROM mcr.microsoft.com/playwright:v1.42.1-jammy AS base

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy test framework
COPY . .

# Set environment variables
ENV CI=true
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1

# Default command runs all tests
CMD ["npx", "playwright", "test"]

# ============================================
# Development stage - includes dev dependencies
# ============================================
FROM base AS development

# Install additional dev tools
RUN npm install

# Keep container running for interactive use
CMD ["tail", "-f", "/dev/null"]

# ============================================
# Test runner stage - optimized for CI
# ============================================
FROM base AS test-runner

# Create directories for reports
RUN mkdir -p /app/test-results /app/playwright-report /app/allure-results

# Run tests and generate reports
CMD ["sh", "-c", "npx playwright test && npx allure generate allure-results --clean -o allure-report"]

# ============================================
# Specific test suites
# ============================================
FROM base AS smoke-tests
CMD ["npx", "playwright", "test", "--grep", "@smoke"]

FROM base AS regression-tests
CMD ["npx", "playwright", "test", "--grep", "@regression"]

FROM base AS visual-tests
CMD ["npx", "playwright", "test", "tests/visual/"]

FROM base AS api-tests
CMD ["npx", "playwright", "test", "tests/api/"]
