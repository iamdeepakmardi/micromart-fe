import React, { useState, useEffect, useMemo } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { MarqueeTicker } from './components/layout/MarqueeTicker';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { FilterBar } from './components/catalog/FilterBar';
import { ProductGrid } from './components/catalog/ProductGrid';
import { ProductDetailModal } from './components/catalog/ProductDetailModal';
import { CartDrawer } from './components/cart/CartDrawer';
import { CheckoutModal } from './components/checkout/CheckoutModal';
import { OrderHistoryModal } from './components/orders/OrderHistoryModal';
import { AuthModal } from './components/auth/AuthModal';
import { AdminModal } from './components/admin/AdminModal';
import { BackendConfigModal } from './components/common/BackendConfigModal';
import { ToastContainer, ToastMessage } from './components/common/Toast';
import { api } from './services/api';
import { Product, Category, BackendMode } from './types';
import { ArrowDownRight, Sparkles, X } from 'lucide-react';
import { useCart } from './context/CartContext';

export const MainContent: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [backendMode, setBackendMode] = useState<BackendMode>(api.getMode());

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const { setIsOpen: setIsCartOpen } = useCart();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Toast notifications state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (title: string, message?: string, type: 'success' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadCatalogData = async () => {
    setIsLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        api.getProducts(),
        api.getCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      console.error('Failed to load catalog data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCatalogData();
  }, [backendMode]);

  // Keyboard shortcut listener for search '/'
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
        if (searchInput) searchInput.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filtered & Sorted Products computation
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          if (!matchName && !matchDesc) return false;
        }

        // Category filter
        if (selectedCategory) {
          const catId = typeof p.category === 'object' ? (p.category as Category).id : p.category;
          if (catId !== selectedCategory) return false;
        }

        // Stock filter
        if (inStockOnly && p.inventory <= 0) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        return 0; // featured/default
      });
  }, [products, searchQuery, selectedCategory, inStockOnly, sortBy]);

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF9] text-[#121212]">
      {/* Top Ticker */}
      <MarqueeTicker />

      {/* Navigation Bar */}
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
        
        {/* Storefront Hero Section */}
        <section className="mb-8 sm:mb-12">
          <div className="neo-box bg-[#FFE600] p-5 sm:p-8 md:p-10 border-3 border-black relative overflow-hidden">
            {/* Background geometric accents */}
            <div className="absolute -right-8 -bottom-8 w-36 h-36 sm:w-48 sm:h-48 bg-black/10 rounded-full pointer-events-none" />
            <div className="absolute right-6 sm:right-12 top-6 hidden lg:flex flex-col gap-2 font-mono text-xs font-black">
              <span className="bg-white px-2.5 py-1 border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-1 transition-transform">
                NEW SEASON DROP
              </span>
              <span className="bg-[#86EFAC] px-2.5 py-1 border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-1 transition-transform">
                FREE EXPRESS SHIPPING
              </span>
              <span className="bg-[#DDD6FE] px-2.5 py-1 border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-1 transition-transform">
                15% OFF: NEO10
              </span>
            </div>

            <div className="max-w-2xl space-y-3.5 sm:space-y-4">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-black text-[#FFE600] px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs font-mono font-black uppercase tracking-wider flex-wrap leading-tight">
                <Sparkles className="w-3.5 h-3.5 text-[#FFE600] shrink-0" />
                <span>SEASONAL COLLECTION • 15% OFF WITH CODE NEO10</span>
              </div>

              <h1 className="font-mono font-black text-2xl xs:text-3xl sm:text-5xl lg:text-6xl text-black uppercase tracking-tight leading-none">
                EVERYDAY GEAR <br className="hidden xs:inline" />
                <span className="bg-white px-1.5 sm:px-2 border-3 border-black inline-block mt-1 sm:mt-1.5 shadow-[3px_3px_0px_0px_#000] sm:shadow-[4px_4px_0px_0px_#000]">
                  BUILT TO LAST.
                </span>
              </h1>

              <p className="font-sans text-xs sm:text-sm md:text-base text-neutral-800 font-medium max-w-lg pt-1 sm:pt-2 leading-relaxed">
                Curated electronics, heavyweight apparel, and modern home essentials—shipped free to your door with easy 30-day returns.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href="#catalog"
                  className="neo-btn bg-black text-[#FFE600] px-5 py-2.5 text-xs sm:text-sm font-mono uppercase tracking-wider gap-2"
                >
                  <span>Shop Collection</span>
                  <ArrowDownRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory(categories[0]?.id || null);
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="neo-btn bg-white text-black px-4 py-2.5 text-xs sm:text-sm font-mono uppercase tracking-wider"
                >
                  Browse Tech
                </button>
              </div>

              {/* Store Guarantees Bar */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 pt-3 sm:pt-4 font-mono text-xs">
                <div className="bg-white border-2 border-black p-2 sm:p-2.5 shadow-[2px_2px_0px_0px_#000]">
                  <span className="text-[9px] sm:text-[10px] text-neutral-500 uppercase block font-bold">Shipping</span>
                  <span className="text-sm sm:text-base font-black text-black">FREE EXPRESS</span>
                </div>
                <div className="bg-white border-2 border-black p-2 sm:p-2.5 shadow-[2px_2px_0px_0px_#000]">
                  <span className="text-[9px] sm:text-[10px] text-neutral-500 uppercase block font-bold">Returns</span>
                  <span className="text-sm sm:text-base font-black text-black">30-DAY EASY</span>
                </div>
                <div className="bg-white border-2 border-black p-2 sm:p-2.5 shadow-[2px_2px_0px_0px_#000]">
                  <span className="text-[9px] sm:text-[10px] text-neutral-500 uppercase block font-bold">Warranty</span>
                  <span className="text-sm sm:text-base font-black text-black">2-YEAR COVER</span>
                </div>
                <div className="bg-white border-2 border-black p-2 sm:p-2.5 shadow-[2px_2px_0px_0px_#000]">
                  <span className="text-[9px] sm:text-[10px] text-neutral-500 uppercase block font-bold">Promo Code</span>
                  <span className="text-sm sm:text-base font-black text-green-700">NEO10 (15%)</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Catalog Section Header with active filter chips */}
        <div id="catalog" className="scroll-mt-24 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 bg-black shrink-0" />
            <h2 className="font-mono font-black text-lg sm:text-xl uppercase tracking-tight">
              SHOP COLLECTION ({filteredProducts.length} ITEMS)
            </h2>
          </div>

          {/* Active search or category pill */}
          {(searchQuery || selectedCategory || inStockOnly) && (
            <div className="flex items-center gap-2 flex-wrap">
              {searchQuery && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-neutral-200 border border-black text-xs font-mono font-bold">
                  "{searchQuery}"
                  <button onClick={() => setSearchQuery('')} className="hover:text-red-600">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {activeCategoryObj && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#FFE600] border border-black text-xs font-mono font-bold">
                  {activeCategoryObj.name}
                  <button onClick={() => setSelectedCategory(null)} className="hover:text-red-600">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {inStockOnly && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#86EFAC] border border-black text-xs font-mono font-bold">
                  In-Stock
                  <button onClick={() => setInStockOnly(false)} className="hover:text-red-600">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Filter & Sorting Controls */}
        <FilterBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          inStockOnly={inStockOnly}
          onToggleInStock={() => setInStockOnly(!inStockOnly)}
          totalCount={products.length}
        />

        {/* Product Grid */}
        <ProductGrid
          products={filteredProducts}
          categories={categories}
          onQuickView={(p) => setQuickViewProduct(p)}
          isLoading={isLoading}
        />

      </main>

      {/* Cart Drawer */}
      <CartDrawer
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* Modals */}
      <ProductDetailModal
        product={quickViewProduct}
        categories={categories}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderComplete={(order) => {
          setIsCheckoutOpen(false);
          setIsOrdersOpen(true);
          addToast('Order Confirmed!', `Order #${order.id.slice(-8).toUpperCase()} has been placed.`);
        }}
      />

      <OrderHistoryModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        categories={categories}
        products={products}
        onRefreshCatalog={() => {
          loadCatalogData();
          addToast('Catalog Updated', 'Store catalog has been refreshed');
        }}
      />

      <BackendConfigModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onModeChange={(m) => {
          setBackendMode(m);
          addToast('Data Source Updated', `Switched to ${m === 'live' ? 'Live Server' : 'Demo Storefront'}`);
        }}
      />

      {/* Interactive Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Footer */}
      <Footer
        categories={categories}
        onSelectCategory={setSelectedCategory}
        onOpenOrders={() => setIsOrdersOpen(true)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <MainContent />
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
