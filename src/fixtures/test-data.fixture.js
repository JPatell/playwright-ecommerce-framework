const { test: baseTest, expect: baseExpect } = require('./base.fixture');
const { faker } = require('@faker-js/faker');
const users = require('../../test-data/users.json');
const products = require('../../test-data/products.json');

/**
 * Test data fixture extension
 * Provides test data generators and static test data
 */
const test = baseTest.extend({
  /**
   * Static test data from JSON files
   */
  testData: async ({}, use) => {
    await use({
      users,
      products,
    });
  },

  /**
   * Data generator using Faker.js
   */
  dataGenerator: async ({}, use) => {
    const generator = {
      /**
       * Generate random user data
       * @returns {{firstName: string, lastName: string, email: string, postalCode: string}}
       */
      generateUser() {
        return {
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          email: faker.internet.email(),
          postalCode: faker.location.zipCode(),
        };
      },

      /**
       * Generate checkout information
       * @returns {{firstName: string, lastName: string, postalCode: string}}
       */
      generateCheckoutInfo() {
        return {
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          postalCode: faker.location.zipCode('#####'),
        };
      },

      /**
       * Generate random address
       * @returns {{street: string, city: string, state: string, zip: string, country: string}}
       */
      generateAddress() {
        return {
          street: faker.location.streetAddress(),
          city: faker.location.city(),
          state: faker.location.state(),
          zip: faker.location.zipCode(),
          country: faker.location.country(),
        };
      },

      /**
       * Generate random credit card info (fake)
       * @returns {{number: string, expiry: string, cvv: string}}
       */
      generateCreditCard() {
        return {
          number: faker.finance.creditCardNumber(),
          expiry: faker.date.future().toLocaleDateString('en-US', { month: '2-digit', year: '2-digit' }),
          cvv: faker.finance.creditCardCVV(),
        };
      },

      /**
       * Generate random string
       * @param {number} length
       * @returns {string}
       */
      generateString(length = 10) {
        return faker.string.alphanumeric(length);
      },

      /**
       * Generate random number in range
       * @param {number} min
       * @param {number} max
       * @returns {number}
       */
      generateNumber(min = 1, max = 100) {
        return faker.number.int({ min, max });
      },

      /**
       * Generate random email
       * @returns {string}
       */
      generateEmail() {
        return faker.internet.email();
      },

      /**
       * Generate random phone number
       * @returns {string}
       */
      generatePhone() {
        return faker.phone.number();
      },

      /**
       * Get random item from array
       * @param {Array} array
       * @returns {*}
       */
      randomFromArray(array) {
        return faker.helpers.arrayElement(array);
      },

      /**
       * Get multiple random items from array
       * @param {Array} array
       * @param {number} count
       * @returns {Array}
       */
      randomMultipleFromArray(array, count) {
        return faker.helpers.arrayElements(array, count);
      },
    };

    await use(generator);
  },

  /**
   * Valid user credentials for login tests
   */
  validCredentials: async ({}, use) => {
    await use({
      standard: {
        username: 'standard_user',
        password: 'secret_sauce',
      },
      locked: {
        username: 'locked_out_user',
        password: 'secret_sauce',
      },
      problem: {
        username: 'problem_user',
        password: 'secret_sauce',
      },
      performance: {
        username: 'performance_glitch_user',
        password: 'secret_sauce',
      },
      error: {
        username: 'error_user',
        password: 'secret_sauce',
      },
      visual: {
        username: 'visual_user',
        password: 'secret_sauce',
      },
    });
  },

  /**
   * Invalid credentials for negative testing
   */
  invalidCredentials: async ({}, use) => {
    await use({
      wrongPassword: {
        username: 'standard_user',
        password: 'wrong_password',
      },
      wrongUsername: {
        username: 'wrong_user',
        password: 'secret_sauce',
      },
      empty: {
        username: '',
        password: '',
      },
      emptyUsername: {
        username: '',
        password: 'secret_sauce',
      },
      emptyPassword: {
        username: 'standard_user',
        password: '',
      },
      sqlInjection: {
        username: "' OR '1'='1",
        password: "' OR '1'='1",
      },
      xss: {
        username: '<script>alert("xss")</script>',
        password: '<script>alert("xss")</script>',
      },
    });
  },

  /**
   * Product names available in the store
   */
  productNames: async ({}, use) => {
    await use([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
      'Sauce Labs Bolt T-Shirt',
      'Sauce Labs Fleece Jacket',
      'Sauce Labs Onesie',
      'Test.allTheThings() T-Shirt (Red)',
    ]);
  },
});

// Re-export expect
const expect = baseExpect;

module.exports = { test, expect };
