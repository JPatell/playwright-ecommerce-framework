/**
 * ProductsApi - API helper for product-related endpoints
 * 
 * This is a template for when your application has a products API.
 */
class ProductsApi {
  /**
   * @param {import('../api-client').ApiClient} apiClient
   */
  constructor(apiClient) {
    this.api = apiClient;
    this.endpoint = '/products';
  }

  /**
   * Get all products
   * @returns {Promise<Object>}
   */
  async getAll() {
    return await this.api.get(this.endpoint);
  }

  /**
   * Get product by ID
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async getById(id) {
    return await this.api.get(`${this.endpoint}/${id}`);
  }

  /**
   * Search products
   * @param {string} query
   * @returns {Promise<Object>}
   */
  async search(query) {
    return await this.api.get(`${this.endpoint}?search=${encodeURIComponent(query)}`);
  }

  /**
   * Get products by category
   * @param {string} category
   * @returns {Promise<Object>}
   */
  async getByCategory(category) {
    return await this.api.get(`${this.endpoint}?category=${encodeURIComponent(category)}`);
  }

  /**
   * Get products with pagination
   * @param {number} page
   * @param {number} limit
   * @returns {Promise<Object>}
   */
  async getPaginated(page = 1, limit = 10) {
    return await this.api.get(`${this.endpoint}?page=${page}&limit=${limit}`);
  }

  /**
   * Create a new product (admin)
   * @param {Object} productData
   * @returns {Promise<Object>}
   */
  async create(productData) {
    return await this.api.post(this.endpoint, productData);
  }

  /**
   * Update product (admin)
   * @param {string} id
   * @param {Object} productData
   * @returns {Promise<Object>}
   */
  async update(id, productData) {
    return await this.api.put(`${this.endpoint}/${id}`, productData);
  }

  /**
   * Delete product (admin)
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async delete(id) {
    return await this.api.delete(`${this.endpoint}/${id}`);
  }

  /**
   * Get product reviews
   * @param {string} productId
   * @returns {Promise<Object>}
   */
  async getReviews(productId) {
    return await this.api.get(`${this.endpoint}/${productId}/reviews`);
  }

  /**
   * Add product review
   * @param {string} productId
   * @param {Object} reviewData
   * @returns {Promise<Object>}
   */
  async addReview(productId, reviewData) {
    return await this.api.post(`${this.endpoint}/${productId}/reviews`, reviewData);
  }
}

module.exports = { ProductsApi };
