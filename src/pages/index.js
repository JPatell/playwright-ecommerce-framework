/**
 * Page Objects Index
 * Export all page objects for easy importing
 */

const { BasePage } = require('./base.page');
const { LoginPage } = require('./login.page');
const { InventoryPage } = require('./inventory.page');
const { CartPage } = require('./cart.page');
const { CheckoutPage } = require('./checkout.page');

module.exports = {
  BasePage,
  LoginPage,
  InventoryPage,
  CartPage,
  CheckoutPage,
};
