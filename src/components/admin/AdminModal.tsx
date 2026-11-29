import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { api } from '../../services/api';
import { Category, Product } from '../../types';
import { PlusCircle, FolderPlus, Edit3 } from 'lucide-react';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  products?: Product[];
  onRefreshCatalog: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  categories,
  products = [],
  onRefreshCatalog,
}) => {
  const [activeTab, setActiveTab] = useState<'createProduct' | 'editProduct' | 'category'>('createProduct');
  const [statusMsg, setStatusMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Product Form
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('149');
  const [productInventory, setProductInventory] = useState('25');
  const [productCategory, setProductCategory] = useState(categories[0]?.id || '');
  const [productDesc, setProductDesc] = useState('');
  const [productImage, setProductImage] = useState('');

  // Edit Product Form
  const [editProductId, setEditProductId] = useState(products[0]?.id || '');
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editInventory, setEditInventory] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editImage, setEditImage] = useState('');

  // New Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catParent, setCatParent] = useState('');

  // Sync category default when categories load
  useEffect(() => {
    if (categories.length > 0) {
      if (!productCategory || !categories.some((c) => c.id === productCategory)) {
        setProductCategory(categories[0].id);
      }
    }
  }, [categories, productCategory]);

  // Sync edit product default when products change or selection changes
  useEffect(() => {
    if (products.length > 0) {
      const target = products.find((p) => p.id === editProductId) || products[0];
      if (target) {
        setEditProductId(target.id);
        setEditName(target.name);
        setEditPrice(target.price.toString());
        setEditInventory(target.inventory.toString());
        const catId = typeof target.category === 'object' ? target.category.id : target.category;
        setEditCategory(catId);
        setEditDesc(target.description);
        setEditImage(target.images?.[0] || '');
      }
    }
  }, [products, editProductId]);

  const handleSelectProductToEdit = (id: string) => {
    setEditProductId(id);
    const target = products.find((p) => p.id === id);
    if (target) {
      setEditName(target.name);
      setEditPrice(target.price.toString());
      setEditInventory(target.inventory.toString());
      const catId = typeof target.category === 'object' ? target.category.id : target.category;
      setEditCategory(catId);
      setEditDesc(target.description);
      setEditImage(target.images?.[0] || '');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMsg('');

    try {
      const targetCatId = productCategory || categories[0]?.id;
      if (!targetCatId) {
        throw new Error('Please select or create a category first');
      }

      await api.createProduct({
        name: productName,
        price: parseFloat(productPrice),
        inventory: parseInt(productInventory, 10),
        category: targetCatId,
        description: productDesc,
        images: productImage ? [productImage] : undefined,
      });

      setStatusMsg('✓ Product added to store catalog');
      setProductName('');
      setProductDesc('');
      setProductImage('');
      onRefreshCatalog();
    } catch (err: any) {
      setStatusMsg(`✕ Failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProductId) return;

    setIsSubmitting(true);
    setStatusMsg('');

    try {
      const targetCatId = editCategory || categories[0]?.id;
      if (!targetCatId) {
        throw new Error('Valid category is required');
      }

      await api.updateProduct(editProductId, {
        name: editName,
        price: parseFloat(editPrice),
        inventory: parseInt(editInventory, 10),
        category: targetCatId,
        description: editDesc,
        images: editImage ? [editImage] : undefined,
      });

      setStatusMsg('✓ Product details updated');
      onRefreshCatalog();
    } catch (err: any) {
      setStatusMsg(`✕ Failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMsg('');

    try {
      await api.createCategory({
        name: catName,
        description: catDesc || undefined,
        parentCategory: catParent || undefined,
      });

      setStatusMsg('✓ Category added to store');
      setCatName('');
      setCatDesc('');
      setCatParent('');
      onRefreshCatalog();
    } catch (err: any) {
      setStatusMsg(`✕ Failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="STORE ADMIN // MANAGE CATALOG" maxWidth="max-w-2xl">
      <div className="space-y-5 sm:space-y-6">
        {/* Sub-tabs */}
        <div className="flex border-b-2 border-black gap-2 flex-wrap">
          <button
            onClick={() => {
              setActiveTab('createProduct');
              setStatusMsg('');
            }}
            className={`px-3.5 sm:px-4 py-2 font-mono font-bold text-xs uppercase flex items-center gap-1.5 border-t-2 border-x-2 border-black transition-all cursor-pointer ${
              activeTab === 'createProduct' ? 'bg-[#FFE600] translate-y-[2px]' : 'bg-white hover:bg-neutral-100'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Create Product</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('editProduct');
              setStatusMsg('');
            }}
            className={`px-3.5 sm:px-4 py-2 font-mono font-bold text-xs uppercase flex items-center gap-1.5 border-t-2 border-x-2 border-black transition-all cursor-pointer ${
              activeTab === 'editProduct' ? 'bg-[#FFE600] translate-y-[2px]' : 'bg-white hover:bg-neutral-100'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Product</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('category');
              setStatusMsg('');
            }}
            className={`px-3.5 sm:px-4 py-2 font-mono font-bold text-xs uppercase flex items-center gap-1.5 border-t-2 border-x-2 border-black transition-all cursor-pointer ${
              activeTab === 'category' ? 'bg-[#FFE600] translate-y-[2px]' : 'bg-white hover:bg-neutral-100'
            }`}
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Add Category</span>
          </button>
        </div>

        {statusMsg && (
          <div
            className={`p-3 border-2 border-black font-mono text-xs font-bold shadow-[2px_2px_0px_0px_#000] animate-slide-down ${
              statusMsg.startsWith('✓') ? 'bg-[#86EFAC]' : 'bg-[#FB7185]'
            }`}
          >
            {statusMsg}
          </div>
        )}

        {/* Product Creation Form */}
        {activeTab === 'createProduct' && (
          <form onSubmit={handleCreateProduct} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase mb-1">Product Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Ergonomic Split Keypad"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="neo-input text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">Price (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={productPrice}
                  onChange={(e) => setProductPrice(e.target.value)}
                  className="neo-input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">Stock / Inventory</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={productInventory}
                  onChange={(e) => setProductInventory(e.target.value)}
                  className="neo-input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">Category</label>
                <select
                  value={productCategory}
                  onChange={(e) => setProductCategory(e.target.value)}
                  className="neo-input text-xs font-mono cursor-pointer"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase mb-1">Image URL (Optional)</label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={productImage}
                onChange={(e) => setProductImage(e.target.value)}
                className="neo-input text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase mb-1">Description</label>
              <textarea
                required
                rows={3}
                placeholder="Technical specifications and material breakdown..."
                value={productDesc}
                onChange={(e) => setProductDesc(e.target.value)}
                className="neo-input text-xs font-sans"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-2">
              <Button variant="outline" type="button" onClick={onClose} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                Publish Product to Catalog
              </Button>
            </div>
          </form>
        )}

        {/* Product Edit Form (PUT /api/products/:id) */}
        {activeTab === 'editProduct' && (
          <form onSubmit={handleUpdateProduct} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase mb-1">
                Select Product to Modify
              </label>
              <select
                value={editProductId}
                onChange={(e) => handleSelectProductToEdit(e.target.value)}
                className="neo-input text-xs font-mono cursor-pointer mb-2"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (${p.price} | Stock: {p.inventory})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase mb-1">Product Title</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="neo-input text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">Price (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="neo-input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">Stock / Inventory</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={editInventory}
                  onChange={(e) => setEditInventory(e.target.value)}
                  className="neo-input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="neo-input text-xs font-mono cursor-pointer"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase mb-1">Image URL (Optional)</label>
              <input
                type="url"
                value={editImage}
                onChange={(e) => setEditImage(e.target.value)}
                className="neo-input text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase mb-1">Description</label>
              <textarea
                required
                rows={3}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="neo-input text-xs font-sans"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-2">
              <Button variant="outline" type="button" onClick={onClose} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={isSubmitting || !editProductId} className="w-full sm:w-auto">
                Save Product Changes
              </Button>
            </div>
          </form>
        )}

        {/* Category Creation Form */}
        {activeTab === 'category' && (
          <form onSubmit={handleCreateCategory} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase mb-1">Category Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Ergonomics & Desk Setup"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="neo-input text-xs font-mono"
              />
            </div>

            {categories.length > 0 && (
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase mb-1">
                  Parent Category (Optional)
                </label>
                <select
                  value={catParent}
                  onChange={(e) => setCatParent(e.target.value)}
                  className="neo-input text-xs font-mono cursor-pointer"
                >
                  <option value="">None (Top-level department)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase mb-1">Description (Optional)</label>
              <textarea
                rows={3}
                placeholder="Category metadata and filtering tags..."
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="neo-input text-xs font-sans"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-2">
              <Button variant="outline" type="button" onClick={onClose} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                Register Category
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};
