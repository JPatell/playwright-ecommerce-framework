const { allure } = require('allure-playwright');
const fs = require('fs');

/**
 * AllureHelper - Utility for enhanced Allure reporting
 */
class AllureHelper {
  /**
   * Add description to test
   * @param {string} description
   */
  static description(description) {
    allure.description(description);
  }

  /**
   * Add owner/author to test
   * @param {string} owner
   */
  static owner(owner) {
    allure.owner(owner);
  }

  /**
   * Add severity level
   * @param {'blocker' | 'critical' | 'normal' | 'minor' | 'trivial'} severity
   */
  static severity(severity) {
    allure.severity(severity);
  }

  /**
   * Add epic label
   * @param {string} epic
   */
  static epic(epic) {
    allure.epic(epic);
  }

  /**
   * Add feature label
   * @param {string} feature
   */
  static feature(feature) {
    allure.feature(feature);
  }

  /**
   * Add story label
   * @param {string} story
   */
  static story(story) {
    allure.story(story);
  }

  /**
   * Add custom tag
   * @param {string} tag
   */
  static tag(tag) {
    allure.tag(tag);
  }

  /**
   * Add multiple tags
   * @param {string[]} tags
   */
  static tags(tags) {
    tags.forEach(tag => allure.tag(tag));
  }

  /**
   * Add issue link
   * @param {string} issueId
   */
  static issue(issueId) {
    allure.issue(issueId, `https://jira.example.com/browse/${issueId}`);
  }

  /**
   * Add test management system link
   * @param {string} testId
   */
  static tms(testId) {
    allure.tms(testId, `https://testrail.example.com/tests/${testId}`);
  }

  /**
   * Add link
   * @param {string} url
   * @param {string} name
   * @param {'issue' | 'tms' | 'custom'} type
   */
  static link(url, name, type = 'custom') {
    allure.link(url, name, type);
  }

  /**
   * Add parameter
   * @param {string} name
   * @param {string} value
   */
  static parameter(name, value) {
    allure.parameter(name, value);
  }

  /**
   * Add multiple parameters
   * @param {Object} params
   */
  static parameters(params) {
    Object.entries(params).forEach(([name, value]) => {
      allure.parameter(name, String(value));
    });
  }

  /**
   * Add step
   * @param {string} name
   * @param {Function} body
   */
  static async step(name, body) {
    await allure.step(name, body);
  }

  /**
   * Attach text content
   * @param {string} name
   * @param {string} content
   * @param {string} type
   */
  static attachText(name, content, type = 'text/plain') {
    allure.attachment(name, content, type);
  }

  /**
   * Attach JSON content
   * @param {string} name
   * @param {Object} content
   */
  static attachJSON(name, content) {
    allure.attachment(name, JSON.stringify(content, null, 2), 'application/json');
  }

  /**
   * Attach screenshot
   * @param {string} name
   * @param {Buffer} screenshot
   */
  static attachScreenshot(name, screenshot) {
    allure.attachment(name, screenshot, 'image/png');
  }

  /**
   * Attach file
   * @param {string} name
   * @param {string} filePath
   * @param {string} type
   */
  static attachFile(name, filePath, type) {
    const content = fs.readFileSync(filePath);
    allure.attachment(name, content, type);
  }

  /**
   * Attach HTML content
   * @param {string} name
   * @param {string} html
   */
  static attachHTML(name, html) {
    allure.attachment(name, html, 'text/html');
  }

  /**
   * Add environment info (call once per test run)
   * @param {Object} envInfo
   */
  static setEnvironment(envInfo) {
    const envContent = Object.entries(envInfo)
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');
    
    fs.writeFileSync('allure-results/environment.properties', envContent);
  }

  /**
   * Create test step wrapper for common actions
   * @param {string} stepName
   * @param {Function} action
   */
  static async wrapStep(stepName, action) {
    return await allure.step(stepName, async () => {
      try {
        const result = await action();
        return result;
      } catch (error) {
        AllureHelper.attachText('Error', error.message);
        throw error;
      }
    });
  }

  /**
   * Log API request/response
   * @param {string} method
   * @param {string} url
   * @param {Object} request
   * @param {Object} response
   */
  static logApiCall(method, url, request, response) {
    const details = {
      method,
      url,
      request,
      response: {
        status: response.status,
        body: response.data,
      },
    };
    AllureHelper.attachJSON('API Call', details);
  }

  /**
   * Set test labels for BDD-style reporting
   * @param {Object} labels
   * @param {string} labels.epic
   * @param {string} labels.feature
   * @param {string} labels.story
   */
  static setLabels({ epic, feature, story }) {
    if (epic) AllureHelper.epic(epic);
    if (feature) AllureHelper.feature(feature);
    if (story) AllureHelper.story(story);
  }
}

module.exports = { AllureHelper };
