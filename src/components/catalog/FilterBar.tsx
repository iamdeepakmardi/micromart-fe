import React from 'react';
import { Category } from '../../types';
import { SlidersHorizontal, ArrowUpDown, X } from 'lucide-react';

interface FilterBarProps {
  categories: Category[];
  selectedCategory: string | null;
  onSelectCategory: (id: string | null) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  inStockOnly: boolean;
  onToggleInStock: () => void;
  totalCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  inStockOnly,
  onToggleInStock,
  totalCount,
}) => {
  return (
    <div className="bg-white border-3 border-black p-3.5 sm:p-4 shadow-[4px_4px_0px_0px_#000] mb-8 space-y-3.5 transition-all">
      {/* Category Pills with responsive horizontal touch-scroll on mobile */}
      <div>
        <div className="flex items-center gap-1.5 mb-2 font-mono font-bold text-xs uppercase tracking-wider text-neutral-600">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Department Filter</span>
          {selectedCategory && (
            <button
              onClick={() => onSelectCategory(null)}
              className="text-[11px] font-mono font-bold text-red-600 underline flex items-center gap-0.5 ml-auto hover:text-red-800 cursor-pointer"
            >
              <X className="w-3 h-3" /> Clear Selection
            </button>
          )}
        </div>

        {/* Scrollable pill container on mobile, wraps nicely on desktop */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1.5 -mx-3 px-3 sm:mx-0 sm:px-0 sm:flex-wrap touch-pan-x">
          <button
            onClick={() => onSelectCategory(null)}
            className={`neo-btn px-3 py-1 text-xs font-mono shrink-0 transition-all ${
              selectedCategory === null
                ? 'bg-black text-[#FFE600] shadow-[2px_2px_0px_0px_#FFE600]'
                : 'bg-white text-black hover:bg-neutral-100'
            }`}
          >
            All Items ({totalCount})
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`neo-btn px-3 py-1 text-xs font-mono shrink-0 transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[#FFE600] text-black shadow-[2px_2px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-neutral-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Sorting & Stock Filters Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t-2 border-black/10 text-xs font-mono">
        <div className="flex items-center gap-4">
          {/* In-Stock Toggle */}
          <label className="flex items-center gap-2 cursor-pointer font-bold select-none py-0.5">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={onToggleInStock}
              className="w-4 h-4 border-2 border-black rounded-none accent-[#FFE600] cursor-pointer"
            />
            <span>In-Stock Only</span>
          </label>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2 justify-between sm:justify-start">
          <div className="flex items-center gap-1.5 text-neutral-600">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span className="font-bold uppercase text-[11px] sm:text-xs">Sort:</span>
          </div>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="bg-white border-2 border-black px-2.5 py-1 font-mono font-bold text-xs shadow-[2px_2px_0px_0px_#000] outline-none cursor-pointer flex-1 sm:flex-initial"
          >
            <option value="featured">Featured / Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>
      </div>
    </div>
  );
};
