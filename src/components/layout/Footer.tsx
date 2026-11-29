import React from 'react';
import { Category } from '../../types';

interface FooterProps {
  categories?: Category[];
  onSelectCategory?: (id: string | null) => void;
  onOpenOrders?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  categories = [],
  onSelectCategory,
  onOpenOrders,
}) => {
  const handleCategoryClick = (id: string | null) => {
    if (onSelectCategory) {
      onSelectCategory(id);
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#121212] text-white border-t-3 border-black mt-16 sm:mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand & Store Promise */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#FFE600] border-2 border-white flex items-center justify-center font-mono font-black text-black text-xl shadow-[2px_2px_0px_0px_#FFF]">
                M
              </div>
              <span className="font-mono font-black text-xl tracking-tight uppercase text-white">
                MICROMART
              </span>
            </div>
            <p className="text-xs sm:text-sm font-sans text-neutral-400 max-w-md leading-relaxed">
              Modern essentials across electronics, heavyweight apparel, home goods, and everyday carry. Curated products built for daily reliability.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="px-2.5 py-1 bg-neutral-900 border border-neutral-700 text-xs font-mono text-neutral-300">
                Free Express Shipping
              </span>
              <span className="px-2.5 py-1 bg-neutral-900 border border-neutral-700 text-xs font-mono text-neutral-300">
                30-Day Returns
              </span>
              <span className="px-2.5 py-1 bg-neutral-900 border border-neutral-700 text-xs font-mono text-neutral-300">
                2-Year Warranty
              </span>
              <span className="px-2.5 py-1 bg-neutral-900 border border-neutral-700 text-xs font-mono text-[#FFE600]">
                15% Off: NEO10
              </span>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h4 className="font-mono font-black text-xs uppercase tracking-widest text-[#FFE600] mb-3">
              SHOP DEPARTMENTS
            </h4>
            <ul className="space-y-2 text-xs font-mono text-neutral-400">
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick(null)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  All Products
                </button>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(cat.id)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-mono font-black text-xs uppercase tracking-widest text-[#FFE600] mb-3">
              CUSTOMER CARE
            </h4>
            <div className="p-3 bg-neutral-900 border border-neutral-700 font-mono text-xs space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Express Delivery</span>
                <span className="text-[#22C55E] font-bold">FREE</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Return Window</span>
                <span className="text-neutral-200 font-bold">30 DAYS</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Checkout</span>
                <span className="text-[#22C55E] font-bold">ENCRYPTED</span>
              </div>
              {onOpenOrders && (
                <button
                  type="button"
                  onClick={onOpenOrders}
                  className="w-full mt-1 py-1.5 bg-[#FFE600] text-black font-bold text-center hover:bg-white transition-colors cursor-pointer"
                >
                  Track Your Orders
                </button>
              )}
            </div>
          </div>

        </div>

        <div className="border-t border-neutral-800 mt-8 sm:mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-neutral-500 gap-4 text-center sm:text-left">
          <p>© {new Date().getFullYear()} MicroMart Store. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="hover:text-white transition-colors cursor-pointer">Shipping & Returns</span>
            <span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
