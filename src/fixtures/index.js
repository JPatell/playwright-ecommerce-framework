/**
 * Fixtures Index
 * Export all fixtures for easy importing
 */

const { test: baseTest, expect: baseExpect } = require('./base.fixture');
const { test: dataTest, expect: dataExpect } = require('./test-data.fixture');

module.exports = {
  test: dataTest,  // Use the most extended version
  expect: dataExpect,
  baseTest,
  dataTest,
};
