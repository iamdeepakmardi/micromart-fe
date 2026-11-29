import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProductCard } from '../components/catalog/ProductCard';
import { CartProvider } from '../context/CartContext';
import { Product } from '../types';

const product: Product = {
  id: 'prod-split-kb',
  name: 'Ergonomic Split Keypad',
  price: 199.99,
  inventory: 5,
  description: 'Custom mechanical switches with OLED screens',
  category: 'cat-1',
};

describe('ProductCard component', () => {
  it('renders product information, price and low stock badge', () => {
    const handleQuickView = vi.fn();
    render(
      <CartProvider>
        <ProductCard
          product={product}
          categoryName="Electronics"
          onQuickView={handleQuickView}
        />
      </CartProvider>
    );

    expect(screen.getByText('Ergonomic Split Keypad')).toBeInTheDocument();
    expect(screen.getByText('$199.99')).toBeInTheDocument();
    expect(screen.getByText('Electronics')).toBeInTheDocument();
    expect(screen.getByText('ONLY 5 LEFT')).toBeInTheDocument();
  });

  it('triggers quick view modal on click', () => {
    const handleQuickView = vi.fn();
    render(
      <CartProvider>
        <ProductCard
          product={product}
          categoryName="Electronics"
          onQuickView={handleQuickView}
        />
      </CartProvider>
    );

    const quickViewBtn = screen.getByText('Quick View');
    fireEvent.click(quickViewBtn);
    expect(handleQuickView).toHaveBeenCalledWith(product);
  });
});
