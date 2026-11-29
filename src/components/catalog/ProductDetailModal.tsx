import React, { useState } from 'react';
import { Product, Category } from '../../types';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Plus, Minus, ShoppingBag, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { useCart } from '../../context/CartContext';

interface ProductDetailModalProps {
  product: Product | null;
  categories: Category[];
  isOpen: boolean;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  categories,
  isOpen,
  onClose,
}) => {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  if (!product) return null;

  const images = product.images?.length
    ? product.images
    : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'];

  const categoryName = typeof product.category === 'object'
    ? (product.category as Category).name
    : categories.find((c) => c.id === product.category)?.name;

  const handleAddToCart = () => {
    addItem(product, quantity);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="PRODUCT DETAILS" maxWidth="max-w-3xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        
        {/* Images Column */}
        <div className="space-y-3">
          <div className="aspect-[4/3] sm:aspect-square bg-neutral-100 border-3 border-black shadow-[4px_4px_0px_0px_#000] overflow-hidden">
            <img
              src={images[selectedImageIndex] || images[0]}
              alt={product.name}
              className="w-full h-full object-cover object-center transition-all duration-300"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImageIndex(i)}
                  className={`w-14 h-14 sm:w-16 sm:h-16 border-2 border-black overflow-hidden shrink-0 transition-all ${
                    selectedImageIndex === i
                      ? 'ring-2 ring-black shadow-[2px_2px_0px_0px_#FFE600] scale-105'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Column */}
        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {categoryName && <Badge variant="yellow">{categoryName}</Badge>}
              <Badge variant={product.inventory > 0 ? 'mint' : 'pink'}>
                {product.inventory > 0 ? `IN STOCK (${product.inventory})` : 'OUT OF STOCK'}
              </Badge>
            </div>

            <h1 className="font-mono font-black text-xl sm:text-2xl text-black leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-mono font-black text-2xl sm:text-3xl text-black">
                ${product.price.toFixed(2)}
              </span>
              <span className="text-[10px] sm:text-xs font-mono text-neutral-500 uppercase">
                USD • Free Express Shipping
              </span>
            </div>

            <p className="text-xs sm:text-sm font-sans text-neutral-700 leading-relaxed pt-2 border-t-2 border-black/10">
              {product.description}
            </p>

            {/* Feature Perks */}
            <div className="bg-white border-2 border-black p-2.5 sm:p-3 space-y-2 text-[11px] sm:text-xs font-mono mt-3 shadow-[2px_2px_0px_0px_#000]">
              <div className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black shrink-0" />
                <span>Free express shipping with order tracking</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black shrink-0" />
                <span>2-year MicroMart product warranty</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black shrink-0" />
                <span>30-day hassle-free returns & exchanges</span>
              </div>
            </div>
          </div>

          {/* Add to Cart Actions */}
          <div className="pt-3 sm:pt-4 border-t-3 border-black space-y-3">
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold text-xs uppercase">Quantity:</span>
              <div className="flex items-center border-2 border-black bg-white shadow-[2px_2px_0px_0px_#000]">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1.5 hover:bg-[#FFE600] active:bg-black active:text-white font-mono font-black transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 py-1.5 font-mono font-extrabold text-sm border-x-2 border-black select-none min-w-[2.5rem] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(product.inventory, quantity + 1))}
                  className="px-3 py-1.5 hover:bg-[#FFE600] active:bg-black active:text-white font-mono font-black transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full text-sm sm:text-base justify-center"
              disabled={product.inventory <= 0}
              onClick={handleAddToCart}
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              <span>ADD TO CART • ${(product.price * quantity).toFixed(2)}</span>
            </Button>
          </div>

        </div>

      </div>
    </Modal>
  );
};
