import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, User, Shield, Settings, Search, PackageCheck, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onOpenOrders: () => void;
  onOpenSettings: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCart,
  onOpenAuth,
  onOpenAdmin,
  onOpenOrders,
  onOpenSettings,
  searchQuery,
  onSearchChange,
}) => {
  const { user, isAdmin, signOut } = useAuth();
  const { itemCount } = useCart();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [badgeBouncing, setBadgeBouncing] = useState(false);
  const prevCountRef = useRef(itemCount);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Trigger bounce animation when cart item count changes
  useEffect(() => {
    if (itemCount !== prevCountRef.current) {
      setBadgeBouncing(true);
      const timer = setTimeout(() => setBadgeBouncing(false), 400);
      prevCountRef.current = itemCount;
      return () => clearTimeout(timer);
    }
  }, [itemCount]);

  // Focus mobile search input when opened
  useEffect(() => {
    if (isMobileSearchOpen) {
      setTimeout(() => mobileSearchInputRef.current?.focus(), 50);
    }
  }, [isMobileSearchOpen]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    if (showUserDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showUserDropdown]);

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF9] border-b-3 border-black transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 gap-2 sm:gap-4 py-2">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#FFE600] border-3 border-black shadow-[3px_3px_0px_0px_#000] flex items-center justify-center font-mono font-black text-xl sm:text-2xl group-hover:bg-black group-hover:text-[#FFE600] transition-all duration-150">
                M
              </div>
              <div className="flex flex-col">
                <span className="font-mono font-black text-lg sm:text-xl tracking-tighter text-black uppercase leading-none">
                  MICRO<span className="bg-[#FFE600] px-1 border-2 border-black ml-0.5">MART</span>
                </span>
                <span className="text-[9px] sm:text-[10px] font-mono font-bold tracking-wider text-neutral-600 uppercase hidden xs:inline-block">
                  Curated Everyday Goods
                </span>
              </div>
            </a>
          </div>

          {/* Desktop Search Bar */}
          <div className="flex-1 max-w-md hidden md:block mx-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              <input
                type="text"
                placeholder="Search products... (press /)"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="neo-input pl-9 pr-12 text-xs font-mono"
              />
              <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono font-bold bg-neutral-100 border border-black shadow-[1px_1px_0px_0px_#000] pointer-events-none">
                /
              </kbd>
            </div>
          </div>

          {/* Actions & Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            
            {/* Mobile Search Toggle Button */}
            <button
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
              className={`md:hidden neo-btn p-2 text-xs font-mono ${
                isMobileSearchOpen ? 'bg-black text-[#FFE600]' : 'bg-white text-black'
              }`}
              aria-label="Toggle mobile search"
              title="Search store"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Orders Icon Button */}
            <button
              onClick={onOpenOrders}
              className="neo-btn bg-white px-2 sm:px-3 py-1.5 text-xs font-mono flex items-center gap-1.5"
              title="View your orders"
              aria-label="Orders"
            >
              <PackageCheck className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Orders</span>
            </button>

            {/* Admin Management (if admin) */}
            {isAdmin && (
              <button
                onClick={onOpenAdmin}
                className="neo-btn bg-[#FB7185] px-2 sm:px-3 py-1.5 text-xs font-mono flex items-center gap-1.5 text-black"
                title="Manage store catalog"
                aria-label="Admin"
              >
                <Shield className="w-4 h-4 stroke-[2.5] shrink-0" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            {/* User Auth Menu (Desktop) */}
            <div className="relative hidden sm:block" ref={userDropdownRef}>
              {user ? (
                <div>
                  <button
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    className="neo-btn bg-white px-2.5 sm:px-3 py-1.5 text-xs font-mono flex items-center gap-1.5"
                    aria-label="User account"
                  >
                    <User className="w-4 h-4 shrink-0" />
                    <span className="font-bold truncate max-w-[100px]">@{user.username}</span>
                    {isAdmin && <span className="bg-[#FFE600] text-[9px] px-1 font-bold border border-black">ADM</span>}
                  </button>

                  {showUserDropdown && (
                    <div className="absolute right-0 mt-2 w-52 bg-white border-3 border-black shadow-[4px_4px_0px_0px_#000] p-2 space-y-1 z-50 animate-slide-down font-mono text-xs">
                      <div className="p-2 border-b-2 border-black/10 bg-neutral-50 mb-1">
                        <p className="font-bold truncate">
                          {[user.firstName, user.lastName].filter(Boolean).join(' ') || `@${user.username}`}
                        </p>
                        <p className="text-[10px] text-neutral-500 truncate">{user.email}</p>
                      </div>
                      <button
                        onClick={() => { setShowUserDropdown(false); onOpenOrders(); }}
                        className="w-full text-left p-2 font-bold hover:bg-[#FFE600] transition-colors flex items-center gap-2"
                      >
                        <PackageCheck className="w-3.5 h-3.5" />
                        <span>Your Orders</span>
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            onClick={() => { setShowUserDropdown(false); onOpenAdmin(); }}
                            className="w-full text-left p-2 font-bold hover:bg-[#FB7185] transition-colors flex items-center gap-2"
                          >
                            <Shield className="w-3.5 h-3.5" />
                            <span>Store Admin</span>
                          </button>
                          <button
                            onClick={() => { setShowUserDropdown(false); onOpenSettings(); }}
                            className="w-full text-left p-2 font-bold hover:bg-[#DDD6FE] transition-colors flex items-center gap-2"
                          >
                            <Settings className="w-3.5 h-3.5" />
                            <span>Store Data Source</span>
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => { setShowUserDropdown(false); signOut(); }}
                        className="w-full text-left p-2 font-bold text-red-600 hover:bg-neutral-100 transition-colors border-t border-black/10"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={onOpenAuth}
                  className="neo-btn bg-white px-3 py-1.5 text-xs font-mono flex items-center gap-1.5"
                >
                  <User className="w-4 h-4 shrink-0" />
                  <span>Sign In</span>
                </button>
              )}
            </div>

            {/* Cart Trigger Button */}
            <button
              onClick={onOpenCart}
              className="neo-btn bg-[#FFE600] text-black px-2.5 sm:px-3.5 py-1.5 text-xs font-mono flex items-center gap-1.5 sm:gap-2 group relative"
              aria-label={`Shopping Cart with ${itemCount} items`}
            >
              <ShoppingBag className="w-4 h-4 stroke-[2.5] shrink-0 group-hover:scale-110 transition-transform duration-150" />
              <span className="font-extrabold hidden sm:inline">CART</span>
              <span
                className={`min-w-5 h-5 px-1 rounded-none bg-black text-[#FFE600] font-mono font-black text-xs flex items-center justify-center border border-black shadow-[1px_1px_0px_0px_#000] transition-transform ${
                  badgeBouncing ? 'animate-badge-bounce bg-[#FFE600] text-black' : ''
                }`}
              >
                {itemCount}
              </span>
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="sm:hidden neo-btn bg-white p-2 text-xs font-mono"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4 stroke-[2.5]" /> : <Menu className="w-4 h-4 stroke-[2.5]" />}
            </button>

          </div>

        </div>

        {/* Mobile Search Expandable Bar */}
        {isMobileSearchOpen && (
          <div className="md:hidden pb-3 pt-1 border-t-2 border-black/10 animate-slide-down">
            <div className="relative flex items-center">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              <input
                ref={mobileSearchInputRef}
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="neo-input pl-9 pr-9 text-xs font-mono py-2"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-500 hover:text-black"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mobile Navigation Sheet */}
        {isMobileMenuOpen && (
          <div className="sm:hidden pb-4 pt-2 border-t-2 border-black/10 space-y-2 animate-slide-down font-mono text-xs">
            {/* User auth options */}
            {user ? (
              <div className="p-2.5 bg-white border-2 border-black shadow-[2px_2px_0px_0px_#000] space-y-2">
                <div className="flex items-center justify-between pb-1.5 border-b border-black/10">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-bold truncate">@{user.username}</span>
                  </div>
                  {isAdmin && <span className="bg-[#FB7185] text-[9px] px-1 font-bold border border-black shrink-0">ADMIN</span>}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => { setIsMobileMenuOpen(false); onOpenOrders(); }}
                    className="neo-btn bg-neutral-100 p-2 text-left text-[11px] font-bold flex items-center gap-1.5"
                  >
                    <PackageCheck className="w-3.5 h-3.5" /> Orders
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => { setIsMobileMenuOpen(false); onOpenAdmin(); }}
                      className="neo-btn bg-[#FB7185] p-2 text-left text-[11px] font-bold flex items-center gap-1.5"
                    >
                      <Shield className="w-3.5 h-3.5" /> Admin
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      onClick={() => { setIsMobileMenuOpen(false); onOpenSettings(); }}
                      className="neo-btn bg-[#DDD6FE] p-2 text-left text-[11px] font-bold flex items-center gap-1.5"
                    >
                      <Settings className="w-3.5 h-3.5" /> Data Source
                    </button>
                  )}
                </div>
                <button
                  onClick={() => { setIsMobileMenuOpen(false); signOut(); }}
                  className="w-full text-center py-1.5 text-red-600 font-bold hover:bg-neutral-100 border border-red-300"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { setIsMobileMenuOpen(false); onOpenOrders(); }}
                    className="neo-btn bg-white p-2 text-left text-[11px] font-bold flex items-center gap-1.5"
                  >
                    <PackageCheck className="w-3.5 h-3.5" /> Your Orders
                  </button>
                  <button
                    onClick={() => { setIsMobileMenuOpen(false); onOpenCart(); }}
                    className="neo-btn bg-neutral-100 p-2 text-left text-[11px] font-bold flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> View Cart ({itemCount})
                  </button>
                </div>
                <button
                  onClick={() => { setIsMobileMenuOpen(false); onOpenAuth(); }}
                  className="w-full neo-btn bg-[#FFE600] p-2.5 font-bold flex items-center justify-center gap-2"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In or Register</span>
                </button>
              </div>
            )}

            <div className="flex items-center justify-between px-1 text-[10px] text-neutral-500 pt-1 font-mono">
              <span>Free express shipping on all orders</span>
              <span>Code: NEO10</span>
            </div>
          </div>
        )}

      </div>
    </header>
  );
};
