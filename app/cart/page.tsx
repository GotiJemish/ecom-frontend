"use client";

import React from 'react';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal } = useCart();
  const { isAuthenticated } = useAuth();

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8 bg-zinc-50 dark:bg-zinc-950 flex-grow flex flex-col justify-center items-center">
        <svg className="h-16 w-16 text-zinc-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50">Your Cart is Empty</h1>
        <p className="mt-4 text-sm text-zinc-500 max-w-sm">Looks like you haven&apos;t added anything to your cart yet. Go grab some awesome products!</p>
        <Link
          href="/"
          className="mt-8 rounded-full bg-violet-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-violet-500 transition-all cursor-pointer"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-zinc-50 dark:bg-zinc-950 py-12 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mb-10">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Items List */}
          <div className="lg:col-span-8">
            <div className="flex flex-col gap-6">
              {cartItems.map((item) => {
                const itemImg = item.image ? `http://127.0.0.1:8000${item.image}` : null;
                return (
                  <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 gap-6">
                    <div className="flex items-center gap-6 flex-1">
                      <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-800/50 flex items-center justify-center">
                        {itemImg ? (
                          <img src={itemImg} alt={item.title} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-[10px] text-zinc-400 font-semibold">No Image</span>
                        )}
                      </div>
                      <div>
                        <Link href={`/product/${item.id}`} className="text-base font-bold text-zinc-900 dark:text-zinc-50 hover:underline">
                          {item.title}
                        </Link>
                        <p className="mt-1 text-sm font-semibold text-zinc-650 dark:text-zinc-400">${item.price}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-8 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0">
                      {/* Quantity Selector */}
                      <div className="flex items-center rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2">
                        <button
                          onClick={() => updateQuantity(item.id, item.qty - 1)}
                          className="p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 12H4" />
                          </svg>
                        </button>
                        <span className="w-8 text-center text-xs font-semibold">{item.qty}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.qty + 1)}
                          className="p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                          </svg>
                        </button>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-650 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300 font-medium text-sm flex items-center gap-1 cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Checkout Summary Card */}
          <div className="lg:col-span-4">
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 border-b border-zinc-150 dark:border-zinc-800 pb-4">
                Order Summary
              </h2>

              <div className="mt-6 flex flex-col gap-4 text-sm text-zinc-650 dark:text-zinc-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-50">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-50">Free</span>
                </div>
                <div className="border-t border-zinc-150 dark:border-zinc-800 pt-4 flex justify-between text-base font-bold text-zinc-900 dark:text-zinc-50">
                  <span>Total</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-8">
                {isAuthenticated ? (
                  <Link
                    href="/checkout"
                    className="block w-full text-center rounded-full bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-violet-500 transition-all"
                  >
                    Proceed to Checkout
                  </Link>
                ) : (
                  <div>
                    <Link
                      href="/login?redirect=checkout"
                      className="block w-full text-center rounded-full bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-violet-500 transition-all mb-3"
                    >
                      Login to Checkout
                    </Link>
                    <p className="text-xs text-center text-zinc-500">
                      You must be signed in to place an order.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
