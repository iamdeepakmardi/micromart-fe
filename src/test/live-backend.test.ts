import { describe, it, expect, beforeAll } from 'vitest';
import { api } from '../services/api';
import { OrderStatus } from '../types';

describe('Live Microservices Cluster Integration (Ports 3000-3003)', () => {
  let isLiveReachable = false;
  let adminToken = '';
  let testCategoryId = '';
  let testProductId = '';
  let testOrderId = '';

  beforeAll(async () => {
    // Check if live cluster is active
    api.setMode('live');
    api.setCustomBaseUrl('http://localhost:3000'); // Auth
    try {
      const res = await fetch('http://localhost:3000/api/users/ping');
      if (res.ok) {
        isLiveReachable = true;
      }
    } catch {
      isLiveReachable = false;
    }
  });

  it('verifies live cluster reachability or skips gracefully', () => {
    if (!isLiveReachable) {
      console.log('Live microservices cluster not running; skipping live network integration tests.');
      return;
    }
    expect(isLiveReachable).toBe(true);
  });

  it('authenticates admin against Auth service (Port 3000)', async () => {
    if (!isLiveReachable) return;

    api.setCustomBaseUrl('http://localhost:3000');
    try {
      const auth = await api.signin({ username: 'admin', password: 'password' });
      expect(auth.token).toBeDefined();
      expect(auth.user.username).toBe('admin');
      adminToken = auth.token;
    } catch {
      // If admin doesn't exist, register
      const auth = await api.signup({
        email: `admin_${Date.now()}@micromart.dev`,
        username: `admin_${Date.now()}`,
        password: 'password',
        firstName: 'Admin',
        lastName: 'User',
      });
      expect(auth.token).toBeDefined();
      adminToken = auth.token;
    }

    // Verify current user
    api.setToken(adminToken);
    const current = await api.getCurrentUser();
    expect(current).toBeDefined();
    expect(current?.email).toBeDefined();
  });

  it('retrieves categories and creates category in Catalog service (Port 3001)', async () => {
    if (!isLiveReachable) return;

    api.setCustomBaseUrl('http://localhost:3001');
    const categories = await api.getCategories();
    expect(Array.isArray(categories)).toBe(true);
    expect(categories.length).toBeGreaterThan(0);

    const createdCat = await api.createCategory({
      name: `Test Department ${Date.now()}`,
      description: 'Automated live test category',
    });
    expect(createdCat.id).toBeDefined();
    expect(createdCat.name).toContain('Test Department');
    testCategoryId = createdCat.id;
  });

  it('creates and updates product in Catalog service (Port 3001)', async () => {
    if (!isLiveReachable || !testCategoryId) return;

    api.setCustomBaseUrl('http://localhost:3001');
    const createdProd = await api.createProduct({
      name: `Live Test Gadget ${Date.now()}`,
      price: 199.99,
      category: testCategoryId,
      inventory: 50,
      description: 'End-to-end integration product',
      images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30'],
    });

    expect(createdProd.id).toBeDefined();
    expect(createdProd.price).toBe(199.99);
    testProductId = createdProd.id;

    // Test Catalog PUT update endpoint
    const updatedProd = await api.updateProduct(testProductId, {
      name: `${createdProd.name} (Updated)`,
      price: 249.99,
      category: testCategoryId,
      inventory: 45,
      description: 'Updated description over PUT',
    });

    expect(updatedProd.id).toBe(testProductId);
    expect(updatedProd.price).toBe(249.99);
    expect(updatedProd.name).toContain('(Updated)');
  });

  it('creates, inspects, and cancels order in Orders service (Port 3002)', async () => {
    if (!isLiveReachable || !testProductId) return;

    // Wait a brief moment for NATS ticket-created-listener to sync ticket into Orders service
    await new Promise((r) => setTimeout(r, 600));

    api.setCustomBaseUrl('http://localhost:3002');
    const order = await api.createOrder(testProductId);
    expect(order.id).toBeDefined();
    expect(order.status).toBe(OrderStatus.Created);
    expect(order.ticket.id).toBe(testProductId);
    testOrderId = order.id;

    // Fetch single order via GET /api/orders/:orderId
    const fetched = await api.getOrderById(testOrderId);
    expect(fetched).toBeDefined();
    expect(fetched?.id).toBe(testOrderId);

    // Cancel order via DELETE /api/orders/:orderId (204 No Content)
    const cancelled = await api.cancelOrder(testOrderId);
    expect(cancelled.id).toBe(testOrderId);

    // Verify order status is cancelled
    const verified = await api.getOrderById(testOrderId);
    expect(verified?.status).toBe(OrderStatus.Cancelled);
  });
});
