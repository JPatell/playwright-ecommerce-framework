const { faker } = require('@faker-js/faker');

/**
 * TestDataGenerator - Utility class for generating test data
 */
class TestDataGenerator {
  /**
   * Generate random user data
   * @returns {{firstName: string, lastName: string, email: string, password: string, phone: string}}
   */
  static generateUser() {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email(),
      password: faker.internet.password({ length: 12 }),
      phone: faker.phone.number(),
    };
  }

  /**
   * Generate checkout information
   * @returns {{firstName: string, lastName: string, postalCode: string}}
   */
  static generateCheckoutInfo() {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      postalCode: faker.location.zipCode('#####'),
    };
  }

  /**
   * Generate full address
   * @returns {{street: string, city: string, state: string, zip: string, country: string}}
   */
  static generateAddress() {
    return {
      street: faker.location.streetAddress(),
      city: faker.location.city(),
      state: faker.location.state({ abbreviated: true }),
      zip: faker.location.zipCode(),
      country: 'United States',
    };
  }

  /**
   * Generate credit card data (for testing only)
   * @returns {{number: string, name: string, expiry: string, cvv: string}}
   */
  static generateCreditCard() {
    return {
      number: faker.finance.creditCardNumber('#### #### #### ####'),
      name: faker.person.fullName(),
      expiry: faker.date.future({ years: 3 }).toLocaleDateString('en-US', { 
        month: '2-digit', 
        year: '2-digit' 
      }),
      cvv: faker.finance.creditCardCVV(),
    };
  }

  /**
   * Generate random product data
   * @returns {{name: string, description: string, price: number, category: string}}
   */
  static generateProduct() {
    return {
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      price: parseFloat(faker.commerce.price()),
      category: faker.commerce.department(),
    };
  }

  /**
   * Generate order data
   * @param {number} itemCount - Number of items in order
   * @returns {{items: Array, total: number, date: string}}
   */
  static generateOrder(itemCount = 3) {
    const items = [];
    let total = 0;

    for (let i = 0; i < itemCount; i++) {
      const price = parseFloat(faker.commerce.price());
      const quantity = faker.number.int({ min: 1, max: 5 });
      items.push({
        name: faker.commerce.productName(),
        price,
        quantity,
      });
      total += price * quantity;
    }

    return {
      items,
      total: Math.round(total * 100) / 100,
      date: faker.date.recent().toISOString(),
    };
  }

  /**
   * Generate random string
   * @param {number} length
   * @returns {string}
   */
  static generateString(length = 10) {
    return faker.string.alphanumeric(length);
  }

  /**
   * Generate random number
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  static generateNumber(min = 1, max = 100) {
    return faker.number.int({ min, max });
  }

  /**
   * Generate random float
   * @param {number} min
   * @param {number} max
   * @param {number} precision
   * @returns {number}
   */
  static generateFloat(min = 0, max = 100, precision = 2) {
    return parseFloat(faker.number.float({ min, max, fractionDigits: precision }));
  }

  /**
   * Generate random email
   * @returns {string}
   */
  static generateEmail() {
    return faker.internet.email();
  }

  /**
   * Generate random phone number
   * @returns {string}
   */
  static generatePhone() {
    return faker.phone.number('###-###-####');
  }

  /**
   * Generate random date
   * @param {'past' | 'future' | 'recent'} type
   * @returns {Date}
   */
  static generateDate(type = 'recent') {
    switch (type) {
      case 'past':
        return faker.date.past();
      case 'future':
        return faker.date.future();
      case 'recent':
      default:
        return faker.date.recent();
    }
  }

  /**
   * Get random item from array
   * @param {Array} array
   * @returns {*}
   */
  static randomFromArray(array) {
    return faker.helpers.arrayElement(array);
  }

  /**
   * Get multiple random items from array
   * @param {Array} array
   * @param {number} count
   * @returns {Array}
   */
  static randomMultipleFromArray(array, count) {
    return faker.helpers.arrayElements(array, count);
  }

  /**
   * Generate UUID
   * @returns {string}
   */
  static generateUUID() {
    return faker.string.uuid();
  }

  /**
   * Generate lorem ipsum text
   * @param {number} sentences
   * @returns {string}
   */
  static generateText(sentences = 3) {
    return faker.lorem.sentences(sentences);
  }

  /**
   * Set seed for reproducible random data
   * @param {number} seed
   */
  static setSeed(seed) {
    faker.seed(seed);
  }
}

module.exports = { TestDataGenerator };
