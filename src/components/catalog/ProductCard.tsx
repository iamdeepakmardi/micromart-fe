import React from 'react';
import { Product } from '../../types';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Eye, Plus } from 'lucide-react';
import { useCart } from '../../context/CartContext';

interface ProductCardProps {
  product: Product;
  categoryName?: string;
  onQuickView: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  categoryName,
  onQuickView,
}) => {
  const { addItem } = useCart();
  const image = product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';
  const isOutOfStock = product.inventory <= 0;
  const isLowStock = product.inventory > 0 && product.inventory <= 10;

  return (
    <div className="neo-box neo-box-hover group flex flex-col justify-between overflow-hidden relative bg-white">
      {/* Top Banner Tag */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start pointer-events-none">
        {categoryName && (
          <Badge variant="yellow" className="text-[10px]">
            {categoryName}
          </Badge>
        )}
        {isOutOfStock ? (
          <Badge variant="pink" className="text-[10px]">
            OUT OF STOCK
          </Badge>
        ) : isLowStock ? (
          <Badge variant="pink" className="text-[10px] animate-pulse">
            ONLY {product.inventory} LEFT
          </Badge>
        ) : null}
      </div>

      {/* Image Area - Click opens quick view for touch accessibility & desktop ease */}
      <div
        onClick={() => onQuickView(product)}
        className="relative aspect-[4/3] w-full overflow-hidden border-b-3 border-black bg-neutral-100 cursor-pointer"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') onQuickView(product); }}
        aria-label={`View details for ${product.name}`}
      >
        <img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300 ease-out"
          loading="lazy"
        />

        {/* Quick View Button overlay (Desktop hover & keyboard focus) */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 text-white font-mono font-bold text-xs">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="bg-white text-black border-2 border-black px-3 py-1.5 shadow-[3px_3px_0px_0px_#000] flex items-center gap-1.5 hover:bg-[#FFE600] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" /> Quick View
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <h3
            onClick={() => onQuickView(product)}
            className="font-mono font-extrabold text-sm sm:text-base text-black group-hover:text-neutral-700 line-clamp-1 cursor-pointer transition-colors"
          >
            {product.name}
          </h3>
          <p className="text-xs text-neutral-600 font-sans line-clamp-2 mt-1 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Pricing & Cart Button */}
        <div className="pt-2 border-t-2 border-black/10 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono text-neutral-500 uppercase block font-bold leading-none">
              Price
            </span>
            <span className="font-mono font-black text-lg sm:text-xl text-black">
              ${product.price.toFixed(2)}
            </span>
          </div>

          <Button
            variant={isOutOfStock ? 'secondary' : 'primary'}
            size="sm"
            disabled={isOutOfStock}
            onClick={() => addItem(product)}
            className="text-xs"
            aria-label={`Add ${product.name} to cart`}
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Add</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
