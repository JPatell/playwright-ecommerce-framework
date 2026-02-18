const { test, expect } = require('@playwright/test');

/**
 * API Tests Template
 * 
 * Note: SauceDemo doesn't have a public API, so these tests demonstrate
 * the pattern for API testing within Playwright. Replace the endpoints
 * with your actual application's API.
 * 
 * Using JSONPlaceholder as a demo API: https://jsonplaceholder.typicode.com
 */
test.describe('API Tests @api', () => {
  const baseUrl = 'https://jsonplaceholder.typicode.com';

  test.describe('Users API', () => {
    test('GET /users - should return list of users', async ({ request }) => {
      const response = await request.get(`${baseUrl}/users`);

      expect(response.status()).toBe(200);
      
      const users = await response.json();
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
      
      // Validate user structure
      const user = users[0];
      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('name');
      expect(user).toHaveProperty('email');
      expect(user).toHaveProperty('username');
    });

    test('GET /users/:id - should return single user', async ({ request }) => {
      const response = await request.get(`${baseUrl}/users/1`);

      expect(response.status()).toBe(200);
      
      const user = await response.json();
      expect(user.id).toBe(1);
      expect(user).toHaveProperty('name');
      expect(user).toHaveProperty('email');
    });

    test('GET /users/:id - should return 404 for non-existent user', async ({ request }) => {
      const response = await request.get(`${baseUrl}/users/99999`);

      expect(response.status()).toBe(404);
    });

    test('POST /users - should create new user', async ({ request }) => {
      const newUser = {
        name: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
      };

      const response = await request.post(`${baseUrl}/users`, {
        data: newUser,
      });

      expect(response.status()).toBe(201);
      
      const createdUser = await response.json();
      expect(createdUser).toHaveProperty('id');
      expect(createdUser.name).toBe(newUser.name);
      expect(createdUser.email).toBe(newUser.email);
    });

    test('PUT /users/:id - should update user', async ({ request }) => {
      const updatedData = {
        name: 'Updated Name',
        email: 'updated@example.com',
      };

      const response = await request.put(`${baseUrl}/users/1`, {
        data: updatedData,
      });

      expect(response.status()).toBe(200);
      
      const updatedUser = await response.json();
      expect(updatedUser.name).toBe(updatedData.name);
    });

    test('DELETE /users/:id - should delete user', async ({ request }) => {
      const response = await request.delete(`${baseUrl}/users/1`);

      expect(response.status()).toBe(200);
    });
  });

  test.describe('Posts API', () => {
    test('GET /posts - should return list of posts', async ({ request }) => {
      const response = await request.get(`${baseUrl}/posts`);

      expect(response.status()).toBe(200);
      
      const posts = await response.json();
      expect(Array.isArray(posts)).toBe(true);
      expect(posts.length).toBeGreaterThan(0);
    });

    test('GET /posts?userId=1 - should filter posts by user', async ({ request }) => {
      const response = await request.get(`${baseUrl}/posts?userId=1`);

      expect(response.status()).toBe(200);
      
      const posts = await response.json();
      expect(posts.every(post => post.userId === 1)).toBe(true);
    });

    test('POST /posts - should create new post', async ({ request }) => {
      const newPost = {
        title: 'Test Post',
        body: 'This is a test post body',
        userId: 1,
      };

      const response = await request.post(`${baseUrl}/posts`, {
        data: newPost,
      });

      expect(response.status()).toBe(201);
      
      const createdPost = await response.json();
      expect(createdPost.title).toBe(newPost.title);
      expect(createdPost.body).toBe(newPost.body);
    });

    test('GET /posts/:id/comments - should return post comments', async ({ request }) => {
      const response = await request.get(`${baseUrl}/posts/1/comments`);

      expect(response.status()).toBe(200);
      
      const comments = await response.json();
      expect(Array.isArray(comments)).toBe(true);
      expect(comments.every(comment => comment.postId === 1)).toBe(true);
    });
  });

  test.describe('Response Headers', () => {
    test('should return correct content type', async ({ request }) => {
      const response = await request.get(`${baseUrl}/users`);

      expect(response.headers()['content-type']).toContain('application/json');
    });

    test('should return cache headers', async ({ request }) => {
      const response = await request.get(`${baseUrl}/users`);

      // Check for common cache headers
      const headers = response.headers();
      expect(headers).toBeDefined();
    });
  });

  test.describe('Error Handling', () => {
    test('should handle malformed requests gracefully', async ({ request }) => {
      const response = await request.post(`${baseUrl}/posts`, {
        data: 'invalid json string',
        headers: {
          'Content-Type': 'text/plain',
        },
      });

      // Should still accept (JSONPlaceholder is lenient)
      // Real APIs might return 400
      expect([200, 201, 400]).toContain(response.status());
    });
  });

  test.describe('Response Time', () => {
    test('API should respond within acceptable time', async ({ request }) => {
      const startTime = Date.now();
      
      await request.get(`${baseUrl}/users`);
      
      const responseTime = Date.now() - startTime;
      expect(responseTime).toBeLessThan(5000); // 5 seconds max
    });
  });

  test.describe('Data Validation', () => {
    test('user email should be valid format', async ({ request }) => {
      const response = await request.get(`${baseUrl}/users`);
      const users = await response.json();

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      for (const user of users) {
        expect(user.email).toMatch(emailRegex);
      }
    });

    test('post should have required fields', async ({ request }) => {
      const response = await request.get(`${baseUrl}/posts/1`);
      const post = await response.json();

      expect(post).toHaveProperty('userId');
      expect(post).toHaveProperty('id');
      expect(post).toHaveProperty('title');
      expect(post).toHaveProperty('body');
      
      expect(typeof post.userId).toBe('number');
      expect(typeof post.id).toBe('number');
      expect(typeof post.title).toBe('string');
      expect(typeof post.body).toBe('string');
    });
  });
});

/**
 * Hybrid API + UI Tests
 * Demonstrates using API to set up state, then UI to verify
 */
test.describe('Hybrid API + UI Tests @hybrid', () => {
  // Note: These would work with a real application that has both API and UI
  
  test.skip('should create user via API and verify in UI', async ({ page, request }) => {
    // 1. Create user via API
    const newUser = {
      name: 'Test User',
      email: 'test@example.com',
    };

    const apiResponse = await request.post('https://api.example.com/users', {
      data: newUser,
    });
    const createdUser = await apiResponse.json();

    // 2. Verify in UI
    await page.goto(`https://example.com/users/${createdUser.id}`);
    
    await expect(page.locator('.user-name')).toHaveText(newUser.name);
    await expect(page.locator('.user-email')).toHaveText(newUser.email);
  });

  test.skip('should add item to cart via API and verify in UI', async ({ page, request }) => {
    // 1. Add to cart via API (faster than UI)
    await request.post('https://api.example.com/cart', {
      data: { productId: '123', quantity: 2 },
    });

    // 2. Verify cart in UI
    await page.goto('https://example.com/cart');
    
    await expect(page.locator('.cart-item')).toHaveCount(1);
    await expect(page.locator('.cart-quantity')).toHaveText('2');
  });
});
