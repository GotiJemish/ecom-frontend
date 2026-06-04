import React from 'react';
import Link from 'next/link';

interface Product {
  id: number;
  title: string;
  slug: string;
  price: string;
  category: number | any;
  vendor: number | any;
  tag_list: string[];
  products_images: { id: number; image: string }[];
}

interface Category {
  id: number;
  title: string;
  slug: string;
  description: string;
}

const MOCK_CATEGORIES: Category[] = [
  { id: 1, title: 'Electronics', slug: 'electronics', description: 'Gadgets, smartphones, and smart devices.' },
  { id: 2, title: 'Fashion', slug: 'fashion', description: 'Trendy clothes, shoes, and accessories.' },
  { id: 3, title: 'Home Decor', slug: 'home-decor', description: 'Beautify your living space.' },
  { id: 4, title: 'Books', slug: 'books', description: 'Fiction, non-fiction, and educational books.' },
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    title: 'Minimalist Wireless Headphones',
    slug: 'minimalist-wireless-headphones',
    price: '79.99',
    category: 1,
    vendor: 1,
    tag_list: ['wireless', 'headphones', 'audio'],
    products_images: []
  },
  {
    id: 2,
    title: 'Premium Leather Smart Watch',
    slug: 'premium-leather-smart-watch',
    price: '199.99',
    category: 1,
    vendor: 1,
    tag_list: ['smartwatch', 'wearable', 'tech'],
    products_images: []
  },
  {
    id: 3,
    title: 'Ergonomic Office Chair',
    slug: 'ergonomic-office-chair',
    price: '149.50',
    category: 3,
    vendor: 1,
    tag_list: ['furniture', 'office', 'ergonomic'],
    products_images: []
  },
  {
    id: 4,
    title: 'Canvas Roll-Top Backpack',
    slug: 'canvas-roll-top-backpack',
    price: '59.00',
    category: 2,
    vendor: 1,
    tag_list: ['bags', 'travel', 'fashion'],
    products_images: []
  }
];

export const revalidate = 0; // Disable cache

export default async function CategoryPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const categoryId = parseInt(id);

  let category: Category | null = null;
  let products: Product[] = [];
  let errorMsg = '';

  try {
    // Fetch Category details
    const catRes = await fetch(`http://127.0.0.1:8000/api/category/${categoryId}/`, { cache: 'no-store' });
    if (catRes.ok) {
      category = await catRes.json();
    } else {
      category = MOCK_CATEGORIES.find(c => c.id === categoryId) || null;
    }
  } catch (err) {
    category = MOCK_CATEGORIES.find(c => c.id === categoryId) || null;
  }

  try {
    // Fetch Products in category
    const prodRes = await fetch(`http://127.0.0.1:8000/api/products/?category=${categoryId}`, { cache: 'no-store' });
    if (prodRes.ok) {
      const prodData = await prodRes.json();
      products = prodData.data || prodData;
    } else {
      products = MOCK_PRODUCTS.filter(p => p.category === categoryId);
      errorMsg = 'Showing mock products (Backend offline)';
    }
  } catch (err) {
    products = MOCK_PRODUCTS.filter(p => p.category === categoryId);
    errorMsg = 'Showing mock products (Backend offline)';
  }

  if (!category) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Category Not Found</h1>
        <p className="mt-4 text-zinc-500">The category you are looking for does not exist.</p>
        <Link href="/" className="mt-6 inline-flex items-center text-violet-600 dark:text-violet-400 hover:underline">
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-zinc-50 dark:bg-zinc-950 min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <nav className="flex text-sm text-zinc-500 dark:text-zinc-400 mb-6">
          <Link href="/" className="hover:text-violet-600 transition-colors">Shop</Link>
          <span className="mx-2">/</span>
          <span className="text-zinc-800 dark:text-zinc-200 capitalize">{category.title}</span>
        </nav>

        {/* Header */}
        <div className="border-b border-zinc-200 dark:border-zinc-850 pb-6 mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 capitalize">
              {category.title}
            </h1>
            <p className="mt-2 text-sm text-zinc-650 dark:text-zinc-400 max-w-2xl">
              {category.description || `Explore our high-quality collection of ${category.title}.`}
            </p>
            {errorMsg && (
              <p className="mt-2 text-xs text-amber-600 dark:text-amber-400 font-medium">
                ⚠️ {errorMsg}
              </p>
            )}
          </div>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50">
            <svg className="mx-auto h-12 w-12 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">No products in this category</h3>
            <p className="mt-1 text-sm text-zinc-500">Check back later or explore other sections.</p>
            <div className="mt-6">
              <Link href="/" className="rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500">
                Back to Shop
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
            {products.map((product) => {
              const productImg = product.products_images && product.products_images.length > 0
                ? `http://127.0.0.1:8000${product.products_images[0].image}`
                : '/next.svg';

              return (
                <div key={product.id} className="group relative flex flex-col bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50 hover:shadow-xl transition-all">
                  <div className="aspect-square w-full bg-zinc-100 dark:bg-zinc-800 group-hover:opacity-90 relative">
                    {product.products_images && product.products_images.length > 0 ? (
                      <img
                        src={productImg}
                        alt={product.title}
                        className="h-full w-full object-cover object-center transition-all duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-zinc-800 dark:to-zinc-900 text-zinc-400 dark:text-zinc-650 font-medium">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="flex-1 p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-zinc-800 dark:text-zinc-100">
                        <Link href={`/product/${product.id}`} className="hover:underline">
                          <span aria-hidden="true" className="absolute inset-0" />
                          {product.title}
                        </Link>
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {product.tag_list && product.tag_list.map((tag) => (
                          <span key={tag} className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-650 dark:bg-zinc-800 dark:text-zinc-400">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">${product.price}</p>
                      <span className="text-xs font-semibold text-violet-600 dark:text-violet-400 group-hover:underline flex items-center gap-0.5">
                        Details
                        <svg className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
