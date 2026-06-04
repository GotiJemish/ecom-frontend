"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/orders/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.data || data);
      } else {
        throw new Error();
      }
    } catch (e) {
      setErrorMsg('Backend offline. Showing local mock orders.');
      setOrders([
        {
          id: 101,
          customer: { user: { username: 'john_doe', email: 'john@example.com' }, mobile: '123-456' },
          order_time: '2026-06-03T14:30:00Z',
          order_items: [
            { id: 1, product: { title: 'Minimalist Wireless Headphones', price: '79.99' }, qty: 1 }
          ]
        },
        {
          id: 102,
          customer: { user: { username: 'emma_w', email: 'emma@example.com' }, mobile: '987-654' },
          order_time: '2026-06-04T09:15:00Z',
          order_items: [
            { id: 2, product: { title: 'Premium Leather Smart Watch', price: '199.99' }, qty: 1 }
          ]
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
      
      {errorMsg && (
        <div className="rounded-2xl bg-warning-100 border border-warning/20 p-4 text-xs font-semibold text-warning">
          ⚠️ {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-border-custom dark:border-zinc-850">
          <p className="text-text-secondary italic">No orders recorded in the system.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {orders.map((order) => {
            const date = new Date(order.order_time).toLocaleString();
            const items = order.order_items || [];
            const total = items.reduce((acc: number, item: any) => {
              return acc + (parseFloat(item.product?.price || '0') * item.qty);
            }, 0);

            return (
              <div key={order.id} className="bg-white dark:bg-zinc-900 rounded-3xl border border-border-custom dark:border-zinc-850 overflow-hidden shadow-sm">
                
                {/* Header info */}
                <div className="bg-bg-main dark:bg-zinc-950/40 p-6 border-b border-border-custom dark:border-zinc-850 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex gap-6">
                    <div>
                      <span className="text-xs text-text-secondary block uppercase font-bold tracking-wider">Order ID</span>
                      <span className="text-base font-bold text-text-primary dark:text-white">#{order.id}</span>
                    </div>
                    <div>
                      <span className="text-xs text-text-secondary block uppercase font-bold tracking-wider">Placed Date</span>
                      <span className="text-sm text-text-primary dark:text-zinc-350">{date}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-text-secondary block uppercase font-bold tracking-wider text-right">Total Profit</span>
                    <span className="text-base font-extrabold text-primary dark:text-emerald-400">${total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Customer and items details */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Customer column */}
                  <div className="md:col-span-1 border-r border-border-100 dark:border-zinc-805 pr-6 flex flex-col gap-3">
                    <h4 className="text-xs font-bold text-text-secondary dark:text-zinc-400 uppercase tracking-wider">Customer Details</h4>
                    <div>
                      <span className="text-sm font-semibold text-text-primary dark:text-zinc-200 block">
                        {order.customer?.user?.first_name || ''} {order.customer?.user?.last_name || order.customer?.user?.username || 'Guest'}
                      </span>
                      <span className="text-xs text-text-secondary block">{order.customer?.user?.email || 'No email'}</span>
                      <span className="text-xs text-text-secondary block">Phone: {order.customer?.mobile || 'N/A'}</span>
                    </div>
                  </div>

                  {/* Items column */}
                  <div className="md:col-span-2 flex flex-col gap-4">
                    <h4 className="text-xs font-bold text-text-secondary dark:text-zinc-400 uppercase tracking-wider">Items Ordered</h4>
                    <div className="flex flex-col gap-3">
                      {items.map((item: any) => (
                        <div key={item.id} className="flex justify-between items-center text-sm">
                          <div className="flex-1">
                            <span className="font-semibold text-text-primary dark:text-zinc-200">{item.product?.title || 'Unknown Product'}</span>
                            <span className="text-text-secondary ml-2">x{item.qty}</span>
                          </div>
                          <span className="font-bold text-text-primary dark:text-white">${(parseFloat(item.product?.price || '0') * item.qty).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
