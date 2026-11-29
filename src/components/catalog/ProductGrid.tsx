import React from 'react';
import { Product, Category } from '../../types';
import { ProductCard } from './ProductCard';
import { PackageOpen } from 'lucide-react';

interface ProductGridProps {
  products: Product[];
  categories: Category[];
  onQuickView: (product: Product) => void;
  isLoading?: boolean;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  categories,
  onQuickView,
  isLoading = false,
}) => {
  const getCategoryName = (catIdOrObj: string | Category) => {
    if (typeof catIdOrObj === 'object' && catIdOrObj?.name) {
      return catIdOrObj.name;
    }
    const cat = categories.find((c) => c.id === catIdOrObj);
    return cat ? cat.name : undefined;
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div
            key={n}
            className="neo-box h-84 bg-white flex flex-col justify-between p-3.5 sm:p-4 skeleton-shimmer"
          >
            <div className="w-full aspect-[4/3] bg-neutral-200 border-2 border-black mb-3" />
            <div className="space-y-2 flex-1">
              <div className="h-5 bg-neutral-200 border border-black/20 w-3/4" />
              <div className="h-3.5 bg-neutral-100 border border-black/10 w-full" />
              <div className="h-3.5 bg-neutral-100 border border-black/10 w-2/3" />
            </div>
            <div className="pt-3 border-t-2 border-black/10 flex items-center justify-between">
              <div className="h-6 bg-neutral-200 border border-black/20 w-20" />
              <div className="h-8 bg-neutral-300 border-2 border-black w-16" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="neo-box bg-white p-8 sm:p-12 text-center max-w-lg mx-auto my-12 animate-slide-up">
        <div className="w-16 h-16 mx-auto mb-4 bg-[#FFE600] border-3 border-black shadow-[3px_3px_0px_0px_#000] flex items-center justify-center">
          <PackageOpen className="w-8 h-8 text-black stroke-[2]" />
        </div>
        <h3 className="font-mono font-black text-xl uppercase mb-2">NO PRODUCTS MATCH</h3>
        <p className="text-xs sm:text-sm text-neutral-600 font-sans mb-4">
          No hardware or gear matches your current filter or search criteria. Try clearing your filters or search keywords.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          categoryName={getCategoryName(product.category)}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  );
};
