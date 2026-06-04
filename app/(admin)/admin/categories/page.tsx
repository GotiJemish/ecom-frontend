"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';

interface Category {
  id: number;
  title: string;
  slug: string;
  description: string;
}

export default function AdminCategoriesPage() {
  const { token } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/categories/', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setCategories(data.data || data);
      } else {
        throw new Error();
      }
    } catch (e) {
      setErrorMsg('Backend offline. Showing local mock categories.');
      setCategories([
        { id: 1, title: 'Electronics', slug: 'electronics', description: 'Gadgets, smartphones, and smart devices.' },
        { id: 2, title: 'Fashion', slug: 'fashion', description: 'Trendy clothes, shoes, and accessories.' },
        { id: 3, title: 'Home Decor', slug: 'home-decor', description: 'Beautify your living space.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        title: title.trim(),
        description: description,
      };

      const res = await fetch('http://127.0.0.1:8000/api/categories/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to create category.');

      await fetchCategories();
      setShowAddModal(false);
      resetForm();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditOpen = (category: Category) => {
    setSelectedCategory(category);
    setTitle(category.title);
    setDescription(category.description || '');
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !title.trim()) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        title: title.trim(),
        description: description,
      };

      const res = await fetch(`http://127.0.0.1:8000/api/category/${selectedCategory.id}/`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to update category.');

      await fetchCategories();
      setShowEditModal(false);
      resetForm();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId: number) => {
    if (!confirm('Are you sure you want to delete this category? All associated products may be unassigned.')) return;

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/category/${categoryId}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to delete category.');

      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    } catch (err: any) {
      alert(err.message || 'Error deleting category.');
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setSelectedCategory(null);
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
        <span className="text-sm font-semibold text-text-secondary dark:text-zinc-400">Categories Listing</span>
        <button
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-primary-200 transition-all cursor-pointer"
        >
          + Add Category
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
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-100 dark:divide-zinc-850">
                {categories.map((category) => (
                  <tr key={category.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-850/20 transition-colors">
                    <td className="py-4 px-4 font-bold text-text-primary dark:text-white">#{category.id}</td>
                    <td className="py-4 px-4 text-text-primary dark:text-zinc-200 capitalize font-medium">{category.title}</td>
                    <td className="py-4 px-4">{category.slug}</td>
                    <td className="py-4 px-4 max-w-xs truncate">{category.description || 'No description'}</td>
                    <td className="py-4 px-4 text-right flex justify-end gap-3">
                      <button
                        onClick={() => handleEditOpen(category)}
                        className="text-secondary hover:text-secondary-100 font-semibold cursor-pointer dark:text-violet-400"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="text-danger hover:text-danger-100 font-semibold cursor-pointer dark:text-red-400"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-border-custom dark:border-zinc-800 rounded-3xl p-8 max-w-md w-full flex flex-col gap-6">
            <h3 className="text-xl font-bold text-text-primary dark:text-white border-b border-border-100 dark:border-zinc-850 pb-3">Add Category</h3>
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

      {/* Edit Category Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-border-custom dark:border-zinc-800 rounded-3xl p-8 max-w-md w-full flex flex-col gap-6">
            <h3 className="text-xl font-bold text-text-primary dark:text-white border-b border-border-100 dark:border-zinc-850 pb-3">Edit Category</h3>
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
