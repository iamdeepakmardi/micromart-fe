import { describe, it, expect, beforeEach, vi } from 'vitest';
import { api } from '../services/api';
import { OrderStatus } from '../types';

describe('ApiService Mock/Edge Engine & Backend Compatibility', () => {
  beforeEach(() => {
    localStorage.clear();
    api.setMode('mock');
    api.setToken(null);
  });

  it('loads seeded catalog products and categories', async () => {
    const products = await api.getProducts();
    const categories = await api.getCategories();

    expect(products.length).toBeGreaterThanOrEqual(4);
    expect(categories.length).toBeGreaterThanOrEqual(3);

    const smartphone = products.find((p) => p.name.includes('Smartphone'));
    expect(smartphone).toBeDefined();
    expect(smartphone?.price).toBe(999);
  });

  it('supports updating products in catalog (PUT /api/products/:id)', async () => {
    const products = await api.getProducts();
    const firstProduct = products[0];

    const updated = await api.updateProduct(firstProduct.id, {
      name: `${firstProduct.name} (Updated Edition)`,
      price: firstProduct.price + 50,
      inventory: 99,
      category: typeof firstProduct.category === 'object' ? firstProduct.category.id : firstProduct.category,
      description: 'Updated description for testing catalog sync',
    });

    expect(updated.name).toContain('(Updated Edition)');
    expect(updated.price).toBe(firstProduct.price + 50);
    expect(updated.inventory).toBe(99);

    const fetched = await api.getProductById(firstProduct.id);
    expect(fetched?.name).toContain('(Updated Edition)');
  });

  it('creates an order with SAGA 15-minute expiration lock', async () => {
    const order = await api.createOrder('prod-1', {
      name: 'Smartphone X',
      price: 999,
    });

    expect(order.id).toBeDefined();
    expect(order.status).toBe(OrderStatus.Created);
    expect(order.ticket.price).toBe(999);

    // Verify 15 min expiration window
    const expires = new Date(order.expiresAt).getTime();
    const now = Date.now();
    const diffMinutes = (expires - now) / (1000 * 60);
    expect(diffMinutes).toBeGreaterThan(14);
    expect(diffMinutes).toBeLessThanOrEqual(16);

    // Check retrieving single order by ID
    const single = await api.getOrderById(order.id);
    expect(single).toBeDefined();
    expect(single?.id).toBe(order.id);
  });

  it('cancels an order releasing the ticket reservation', async () => {
    const order = await api.createOrder('prod-1', {
      name: 'Smartphone X',
      price: 999,
    });

    const cancelled = await api.cancelOrder(order.id);
    expect(cancelled.status).toBe(OrderStatus.Cancelled);

    const orders = await api.getOrders();
    const found = orders.find((o) => o.id === order.id);
    expect(found?.status).toBe(OrderStatus.Cancelled);
  });

  it('handles simulated payments and completes order status', async () => {
    const order = await api.createOrder('prod-2', {
      name: 'Laptop Pro',
      price: 1999,
    });

    const payment = await api.createPayment(order.id, 'tok_visa');
    expect(payment.id).toBeDefined();

    const orders = await api.getOrders();
    const updated = orders.find((o) => o.id === order.id);
    expect(updated?.status).toBe(OrderStatus.Complete);
  });

  it('authenticates user and manages JWT authorization token', async () => {
    const authRes = await api.signin({ username: 'demouser', password: 'password' });
    expect(authRes.user).toBeDefined();
    expect(authRes.token).toBeDefined();
    expect(api.getToken()).toBe(authRes.token);

    const current = await api.getCurrentUser();
    expect(current).toBeDefined();
    expect(current?.username).toBe('demouser');
  });

  it('properly handles live mode cancelOrder 204 No Content response', async () => {
    api.setMode('live');
    api.setToken('test-live-jwt');

    // Mock fetch to simulate Express res.status(204).send()
    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
      text: () => Promise.resolve(''),
    } as any);

    try {
      const res = await api.cancelOrder('order-123');
      expect(res.id).toBe('order-123');
      expect(res.status).toBe(OrderStatus.Cancelled);
    } finally {
      global.fetch = originalFetch;
      api.setMode('mock');
    }
  });
});
