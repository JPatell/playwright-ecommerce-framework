const fs = require('fs');
const path = require('path');

/**
 * ScreenshotHelper - Utility for capturing and managing screenshots
 */
class ScreenshotHelper {
  constructor(page) {
    this.page = page;
    this.screenshotDir = 'test-results/screenshots';
    this.ensureDirectoryExists();
  }

  /**
   * Ensure screenshot directory exists
   */
  ensureDirectoryExists() {
    if (!fs.existsSync(this.screenshotDir)) {
      fs.mkdirSync(this.screenshotDir, { recursive: true });
    }
  }

  /**
   * Generate timestamp for filename
   * @returns {string}
   */
  getTimestamp() {
    return new Date().toISOString().replace(/[:.]/g, '-');
  }

  /**
   * Take full page screenshot
   * @param {string} name - Screenshot name
   * @returns {Promise<string>} Screenshot path
   */
  async captureFullPage(name) {
    const filename = `${name}-${this.getTimestamp()}.png`;
    const filepath = path.join(this.screenshotDir, filename);
    
    await this.page.screenshot({
      path: filepath,
      fullPage: true,
    });

    return filepath;
  }

  /**
   * Take viewport screenshot
   * @param {string} name - Screenshot name
   * @returns {Promise<string>} Screenshot path
   */
  async captureViewport(name) {
    const filename = `${name}-${this.getTimestamp()}.png`;
    const filepath = path.join(this.screenshotDir, filename);
    
    await this.page.screenshot({
      path: filepath,
      fullPage: false,
    });

    return filepath;
  }

  /**
   * Take element screenshot
   * @param {string} selector - Element selector
   * @param {string} name - Screenshot name
   * @returns {Promise<string>} Screenshot path
   */
  async captureElement(selector, name) {
    const filename = `${name}-${this.getTimestamp()}.png`;
    const filepath = path.join(this.screenshotDir, filename);
    
    await this.page.locator(selector).screenshot({
      path: filepath,
    });

    return filepath;
  }

  /**
   * Take screenshot on failure (for use in afterEach hooks)
   * @param {string} testName - Test name
   * @param {Error} error - Error object
   * @returns {Promise<string|null>} Screenshot path or null
   */
  async captureOnFailure(testName, error) {
    if (!error) return null;

    const sanitizedName = testName.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `FAILED-${sanitizedName}-${this.getTimestamp()}.png`;
    const filepath = path.join(this.screenshotDir, filename);
    
    try {
      await this.page.screenshot({
        path: filepath,
        fullPage: true,
      });
      return filepath;
    } catch (e) {
      console.error('Failed to capture screenshot:', e.message);
      return null;
    }
  }

  /**
   * Take screenshot with annotations (highlights)
   * @param {string} name - Screenshot name
   * @param {string[]} selectors - Selectors to highlight
   * @returns {Promise<string>} Screenshot path
   */
  async captureWithHighlights(name, selectors) {
    // Add highlight styling
    for (const selector of selectors) {
      await this.page.evaluate((sel) => {
        const element = document.querySelector(sel);
        if (element) {
          element.style.outline = '3px solid red';
          element.style.outlineOffset = '2px';
        }
      }, selector);
    }

    const filepath = await this.captureFullPage(name);

    // Remove highlight styling
    for (const selector of selectors) {
      await this.page.evaluate((sel) => {
        const element = document.querySelector(sel);
        if (element) {
          element.style.outline = '';
          element.style.outlineOffset = '';
        }
      }, selector);
    }

    return filepath;
  }

  /**
   * Take screenshot for visual comparison
   * @param {string} name - Baseline name
   * @returns {Promise<Buffer>} Screenshot buffer
   */
  async captureForComparison(name) {
    return await this.page.screenshot({
      fullPage: true,
      animations: 'disabled',
    });
  }

  /**
   * Compare current page with baseline
   * @param {string} baselineName - Baseline screenshot name
   * @param {Object} options - Comparison options
   * @returns {Promise<void>}
   */
  async compareWithBaseline(baselineName, options = {}) {
    const { expect } = require('@playwright/test');
    
    await expect(this.page).toHaveScreenshot(`${baselineName}.png`, {
      maxDiffPixels: options.maxDiffPixels || 100,
      threshold: options.threshold || 0.2,
      animations: 'disabled',
    });
  }

  /**
   * Get all screenshots in directory
   * @returns {string[]} Array of screenshot paths
   */
  getScreenshots() {
    if (!fs.existsSync(this.screenshotDir)) {
      return [];
    }
    return fs.readdirSync(this.screenshotDir)
      .filter(file => file.endsWith('.png'))
      .map(file => path.join(this.screenshotDir, file));
  }

  /**
   * Clean up old screenshots
   * @param {number} daysOld - Delete screenshots older than this many days
   */
  cleanup(daysOld = 7) {
    const cutoff = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
    const screenshots = this.getScreenshots();

    for (const screenshot of screenshots) {
      const stats = fs.statSync(screenshot);
      if (stats.mtimeMs < cutoff) {
        fs.unlinkSync(screenshot);
      }
    }
  }

  /**
   * Delete all screenshots
   */
  deleteAll() {
    const screenshots = this.getScreenshots();
    for (const screenshot of screenshots) {
      fs.unlinkSync(screenshot);
    }
  }
}

module.exports = { ScreenshotHelper };
