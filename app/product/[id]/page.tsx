import React from 'react';
import Link from 'next/link';
import { ProductDetailsClient } from './ProductDetailsClient';

interface Product {
  id: number;
  title: string;
  slug: string;
  description: string;
  price: string;
  category: any;
  vendor: any;
  tag_list: string[];
  products_images: { id: number; image: string }[];
}

const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    title: 'Minimalist Wireless Headphones',
    slug: 'minimalist-wireless-headphones',
    description: 'Immerse yourself in pure audio. Featuring active noise cancellation, 40-hour battery life, and plush memory foam earcups for all-day comfort. Designed with a sleek, minimalist aesthetic.',
    price: '79.99',
    category: { id: 1, title: 'Electronics' },
    vendor: { id: 1, name: 'Vendor 1' },
    tag_list: ['wireless', 'headphones', 'audio'],
    products_images: []
  },
  {
    id: 2,
    title: 'Premium Leather Smart Watch',
    slug: 'premium-leather-smart-watch',
    description: 'Track your health and stay connected in style. Hand-stitched Italian leather band, always-on AMOLED display, heart rate monitor, sleep tracking, and up to 7 days of battery life.',
    price: '199.99',
    category: { id: 1, title: 'Electronics' },
    vendor: { id: 1, name: 'Vendor 1' },
    tag_list: ['smartwatch', 'wearable', 'tech'],
    products_images: []
  },
  {
    id: 3,
    title: 'Ergonomic Office Chair',
    slug: 'ergonomic-office-chair',
    description: 'Premium mesh back office chair designed for ultimate comfort and lumbar support during long work hours. Fully adjustable armrests, seat height, and tilt tension.',
    price: '149.50',
    category: { id: 3, title: 'Home Decor' },
    vendor: { id: 1, name: 'Vendor 1' },
    tag_list: ['furniture', 'office', 'ergonomic'],
    products_images: []
  },
  {
    id: 4,
    title: 'Canvas Roll-Top Backpack',
    slug: 'canvas-roll-top-backpack',
    description: 'Weatherproof canvas roll-top backpack with a padded laptop compartment (fits up to 15.6 inches), quick-access side pockets, and durable leather strap details.',
    price: '59.00',
    category: { id: 2, title: 'Fashion' },
    vendor: { id: 1, name: 'Vendor 1' },
    tag_list: ['bags', 'travel', 'fashion'],
    products_images: []
  }
];

export const revalidate = 0; // Disable cache

export default async function ProductDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const productId = parseInt(id);

  let product: Product | null = null;
  let offline = false;
  let errorMsg = '';

  try {
    const res = await fetch(`http://127.0.0.1:8000/api/product/${productId}/`, { cache: 'no-store' });
    if (res.ok) {
      product = await res.json();
    } else {
      product = MOCK_PRODUCTS.find(p => p.id === productId) || null;
      offline = true;
      errorMsg = 'Showing mock product details (Backend offline)';
    }
  } catch (err) {
    product = MOCK_PRODUCTS.find(p => p.id === productId) || null;
    offline = true;
    errorMsg = 'Showing mock product details (Backend offline)';
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Product Not Found</h1>
        <p className="mt-4 text-zinc-500">The product you are looking for does not exist or has been removed.</p>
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
          {product.category && (
            <>
              <Link href={`/category/${product.category.id}`} className="hover:text-violet-600 transition-colors capitalize">
                {product.category.title}
              </Link>
              <span className="mx-2">/</span>
            </>
          )}
          <span className="text-zinc-800 dark:text-zinc-200 truncate max-w-[150px]">{product.title}</span>
        </nav>

        {errorMsg && (
          <div className="mb-6 rounded-xl bg-amber-50 p-4 border border-amber-200/50 text-xs font-semibold text-amber-850 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400">
            ⚠️ {errorMsg}
          </div>
        )}

        <ProductDetailsClient product={product} offline={offline} />

      </div>
    </div>
  );
}
