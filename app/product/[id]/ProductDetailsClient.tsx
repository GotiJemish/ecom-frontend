"use client";

import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import Link from 'next/link';

interface ProductDetailsClientProps {
  product: any;
  offline: boolean;
}

export const ProductDetailsClient: React.FC<ProductDetailsClientProps> = ({ product, offline }) => {
  const { addToCart } = useCart();
  const { user, token, isAuthenticated } = useAuth();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState<any[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    if (product?.products_images && product.products_images.length > 0) {
      setSelectedImage(`http://127.0.0.1:8000${product.products_images[0].image}`);
    }
    
    // Fetch product reviews
    if (!offline) {
      fetch(`http://127.0.0.1:8000/api/product-review/?product=${product.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.data) {
            setReviews(data.data);
          } else if (Array.isArray(data)) {
            setReviews(data);
          }
        })
        .catch(err => console.error('Error fetching reviews:', err));
    }
  }, [product, offline]);

  const handleAddToCart = () => {
    addToCart(product, qty);
    alert(`Added ${qty} ${product.title} to cart!`);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setReviewLoading(true);
    setReviewError('');
    setReviewSuccess(false);

    try {
      // Find customer id of logged-in user
      if (!user?.customer_id) {
        throw new Error('Only registered customer accounts can submit reviews.');
      }

      const res = await fetch('http://127.0.0.1:8000/api/product-review/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product: product.id,
          customer: user.customer_id,
          rating: rating,
          comment: comment,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to submit review');
      }

      const newReview = await res.json();
      setReviews((prev) => [newReview, ...prev]);
      setComment('');
      setReviewSuccess(true);
    } catch (err: any) {
      setReviewError(err.message || 'Submission failed.');
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* Product Details Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* Images Column */}
        <div className="flex flex-col gap-4">
          <div className="aspect-square w-full overflow-hidden rounded-3xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-800/50 flex items-center justify-center relative">
            {selectedImage ? (
              <img
                src={selectedImage}
                alt={product.title}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-zinc-800 dark:to-zinc-900 text-zinc-400 font-medium">
                No Image Available
              </div>
            )}
          </div>
          
          {/* Thumbnails */}
          {product.products_images && product.products_images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {product.products_images.map((imgObj: any) => {
                const imgUrl = `http://127.0.0.1:8000${imgObj.image}`;
                return (
                  <button
                    key={imgObj.id}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      selectedImage === imgUrl ? 'border-violet-600 scale-95' : 'border-transparent hover:border-zinc-300'
                    }`}
                  >
                    <img src={imgUrl} alt="Thumbnail" className="h-full w-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Info Column */}
        <div className="flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:bg-violet-950/40 dark:text-violet-400 capitalize">
              {product.category?.title || 'General'}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
              {product.title}
            </h1>
            <p className="mt-6 text-2xl font-bold text-zinc-900 dark:text-zinc-50">${product.price}</p>
            
            <div className="mt-6 border-t border-zinc-200/50 dark:border-zinc-800/50 pt-6">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Description</h3>
              <p className="mt-2 text-sm text-zinc-650 dark:text-zinc-400 leading-relaxed">
                {product.description || 'No description provided for this product. Craftsmanship and details define its style.'}
              </p>
            </div>

            {/* Tags */}
            {product.tag_list && product.tag_list.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">Tags</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.tag_list.map((tag: string) => (
                    <span key={tag} className="inline-flex items-center rounded-full bg-zinc-150 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 border-t border-zinc-200/50 dark:border-zinc-800/50 pt-6">
            <div className="flex items-center gap-4">
              {/* Quantity Selector */}
              <div className="flex items-center rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 12H4" />
                  </svg>
                </button>
                <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                className="flex-1 rounded-full bg-violet-600 px-6 py-3 text-center text-base font-semibold text-white shadow-sm hover:bg-violet-500 transition-all cursor-pointer"
              >
                Add to Cart
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 border-t border-zinc-200/50 dark:border-zinc-800/50 pt-10">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Customer Reviews</h2>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Write a Review */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Write a review</h3>
            {isAuthenticated ? (
              user?.role === 'customer' ? (
                <form onSubmit={handleReviewSubmit} className="mt-4 flex flex-col gap-4">
                  {reviewError && (
                    <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-650 dark:bg-red-950/20 dark:text-red-400">
                      {reviewError}
                    </div>
                  )}
                  {reviewSuccess && (
                    <div className="rounded-lg bg-green-50 p-3 text-xs font-medium text-green-650 dark:bg-green-950/20 dark:text-green-400">
                      Review submitted successfully!
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Rating</label>
                    <select
                      value={rating}
                      onChange={(e) => setRating(parseInt(e.target.value))}
                      className="mt-1 block w-full rounded-xl border border-zinc-255 bg-white p-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-900 text-zinc-850 dark:text-zinc-200 outline-none"
                    >
                      <option value={5}>5 stars (Excellent)</option>
                      <option value={4}>4 stars (Good)</option>
                      <option value={3}>3 stars (Average)</option>
                      <option value={2}>2 stars (Fair)</option>
                      <option value={1}>1 star (Poor)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Comment</label>
                    <textarea
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your thoughts about this product..."
                      className="mt-1 block w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200 outline-none focus:border-violet-500"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={reviewLoading}
                    className="rounded-full bg-violet-600 py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-violet-500 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {reviewLoading ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <p className="mt-2 text-sm text-zinc-500">Only customer accounts can write reviews.</p>
              )
            ) : (
              <p className="mt-2 text-sm text-zinc-500">
                Please <Link href="/login" className="text-violet-650 underline">login</Link> to write a review.
              </p>
            )}
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-2">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p className="text-sm text-zinc-500 italic">No reviews yet. Be the first to review this product!</p>
            ) : (
              <div className="flex flex-col gap-6">
                {reviews.map((rev: any) => (
                  <div key={rev.id} className="border-b border-zinc-200/50 dark:border-zinc-800/50 pb-6">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                        {rev.customer?.user?.username || 'Customer'}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {rev.current_time ? new Date(rev.current_time).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                    {/* Stars */}
                    <div className="flex items-center mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <svg
                          key={i}
                          className={`h-4 w-4 ${i < rev.rating ? 'text-amber-450 fill-amber-400' : 'text-zinc-250 dark:text-zinc-700'}`}
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <p className="mt-3 text-sm text-zinc-650 dark:text-zinc-350">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
};
