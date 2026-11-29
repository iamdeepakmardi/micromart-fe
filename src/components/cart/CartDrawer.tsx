import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { Button } from '../common/Button';
import { X, Trash2, Plus, Minus, ArrowRight, Tag, ShoppingBag } from 'lucide-react';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onProceedToCheckout }) => {
  const {
    items,
    isOpen,
    setIsOpen,
    removeItem,
    updateQuantity,
    subtotal,
    discountCode,
    discountAmount,
    applyDiscountCode,
    total,
  } = useCart();

  const [inputCode, setInputCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState(false);

  if (!isOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const ok = applyDiscountCode(inputCode);
    if (ok) {
      setCouponSuccess(true);
      setInputCode('');
    } else {
      setCouponError('Invalid code. Try [NEO10] or [MICROMART]');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-fade-in">
      {/* Click outside to dismiss */}
      <div className="absolute inset-0" onClick={() => setIsOpen(false)} aria-hidden="true" />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-full sm:w-screen sm:max-w-md bg-[#FAFAF9] border-l-3 border-black shadow-[-6px_0px_0px_0px_#000] sm:shadow-[-8px_0px_0px_0px_#000] flex flex-col justify-between animate-drawer-in">
          
          {/* Header */}
          <div className="bg-[#FFE600] px-4 sm:px-6 py-3.5 sm:py-4 border-b-3 border-black flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 stroke-[2.5]" />
              <h2 className="font-mono font-black text-base sm:text-lg tracking-wider uppercase text-black">
                SHOPPING CART ({items.length})
              </h2>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close cart drawer"
              className="w-8 h-8 flex items-center justify-center bg-white border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-neutral-200 active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <X className="w-4 h-4 text-black stroke-[3]" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-3 sm:space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="w-16 h-16 mx-auto bg-neutral-100 border-2 border-black flex items-center justify-center shadow-[3px_3px_0px_0px_#000]">
                  <ShoppingBag className="w-8 h-8 text-neutral-500 stroke-[2]" />
                </div>
                <h3 className="font-mono font-black text-base uppercase">Your cart is empty</h3>
                <p className="text-xs text-neutral-600 font-sans max-w-xs mx-auto">
                  Looks like you haven’t added anything yet. Browse our collection to find something you’ll love.
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="mt-4"
                >
                  Continue Shopping
                </Button>
              </div>
            ) : (
              items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="bg-white border-2 border-black p-3 sm:p-3.5 shadow-[3px_3px_0px_0px_#000] flex gap-3 sm:gap-3.5 hover:translate-x-[-1px] transition-transform"
                >
                  <img
                    src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80'}
                    alt={product.name}
                    className="w-16 h-16 sm:w-18 sm:h-18 object-cover border-2 border-black shrink-0 bg-neutral-100"
                  />

                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-mono font-bold text-xs text-black line-clamp-1 pr-1">
                          {product.name}
                        </h4>
                        <button
                          onClick={() => removeItem(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="text-neutral-400 hover:text-red-600 transition-colors p-1 -m-1"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-mono font-black text-xs sm:text-sm text-black">
                        ${product.price.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-black/10">
                      <div className="flex items-center border border-black bg-neutral-50 shadow-[1px_1px_0px_0px_#000]">
                        <button
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label={`Decrease quantity for ${product.name}`}
                          className="px-2.5 py-1 hover:bg-[#FFE600] active:bg-black active:text-[#FFE600] font-mono font-bold text-xs transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 py-1 font-mono font-bold text-xs border-x border-black bg-white select-none min-w-[2rem] text-center">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label={`Increase quantity for ${product.name}`}
                          className="px-2.5 py-1 hover:bg-[#FFE600] active:bg-black active:text-[#FFE600] font-mono font-bold text-xs transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-mono font-black text-xs sm:text-sm">
                        ${(product.price * quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Calculations */}
          {items.length > 0 && (
            <div className="p-4 sm:p-6 bg-white border-t-3 border-black space-y-3.5 shrink-0 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {/* Voucher Code Form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    placeholder="PROMO CODE (e.g. NEO10)"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    className="neo-input pl-8 py-1.5 text-xs font-mono uppercase"
                  />
                </div>
                <Button type="submit" variant="secondary" size="sm" className="py-1 px-3">
                  Apply
                </Button>
              </form>

              {couponSuccess && (
                <p className="text-[11px] font-mono font-bold text-green-700 animate-slide-down">
                  ✓ Voucher applied: 15% discount active
                </p>
              )}
              {couponError && (
                <p className="text-[11px] font-mono font-bold text-red-600 animate-slide-down">
                  {couponError}
                </p>
              )}

              {/* Totals Breakdown */}
              <div className="space-y-1.5 font-mono text-xs border-y-2 border-black/10 py-2.5">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-700 font-bold">
                    <span>Discount ({discountCode})</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-600">
                  <span>Shipping</span>
                  <span className="text-[#22C55E] font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-sm sm:text-base font-black text-black pt-1 border-t border-black/10">
                  <span>ESTIMATED TOTAL</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout Trigger */}
              <Button
                variant="primary"
                size="lg"
                className="w-full text-sm sm:text-base font-mono justify-center"
                onClick={() => {
                  setIsOpen(false);
                  onProceedToCheckout();
                }}
              >
                <span>PROCEED TO CHECKOUT</span>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </Button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
