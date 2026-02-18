/**
 * ApiClient - REST API client for hybrid API + UI testing
 * 
 * Note: SauceDemo doesn't have a public API, so this is a template
 * for when you test applications that do have APIs.
 * This demonstrates the hybrid testing pattern.
 */
class ApiClient {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   */
  constructor(request) {
    this.request = request;
    this.baseUrl = process.env.API_BASE_URL || 'https://api.example.com';
  }

  /**
   * Make GET request
   * @param {string} endpoint
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async get(endpoint, options = {}) {
    const response = await this.request.get(`${this.baseUrl}${endpoint}`, options);
    return {
      status: response.status(),
      statusText: response.statusText(),
      data: await response.json().catch(() => null),
      headers: response.headers(),
    };
  }

  /**
   * Make POST request
   * @param {string} endpoint
   * @param {Object} data
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async post(endpoint, data = {}, options = {}) {
    const response = await this.request.post(`${this.baseUrl}${endpoint}`, {
      data,
      ...options,
    });
    return {
      status: response.status(),
      statusText: response.statusText(),
      data: await response.json().catch(() => null),
      headers: response.headers(),
    };
  }

  /**
   * Make PUT request
   * @param {string} endpoint
   * @param {Object} data
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async put(endpoint, data = {}, options = {}) {
    const response = await this.request.put(`${this.baseUrl}${endpoint}`, {
      data,
      ...options,
    });
    return {
      status: response.status(),
      statusText: response.statusText(),
      data: await response.json().catch(() => null),
      headers: response.headers(),
    };
  }

  /**
   * Make PATCH request
   * @param {string} endpoint
   * @param {Object} data
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async patch(endpoint, data = {}, options = {}) {
    const response = await this.request.patch(`${this.baseUrl}${endpoint}`, {
      data,
      ...options,
    });
    return {
      status: response.status(),
      statusText: response.statusText(),
      data: await response.json().catch(() => null),
      headers: response.headers(),
    };
  }

  /**
   * Make DELETE request
   * @param {string} endpoint
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async delete(endpoint, options = {}) {
    const response = await this.request.delete(`${this.baseUrl}${endpoint}`, options);
    return {
      status: response.status(),
      statusText: response.statusText(),
      data: await response.json().catch(() => null),
      headers: response.headers(),
    };
  }

  // ========== Example API Methods ==========
  // These would be specific to your application's API

  /**
   * Create a user via API
   * @param {Object} userData
   */
  async createUser(userData) {
    return await this.post('/users', userData);
  }

  /**
   * Get user by ID
   * @param {string} userId
   */
  async getUser(userId) {
    return await this.get(`/users/${userId}`);
  }

  /**
   * Delete user by ID
   * @param {string} userId
   */
  async deleteUser(userId) {
    return await this.delete(`/users/${userId}`);
  }

  /**
   * Get all products
   */
  async getProducts() {
    return await this.get('/products');
  }

  /**
   * Get product by ID
   * @param {string} productId
   */
  async getProduct(productId) {
    return await this.get(`/products/${productId}`);
  }

  /**
   * Create order via API
   * @param {Object} orderData
   */
  async createOrder(orderData) {
    return await this.post('/orders', orderData);
  }

  /**
   * Get order by ID
   * @param {string} orderId
   */
  async getOrder(orderId) {
    return await this.get(`/orders/${orderId}`);
  }

  /**
   * Add item to cart via API
   * @param {string} userId
   * @param {string} productId
   * @param {number} quantity
   */
  async addToCart(userId, productId, quantity = 1) {
    return await this.post(`/users/${userId}/cart`, {
      productId,
      quantity,
    });
  }

  /**
   * Clear cart via API
   * @param {string} userId
   */
  async clearCart(userId) {
    return await this.delete(`/users/${userId}/cart`);
  }

  /**
   * Login via API and get auth token
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    return await this.post('/auth/login', {
      username,
      password,
    });
  }

  /**
   * Health check
   */
  async healthCheck() {
    return await this.get('/health');
  }
}

module.exports = { ApiClient };
