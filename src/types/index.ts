export interface User {
  id: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  isAdmin?: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  parentCategory?: string | Category;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  inventory: number;
  description: string;
  category: string | Category;
  images?: string[];
  version?: number;
}

export enum OrderStatus {
  Created = 'created',
  Cancelled = 'cancelled',
  AwaitingPayment = 'awaiting:payment',
  Complete = 'complete',
}

export interface OrderTicket {
  id: string;
  title?: string;
  name?: string;
  price: number;
  version?: number;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  expiresAt: string;
  ticket: OrderTicket;
  version?: number;
  createdAt?: string;
}

export interface Payment {
  id: string;
  orderId: string;
  stripeId: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type BackendMode = 'live' | 'mock';

export interface ServiceHealthStatus {
  auth: boolean;
  catalog: boolean;
  orders: boolean;
  payments: boolean;
  details?: Record<string, string>;
}

export interface BackendStatus {
  mode: BackendMode;
  isLiveAvailable: boolean;
  activeEndpoint: string;
  services?: ServiceHealthStatus;
  lastChecked?: Date;
}
