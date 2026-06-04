"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, token, isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  useEffect(() => {
    if (isAuthenticated && user?.customer_id) {
      fetchOrders();
    }
  }, [isAuthenticated, user]);

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/orders/?customer=${user?.customer_id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const orderList = data.data || data;
        setOrders(orderList);
      }
    } catch (e) {
      console.error('Error fetching orders:', e);
    } finally {
      setOrdersLoading(false);
    }
  };

  if (loading || !isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="bg-zinc-50 dark:bg-zinc-950 py-12 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* User Details Sidebar */}
          <div className="lg:col-span-4">
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 text-center flex flex-col items-center">
              <div className="h-24 w-24 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center text-white text-3xl font-extrabold shadow-lg mb-4">
                {user?.username.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50">
                {user?.first_name || user?.username} {user?.last_name || ''}
              </h2>
              <p className="text-sm text-zinc-500 mt-1">{user?.email}</p>
              
              <div className="mt-6 w-full border-t border-zinc-150 dark:border-zinc-800 pt-6 flex flex-col gap-4 text-left">
                <div>
                  <span className="text-xs text-zinc-450 dark:text-zinc-500 block uppercase font-bold tracking-wider">Account Role</span>
                  <span className="text-sm font-semibold capitalize bg-violet-50 px-2 py-0.5 rounded-full text-violet-650 dark:bg-violet-950/40 dark:text-violet-400">
                    {user?.role}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-zinc-450 dark:text-zinc-500 block uppercase font-bold tracking-wider">Username</span>
                  <span className="text-sm text-zinc-800 dark:text-zinc-200">{user?.username}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Orders History Main Area */}
          <div className="lg:col-span-8">
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 mb-6 border-b border-zinc-150 dark:border-zinc-800 pb-4">
                Order History
              </h2>

              {ordersLoading ? (
                <div className="flex justify-center py-12">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-16 flex flex-col items-center">
                  <svg className="h-12 w-12 text-zinc-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="text-sm text-zinc-500 italic">No orders found.</p>
                  <Link href="/" className="mt-4 text-sm font-semibold text-violet-600 hover:underline">
                    Shop some products
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {orders.map((order) => {
                    const orderDate = new Date(order.order_time).toLocaleString();
                    const orderItems = order.order_items || [];
                    const totalCost = orderItems.reduce((acc: number, item: any) => {
                      const itemPrice = parseFloat(item.product?.price || '0');
                      return acc + itemPrice * item.qty;
                    }, 0);

                    return (
                      <div key={order.id} className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
                        <div className="bg-zinc-50 dark:bg-zinc-950 p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <span className="text-xs text-zinc-450 uppercase block font-semibold">Order ID</span>
                            <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">#{order.id}</span>
                          </div>
                          <div>
                            <span className="text-xs text-zinc-450 uppercase block font-semibold">Placed On</span>
                            <span className="text-sm text-zinc-800 dark:text-zinc-200">{orderDate}</span>
                          </div>
                          <div>
                            <span className="text-xs text-zinc-450 uppercase block font-semibold">Total Amount</span>
                            <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">${totalCost.toFixed(2)}</span>
                          </div>
                        </div>

                        {/* Order Items */}
                        <div className="p-4 flex flex-col gap-4 bg-white dark:bg-zinc-900">
                          {orderItems.map((item: any) => {
                            const prodImg = item.product?.products_images && item.product.products_images.length > 0
                              ? `http://127.0.0.1:8000${item.product.products_images[0].image}`
                              : null;

                            return (
                              <div key={item.id} className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                  <div className="h-12 w-12 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-850 flex items-center justify-center border border-zinc-200/50 dark:border-zinc-800/50 flex-shrink-0">
                                    {prodImg ? (
                                      <img src={prodImg} alt={item.product?.title} className="h-full w-full object-cover" />
                                    ) : (
                                      <span className="text-[8px] text-zinc-400 font-bold">No Img</span>
                                    )}
                                  </div>
                                  <div>
                                    <Link href={`/product/${item.product?.id}`} className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:underline">
                                      {item.product?.title || 'Unknown Product'}
                                    </Link>
                                    <span className="text-xs text-zinc-500 block">Qty: {item.qty}</span>
                                  </div>
                                </div>
                                <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                                  ${(parseFloat(item.product?.price || '0') * item.qty).toFixed(2)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
