"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';

interface Product {
  id: number;
  title: string;
  slug: string;
  price: string;
  category: any;
  vendor: any;
  tag_list: string[];
  tags: string;
}

export default function AdminProductsPage() {
  const { token, user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tags, setTags] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/products/', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setProducts(data.data || data);
      } else {
        throw new Error();
      }
    } catch (e) {
      setErrorMsg('Backend offline. Showing local mock list.');
      setProducts([
        { id: 1, title: 'Minimalist Wireless Headphones', slug: 'minimalist-headphones', price: '79.99', category: 1, vendor: 1, tag_list: ['wireless'], tags: 'wireless' },
        { id: 2, title: 'Premium Leather Smart Watch', slug: 'smart-watch', price: '199.99', category: 1, vendor: 1, tag_list: ['tech'], tags: 'tech' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/categories/');
      if (res.ok) {
        const data = await res.json();
        setCategories(data.data || data);
      }
    } catch (e) {
      setCategories([
        { id: 1, title: 'Electronics' },
        { id: 2, title: 'Fashion' },
        { id: 3, title: 'Home Decor' },
      ]);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price || !categoryId) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        title: title.trim(),
        price: parseFloat(price).toFixed(2),
        category: parseInt(categoryId),
        vendor: user?.vendor_id || 1, // default or user-associated vendor
        tags: tags,
        description: description
      };

      const res = await fetch('http://127.0.0.1:8000/api/products/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to create product.');

      await fetchProducts();
      setShowAddModal(false);
      resetForm();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditOpen = (product: Product) => {
    setSelectedProduct(product);
    setTitle(product.title);
    setPrice(product.price);
    setCategoryId(product.category?.id || product.category || '');
    setTags(product.tags || product.tag_list?.join(',') || '');
    // Fetch description if nested in detail view or default
    setDescription((product as any).description || '');
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !title.trim() || !price) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        title: title.trim(),
        price: parseFloat(price).toFixed(2),
        category: parseInt(categoryId),
        vendor: selectedProduct.vendor?.id || selectedProduct.vendor || 1,
        tags: tags,
        description: description
      };

      const res = await fetch(`http://127.0.0.1:8000/api/product/${selectedProduct.id}/`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to update product.');

      await fetchProducts();
      setShowEditModal(false);
      resetForm();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/product/${productId}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to delete.');

      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err: any) {
      alert(err.message || 'Error deleting product.');
    }
  };

  const resetForm = () => {
    setTitle('');
    setPrice('');
    setDescription('');
    setCategoryId('');
    setTags('');
    setSelectedProduct(null);
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
      
      {errorMsg && (
        <div className="rounded-2xl bg-warning-100 border border-warning/20 p-4 text-xs font-semibold text-warning">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Action Header */}
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-4 rounded-3xl border border-border-custom dark:border-zinc-850">
        <span className="text-sm font-semibold text-text-secondary dark:text-zinc-400">Catalog Inventory</span>
        <button
          onClick={() => {
            resetForm();
            if (categories.length > 0) setCategoryId(categories[0].id.toString());
            setShowAddModal(true);
          }}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-primary-200 transition-all cursor-pointer"
        >
          + Add Product
        </button>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : (
        <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-border-custom dark:border-zinc-850">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm text-text-secondary dark:text-zinc-350">
              <thead className="border-b border-border-100 dark:border-zinc-800 text-xs uppercase tracking-wider text-text-secondary dark:text-zinc-400">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-100 dark:divide-zinc-850">
                {products.map((product) => {
                  const catTitle = typeof product.category === 'object' 
                    ? product.category?.title 
                    : categories.find((c) => c.id === product.category)?.title || 'General';

                  return (
                    <tr key={product.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-850/20 transition-colors">
                      <td className="py-4 px-4 font-bold text-text-primary dark:text-white">#{product.id}</td>
                      <td className="py-4 px-4 text-text-primary dark:text-zinc-200">{product.title}</td>
                      <td className="py-4 px-4 font-semibold text-text-primary dark:text-white">${product.price}</td>
                      <td className="py-4 px-4 capitalize">{catTitle}</td>
                      <td className="py-4 px-4 text-right flex justify-end gap-3">
                        <button
                          onClick={() => handleEditOpen(product)}
                          className="text-secondary hover:text-secondary-100 font-semibold cursor-pointer dark:text-violet-400"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="text-danger hover:text-danger-100 font-semibold cursor-pointer dark:text-red-400"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-border-custom dark:border-zinc-800 rounded-3xl p-8 max-w-lg w-full flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-text-primary dark:text-white border-b border-border-100 dark:border-zinc-850 pb-3">Add Product</h3>
            <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-zinc-400">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-border-custom bg-bg-main p-2.5 text-sm text-text-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-white outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary dark:text-zinc-400">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-border-custom bg-bg-main p-2.5 text-sm text-text-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-white outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary dark:text-zinc-400">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-border-custom bg-bg-main p-2.5 text-sm text-text-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-white outline-none capitalize"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-zinc-400">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="e.g. tech,wearable,minimalist"
                  className="mt-1 block w-full rounded-xl border border-border-custom bg-bg-main p-2.5 text-sm text-text-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-zinc-400">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-border-custom bg-bg-main p-2.5 text-sm text-text-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-white outline-none"
                />
              </div>

              <div className="flex gap-4 border-t border-border-100 dark:border-zinc-800 pt-4 mt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-full bg-primary py-2.5 text-sm font-semibold text-white shadow-md hover:bg-primary-200 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Creating...' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 rounded-full border border-border-custom py-2.5 text-sm font-semibold text-text-secondary hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-850 dark:text-zinc-400 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-border-custom dark:border-zinc-800 rounded-3xl p-8 max-w-lg w-full flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-text-primary dark:text-white border-b border-border-100 dark:border-zinc-850 pb-3">Edit Product</h3>
            <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-zinc-400">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-border-custom bg-bg-main p-2.5 text-sm text-text-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-white outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary dark:text-zinc-400">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-border-custom bg-bg-main p-2.5 text-sm text-text-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-white outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary dark:text-zinc-400">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-border-custom bg-bg-main p-2.5 text-sm text-text-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-white outline-none capitalize"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-zinc-400">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-border-custom bg-bg-main p-2.5 text-sm text-text-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary dark:text-zinc-400">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-border-custom bg-bg-main p-2.5 text-sm text-text-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-white outline-none"
                />
              </div>

              <div className="flex gap-4 border-t border-border-100 dark:border-zinc-800 pt-4 mt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-full bg-primary py-2.5 text-sm font-semibold text-white shadow-md hover:bg-primary-200 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 rounded-full border border-border-custom py-2.5 text-sm font-semibold text-text-secondary hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-850 dark:text-zinc-400 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
