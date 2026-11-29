import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { CartProvider, useCart } from '../context/CartContext';
import { Product } from '../types';

const mockProduct: Product = {
  id: 'prod-test-1',
  name: 'Test Mechanical Keyboard',
  price: 100,
  inventory: 10,
  description: 'Test product description',
  category: 'cat-1',
};

describe('CartContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes with an empty cart', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }) => <CartProvider>{children}</CartProvider>,
    });

    expect(result.current.items).toEqual([]);
    expect(result.current.itemCount).toBe(0);
    expect(result.current.total).toBe(0);
  });

  it('adds item to cart and updates count and subtotal', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }) => <CartProvider>{children}</CartProvider>,
    });

    act(() => {
      result.current.addItem(mockProduct, 2);
    });

    expect(result.current.items.length).toBe(1);
    expect(result.current.itemCount).toBe(2);
    expect(result.current.subtotal).toBe(200);
    expect(result.current.total).toBe(200);
  });

  it('updates quantity and recalculates correctly', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }) => <CartProvider>{children}</CartProvider>,
    });

    act(() => {
      result.current.addItem(mockProduct, 1);
    });

    act(() => {
      result.current.updateQuantity(mockProduct.id, 5);
    });

    expect(result.current.itemCount).toBe(5);
    expect(result.current.subtotal).toBe(500);

    act(() => {
      result.current.updateQuantity(mockProduct.id, 0);
    });

    expect(result.current.items.length).toBe(0);
    expect(result.current.itemCount).toBe(0);
  });

  it('applies discount code [NEO10] for 15% discount', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }) => <CartProvider>{children}</CartProvider>,
    });

    act(() => {
      result.current.addItem(mockProduct, 1); // $100
    });

    let success = false;
    act(() => {
      success = result.current.applyDiscountCode('NEO10');
    });

    expect(success).toBe(true);
    expect(result.current.discountAmount).toBe(15);
    expect(result.current.total).toBe(85);
  });
});
