import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Navbar } from '../components/layout/Navbar';
import { CartProvider } from '../context/CartContext';
import { AuthProvider } from '../context/AuthContext';

describe('Navbar Component', () => {
  const defaultProps = {
    onOpenCart: vi.fn(),
    onOpenAuth: vi.fn(),
    onOpenAdmin: vi.fn(),
    onOpenOrders: vi.fn(),
    onOpenSettings: vi.fn(),
    searchQuery: '',
    onSearchChange: vi.fn(),
  };

  const renderNavbar = (props = defaultProps) => {
    return render(
      <AuthProvider>
        <CartProvider>
          <Navbar {...props} />
        </CartProvider>
      </AuthProvider>
    );
  };

  it('renders branding and cart trigger', () => {
    renderNavbar();
    expect(screen.getByText(/MICRO/i)).toBeInTheDocument();
    expect(screen.getByText('MART')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /shopping cart/i })).toBeInTheDocument();
  });

  it('toggles mobile search input when mobile search button is clicked', () => {
    renderNavbar();
    const toggleBtn = screen.getByLabelText('Toggle mobile search');
    fireEvent.click(toggleBtn);

    const mobileInput = screen.getByPlaceholderText('Search products...');
    expect(mobileInput).toBeInTheDocument();
  });

  it('toggles mobile navigation menu sheet', () => {
    renderNavbar();
    const menuBtn = screen.getByLabelText('Toggle navigation menu');
    fireEvent.click(menuBtn);

    expect(screen.getByText(/Your Orders/i)).toBeInTheDocument();
    expect(screen.getByText(/Sign In or Register/i)).toBeInTheDocument();
  });

  it('triggers onOpenCart callback when cart button is clicked', () => {
    const onOpenCart = vi.fn();
    renderNavbar({ ...defaultProps, onOpenCart });

    const cartBtn = screen.getByRole('button', { name: /shopping cart/i });
    fireEvent.click(cartBtn);

    expect(onOpenCart).toHaveBeenCalled();
  });
});
