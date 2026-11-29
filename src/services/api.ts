import { User, Product, Category, Order, OrderStatus, BackendMode, ServiceHealthStatus } from '../types';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES, INITIAL_USER, INITIAL_ORDERS } from './mockData';

const STORAGE_KEYS = {
  TOKEN: 'micromart_token',
  USER: 'micromart_user',
  PRODUCTS: 'micromart_products',
  CATEGORIES: 'micromart_categories',
  ORDERS: 'micromart_orders',
  BACKEND_MODE: 'micromart_backend_mode',
  CUSTOM_BASE_URL: 'micromart_custom_base_url',
  SEED_VERSION: 'micromart_seed_version',
};

const CURRENT_SEED_VERSION = '2';

// Safe storage accessor
const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof localStorage !== 'undefined' && localStorage.setItem) {
        localStorage.setItem(key, value);
      }
    } catch {}
  },
  removeItem: (key: string): void => {
    try {
      if (typeof localStorage !== 'undefined' && localStorage.removeItem) {
        localStorage.removeItem(key);
      }
    } catch {}
  },
};

/**
 * Extracts error messages from backend Express / @micromart/common responses
 * Microservices format: { errors: [ { message: string, detail?: string, field?: string } ] }
 */
async function extractErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const text = await res.text();
    if (text) {
      const data = JSON.parse(text);
      if (data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
        return data.errors
          .map((e: any) => e.message || e.detail || (e.field ? `${e.field}: invalid` : null))
          .filter(Boolean)
          .join(', ');
      }
      if (data.message) return data.message;
      if (data.error) return data.error;
    }
  } catch {}
  return `${fallback} (HTTP ${res.status})`;
}

export const DEFAULT_CLOUDFLARE_BACKEND = 'https://micromart-be.deepakmardi22.workers.dev';

class ApiService {
  private mode: BackendMode = 'mock';
  private customBaseUrl: string = '';
  private token: string | null = null;

  constructor() {
    const savedMode = safeStorage.getItem(STORAGE_KEYS.BACKEND_MODE) as BackendMode;
    const customUrl = safeStorage.getItem(STORAGE_KEYS.CUSTOM_BASE_URL);
    this.token = safeStorage.getItem(STORAGE_KEYS.TOKEN);

    if (customUrl !== null && customUrl !== undefined) {
      this.customBaseUrl = customUrl;
    } else if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      this.customBaseUrl = DEFAULT_CLOUDFLARE_BACKEND;
    }

