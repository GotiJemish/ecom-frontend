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

// Fallback Mock Data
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

export const revalidate = 0; // Disable caching to ensure fresh results

export default async function Home(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const search = typeof searchParams.search === 'string' ? searchParams.search : '';

  let products: Product[] = [];
  let categories: Category[] = [];
  let errorMsg = '';

  try {
    // Fetch categories
    const catRes = await fetch('http://127.0.0.1:8000/api/categories/', { cache: 'no-store' });
    if (catRes.ok) {
      const catData = await catRes.json();
      categories = catData.data || catData;
    } else {
      categories = MOCK_CATEGORIES;
    }
  } catch (err) {
    categories = MOCK_CATEGORIES;
  }

  try {
    // Fetch products
    const url = search 
      ? `http://127.0.0.1:8000/api/products/?search=${encodeURIComponent(search)}`
      : 'http://127.0.0.1:8000/api/products/';
    const prodRes = await fetch(url, { cache: 'no-store' });
    if (prodRes.ok) {
      const prodData = await prodRes.json();
      products = prodData.data || prodData;
    } else {
      products = MOCK_PRODUCTS.filter(p => 
        !search || p.title.toLowerCase().includes(search.toLowerCase())
      );
      errorMsg = 'Showing mock products (Backend offline)';
    }
  } catch (err) {
    products = MOCK_PRODUCTS.filter(p => 
      !search || p.title.toLowerCase().includes(search.toLowerCase())
    );
    errorMsg = 'Showing mock products (Backend offline)';
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 sm:py-32 bg-radial from-violet-600/10 via-transparent to-transparent">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-6xl max-w-3xl mx-auto">
            Design Your Lifestyle with <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-indigo-400">NovaCart</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Explore curated high-quality products, from minimalist audio gear to ergonomic furniture. Designed for modern life.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link
              href="#products-list"
              className="rounded-full bg-violet-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-violet-500 transition-all cursor-pointer"
            >
              Shop Collection
            </Link>
            <a href="#categories" className="text-sm font-semibold leading-6 text-zinc-900 dark:text-zinc-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
              Browse Categories <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* Category List */}
      <section id="categories" className="py-12 bg-white dark:bg-zinc-900/30 border-y border-zinc-200/50 dark:border-zinc-800/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="md:flex md:items-center md:justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Shop by Category</h2>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.id}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl bg-zinc-50 p-6 border border-zinc-200/50 hover:border-violet-500/30 dark:bg-zinc-900 dark:border-zinc-800/50 dark:hover:border-violet-400/30 hover:shadow-md transition-all cursor-pointer"
              >
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50 capitalize group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                  {category.title}
                </span>
                <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                  {category.description || 'Browse our selection of quality items.'}
                </p>
                <div className="mt-4 text-xs font-semibold text-violet-600 dark:text-violet-400 flex items-center gap-1">
                  Explore
                  <svg className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section id="products-list" className="py-16 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-baseline justify-between border-b border-zinc-200 dark:border-zinc-850 pb-6 mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {search ? `Search results for "${search}"` : 'Discover Our Products'}
            </h2>
            {errorMsg && (
              <p className="mt-1 text-xs text-amber-600 dark:text-amber-400 font-medium">
                ⚠️ {errorMsg}
              </p>
            )}
          </div>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-24">
            <svg className="mx-auto h-12 w-12 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">No products found</h3>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-450">Try broadening your search term or filters.</p>
            <div className="mt-6">
              <Link href="/" className="rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500">
                Clear Search
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
            {products.map((product) => {
              const productImg = product.products_images && product.products_images.length > 0
                ? `http://127.0.0.1:8000${product.products_images[0].image}`
                : '/next.svg'; // fallback placeholder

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
      </section>
    </div>
  );
}