    if (savedMode) {
      this.mode = savedMode;
    } else if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      this.mode = 'live';
    } else {
      this.mode = 'mock';
    }

    this.initializeMockStorage();
  }

  private initializeMockStorage() {
    const existingProductsRaw = safeStorage.getItem(STORAGE_KEYS.PRODUCTS);
    const seedVersion = safeStorage.getItem(STORAGE_KEYS.SEED_VERSION);

    if (!existingProductsRaw) {
      safeStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      safeStorage.setItem(STORAGE_KEYS.SEED_VERSION, CURRENT_SEED_VERSION);
    } else if (seedVersion !== CURRENT_SEED_VERSION) {
      try {
        const existingProducts: Product[] = JSON.parse(existingProductsRaw);
        const existingIds = new Set(existingProducts.map((p) => p.id));
        const newDefaults = INITIAL_PRODUCTS.filter((p) => !existingIds.has(p.id));
        if (newDefaults.length > 0) {
          safeStorage.setItem(
            STORAGE_KEYS.PRODUCTS,
            JSON.stringify([...existingProducts, ...newDefaults])
          );
        }
        safeStorage.setItem(STORAGE_KEYS.SEED_VERSION, CURRENT_SEED_VERSION);
      } catch {
        safeStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
        safeStorage.setItem(STORAGE_KEYS.SEED_VERSION, CURRENT_SEED_VERSION);
      }
    }

    if (!safeStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      safeStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
    }
    if (!safeStorage.getItem(STORAGE_KEYS.ORDERS)) {
      safeStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
    }
  }

  public getMode(): BackendMode {
    return this.mode;
  }

  public setMode(mode: BackendMode) {
    this.mode = mode;
    safeStorage.setItem(STORAGE_KEYS.BACKEND_MODE, mode);
  }

  public getCustomBaseUrl(): string {
    return this.customBaseUrl;
  }

  public setCustomBaseUrl(url: string) {
    this.customBaseUrl = url.replace(/\/+$/, '');
    safeStorage.setItem(STORAGE_KEYS.CUSTOM_BASE_URL, this.customBaseUrl);
  }

  public setToken(token: string | null) {
    this.token = token;
    if (token) {
      safeStorage.setItem(STORAGE_KEYS.TOKEN, token);
    } else {
      safeStorage.removeItem(STORAGE_KEYS.TOKEN);
      safeStorage.removeItem(STORAGE_KEYS.USER);
    }
  }

  public getToken(): string | null {
    return this.token;
  }

  private getHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  /**
   * Resolves endpoint URLs. If customBaseUrl is provided (gateway), prefixes with customBaseUrl.
   * Otherwise uses relative URLs which Vite proxies to ports 3000-3003.
   */
  private resolveUrl(path: string): string {
    if (this.customBaseUrl) {
      return `${this.customBaseUrl}${path}`;
    }
    return path;
  }

  /**
   * Comprehensive Health Check across all 4 microservices:
   * - Auth Service: /api/users/ping (port 3000)
   * - Catalog Service: /api/catalog/ping (port 3001)
   * - Orders SAGA Service: /api/orders (port 3002)
   * - Payments Service: /api/payments (port 3003)
   */
  public async checkBackendHealth(): Promise<{
    live: boolean;
    message: string;
    services: ServiceHealthStatus;
  }> {
    const services: ServiceHealthStatus = {
      auth: false,
      catalog: false,
      orders: false,
      payments: false,
      details: {},
    };

    const checkService = async (path: string, serviceKey: keyof Omit<ServiceHealthStatus, 'details'>) => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        const res = await fetch(this.resolveUrl(path), {
          method: 'GET',
          signal: controller.signal,
          headers: this.getHeaders(),
        });
        clearTimeout(timeoutId);
        // Any response (including 200, 401, 404 for sub-paths) proves the container is online
        if (res.status < 500) {
          services[serviceKey] = true;
          services.details![serviceKey] = `Online (HTTP ${res.status})`;
        } else {
          services.details![serviceKey] = `Server Error (HTTP ${res.status})`;
        }
      } catch (err: any) {
        services[serviceKey] = false;
        services.details![serviceKey] = 'Unreachable';
      }
    };

    await Promise.allSettled([
      checkService('/api/users/ping', 'auth'),
      checkService('/api/catalog/ping', 'catalog'),
      checkService('/api/orders', 'orders'),
      checkService('/api/payments', 'payments'),
    ]);

    const liveCount = [services.auth, services.catalog, services.orders, services.payments].filter(Boolean).length;
    const isLive = services.auth && services.catalog; // Core services minimum

    let message = '';
    if (liveCount === 4) {
      message = 'All 4 Microservices Operational (Auth, Catalog, Orders, Payments)';
    } else if (liveCount > 0) {
      message = `Cluster partially online (${liveCount}/4 services reachable)`;
    } else {
      message = 'Could not connect to live microservices cluster (ports 3000-3003)';
    }

    return {
      live: isLive,
      message,
      services,
    };
  }

  // =========================================================================
  // 1. AUTH SERVICE (/api/users/* -> Auth Microservice on Port 3000)
  // =========================================================================

  /**
   * Registers a user in the Auth Microservice
   * POST /api/users/signup
   * Body: { email, password, username, firstName?, lastName? }
   */
  public async signup(data: {
    email: string;
    password: string;
    username: string;
    firstName?: string;
    lastName?: string;
  }): Promise<{ user: User; token: string }> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl('/api/users/signup');
        const res = await fetch(url, {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify(data),
        });

        if (!res.ok) {
          throw new Error(await extractErrorMessage(res, 'Signup failed'));
        }

        const result = await res.json();
        this.setToken(result.token);
        safeStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(result.user));
        return result;
      } catch (err: any) {
        console.error('Live signup error:', err);
        throw err;
      }
    }

    // Mock Mode
    const user: User = {
      id: `usr-${Date.now()}`,
      email: data.email,
      username: data.username,
      firstName: data.firstName || '',
      lastName: data.lastName || '',
      isAdmin: data.username.toLowerCase().includes('admin'),
    };
    const token = `mock-jwt-token-${user.id}`;
    this.setToken(token);
    safeStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    return { user, token };
  }

  /**
   * Authenticates against the Auth Microservice
   * POST /api/users/signin
   * Body: { username, password }
   */
  public async signin(data: {
    username: string;
    password: string;
  }): Promise<{ user: User; token: string }> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl('/api/users/signin');
        const res = await fetch(url, {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify(data),
        });

        if (!res.ok) {
          throw new Error(await extractErrorMessage(res, 'Invalid credentials'));
        }

        const result = await res.json();
        this.setToken(result.token);
        safeStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(result.user));
        return result;
      } catch (err: any) {
        console.error('Live signin error:', err);
        throw err;
      }
    }

    // Mock Mode
    const isAdmin = data.username.toLowerCase() === 'admin';
    const user: User = isAdmin
      ? INITIAL_USER
      : {
          id: `usr-${data.username}`,
          email: `${data.username}@micromart.test`,
          username: data.username,
          firstName: data.username,
          isAdmin: false,
        };
    const token = `mock-jwt-token-${user.id}`;
    this.setToken(token);
    safeStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    return { user, token };
  }

  /**
   * Retrieves the currently authenticated user
   * GET /api/users/currentuser
   * Headers: Authorization: Bearer <token>
   */
  public async getCurrentUser(): Promise<User | null> {
    if (!this.token) return null;

    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl('/api/users/currentuser');
        const res = await fetch(url, { headers: this.getHeaders() });
        if (res.ok) {
          const data = await res.json();
          return data.currentUser;
        } else if (res.status === 401) {
          // Token expired or invalid
          this.setToken(null);
          return null;
        }
      } catch (err) {
        console.warn('Live current user failed:', err);
      }
    }

    // Mock Mode: restore from saved user or default admin
    const saved = safeStorage.getItem(STORAGE_KEYS.USER);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_USER;
  }

  // =========================================================================
  // 2. CATALOG SERVICE (/api/products & /api/categories -> Port 3001)
  // =========================================================================

  /**
   * Retrieves all product categories
   * GET /api/categories
   */
  public async getCategories(): Promise<Category[]> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl('/api/categories');
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) return data;
        }
      } catch (err) {
        console.warn('Live getCategories failed, falling back to mock:', err);
      }
    }

    // Mock Mode
    const stored = safeStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return stored ? JSON.parse(stored) : INITIAL_CATEGORIES;
  }

  /**
   * Creates a new category (Admin only)
   * POST /api/categories
   * Headers: Authorization: Bearer <token>
   * Body: { name, description?, parentCategory? }
   */
  public async createCategory(data: {
    name: string;
    description?: string;
    parentCategory?: string;
  }): Promise<Category> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl('/api/categories');
        const res = await fetch(url, {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify(data),
        });

        if (!res.ok) {
          throw new Error(await extractErrorMessage(res, 'Failed to create category'));
        }

        return await res.json();
      } catch (err: any) {
        console.error('Live createCategory error:', err);
        throw err;
      }
    }

    // Mock Mode
    const categories = await this.getCategories();
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: data.name,
      description: data.description,
      parentCategory: data.parentCategory,
    };
    categories.push(newCat);
    safeStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    return newCat;
  }

  /**
   * Retrieves catalog products (with populated category details)
   * GET /api/products
   */
  public async getProducts(): Promise<Product[]> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl('/api/products');
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) return data;
        }
      } catch (err) {
        console.warn('Live getProducts failed, falling back to mock:', err);
      }
    }

    // Mock Mode
    const stored = safeStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return stored ? JSON.parse(stored) : INITIAL_PRODUCTS;
  }

  /**
   * Retrieves single product by ID
   * GET /api/products/:id
   */
  public async getProductById(id: string): Promise<Product | null> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl(`/api/products/${id}`);
        const res = await fetch(url);
        if (res.ok) return await res.json();
      } catch (err) {}
    }

    const products = await this.getProducts();
    return products.find((p) => p.id === id) || null;
  }

  /**
   * Creates a new product in the Catalog service (Admin only)
   * POST /api/products
   * Headers: Authorization: Bearer <token>
   * Body: { name, price, category, inventory, description, images? }
   */
  public async createProduct(data: {
    name: string;
    price: number;
    category: string;
    inventory: number;
    description: string;
    images?: string[];
  }): Promise<Product> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl('/api/products');
        const res = await fetch(url, {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify(data),
        });

        if (!res.ok) {
          throw new Error(await extractErrorMessage(res, 'Failed to create product'));
        }

        return await res.json();
      } catch (err: any) {
        console.error('Live createProduct error:', err);
        throw err;
      }
    }

    // Mock Mode
    const products = await this.getProducts();
    const newProd: Product = {
      id: `prod-${Date.now()}`,
      name: data.name,
      price: data.price,
      category: data.category,
      inventory: data.inventory,
      description: data.description,
      images: data.images?.length
        ? data.images
        : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'],
      version: 0,
    };
    products.unshift(newProd);
    safeStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    return newProd;
  }

  /**
   * Updates an existing product in the Catalog service (Admin only)
   * PUT /api/products/:id
   * Headers: Authorization: Bearer <token>
   * Body: { name, price, category, inventory, description, images? }
   */
  public async updateProduct(
    id: string,
    data: {
      name: string;
      price: number;
      category: string;
      inventory: number;
      description: string;
      images?: string[];
    }
  ): Promise<Product> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl(`/api/products/${id}`);
        const res = await fetch(url, {
          method: 'PUT',
          headers: this.getHeaders(),
          body: JSON.stringify(data),
        });

        if (!res.ok) {
          throw new Error(await extractErrorMessage(res, 'Failed to update product'));
        }

        return await res.json();
      } catch (err: any) {
        console.error('Live updateProduct error:', err);
        throw err;
      }
    }

    // Mock Mode
    const products = await this.getProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new Error('Product not found');
    }
    const updated: Product = {
      ...products[index],
      ...data,
      version: (products[index].version || 0) + 1,
    };
    products[index] = updated;
    safeStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    return updated;
  }

  // =========================================================================
  // 3. ORDERS SAGA SERVICE (/api/orders -> Orders Microservice on Port 3002)
  // =========================================================================

  /**
   * Retrieves orders for the currently authenticated user
   * GET /api/orders
   * Headers: Authorization: Bearer <token>
   */
  public async getOrders(): Promise<Order[]> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl('/api/orders');
        const res = await fetch(url, { headers: this.getHeaders() });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) return data;
        } else if (res.status === 401) {
          return [];
        }
      } catch (err) {
        console.warn('Live getOrders failed:', err);
      }
    }

    // Mock Mode
    const stored = safeStorage.getItem(STORAGE_KEYS.ORDERS);
    return stored ? JSON.parse(stored) : INITIAL_ORDERS;
  }

  /**
   * Retrieves a single order by ID
   * GET /api/orders/:orderId
   * Headers: Authorization: Bearer <token>
   */
  public async getOrderById(orderId: string): Promise<Order | null> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl(`/api/orders/${orderId}`);
        const res = await fetch(url, { headers: this.getHeaders() });
        if (res.ok) return await res.json();
      } catch (err) {
        console.warn('Live getOrderById failed:', err);
      }
    }

    const orders = await this.getOrders();
    return orders.find((o) => o.id === orderId) || null;
  }

  /**
   * Creates a SAGA order reserving a ticket/product (15-min TTL)
   * POST /api/orders
   * Headers: Authorization: Bearer <token>
   * Body: { ticketId: string }
   */
  public async createOrder(
    ticketId: string,
    customItem?: { name: string; price: number }
  ): Promise<Order> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl('/api/orders');
        const res = await fetch(url, {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify({ ticketId }),
        });

        if (!res.ok) {
          throw new Error(await extractErrorMessage(res, 'Order reservation failed'));
        }

        return await res.json();
      } catch (err: any) {
        console.error('Live createOrder error:', err);
        throw err;
      }
    }

    // Mock Mode (Simulates 15 min SAGA Expiration Window from backend)
    const expiration = new Date();
    expiration.setSeconds(expiration.getSeconds() + 15 * 60);

    const orders = await this.getOrders();
    const newOrder: Order = {
      id: `ord-${Date.now().toString(36).toUpperCase()}`,
      userId: INITIAL_USER.id,
      status: OrderStatus.Created,
      expiresAt: expiration.toISOString(),
      createdAt: new Date().toISOString(),
      ticket: {
        id: ticketId,
        title: customItem?.name || 'MicroMart Order Item',
        name: customItem?.name || 'MicroMart Order Item',
        price: customItem?.price || 99,
      },
      version: 0,
    };
    orders.unshift(newOrder);
    safeStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    return newOrder;
  }

  /**
   * Cancels a SAGA order, releasing the ticket reservation
   * DELETE /api/orders/:orderId
   * Headers: Authorization: Bearer <token>
   * Response: HTTP 204 No Content
   */
  public async cancelOrder(orderId: string): Promise<Order> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl(`/api/orders/${orderId}`);
        const res = await fetch(url, {
          method: 'DELETE',
          headers: this.getHeaders(),
        });

        // Backend responds with 204 No Content (empty body)
        if (res.status === 204 || res.ok) {
          let data: Order | null = null;
          try {
            const text = await res.text();
            if (text) {
              data = JSON.parse(text);
            }
          } catch {}

          return (
            data || {
              id: orderId,
              userId: '',
              status: OrderStatus.Cancelled,
              expiresAt: new Date().toISOString(),
              ticket: { id: '', price: 0 },
            }
          );
        }

        throw new Error(await extractErrorMessage(res, 'Failed to cancel order'));
      } catch (err: any) {
        console.error('Live cancelOrder error:', err);
        throw err;
      }
    }

    // Mock Mode
    const orders = await this.getOrders();
    const order = orders.find((o) => o.id === orderId);
    if (order) {
      order.status = OrderStatus.Cancelled;
      safeStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
      return order;
    }
    throw new Error('Order not found');
  }

  // =========================================================================
  // 4. PAYMENTS SERVICE (/api/payments -> Payments Microservice on Port 3003)
  // =========================================================================

  /**
   * Charges an order via Stripe through the Payments Microservice
   * POST /api/payments
   * Headers: Authorization: Bearer <token>
   * Body: { orderId: string, token: string }
   */
  public async createPayment(orderId: string, token: string = 'tok_visa'): Promise<{ id: string }> {
    if (this.mode === 'live') {
      try {
        const url = this.resolveUrl('/api/payments');
        const res = await fetch(url, {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify({ orderId, token }),
        });

        if (!res.ok) {
          throw new Error(await extractErrorMessage(res, 'Payment failed'));
        }

        return await res.json();
      } catch (err: any) {
        console.error('Live createPayment error:', err);
        throw err;
      }
    }

    // Mock Mode
    const orders = await this.getOrders();
    const order = orders.find((o) => o.id === orderId);
    if (order) {
      order.status = OrderStatus.Complete;
      safeStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    }
    return { id: `pay_${Date.now().toString(36)}` };
  }
}

export const api = new ApiService();
