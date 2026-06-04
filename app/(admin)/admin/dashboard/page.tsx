"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    orders: 0,
    revenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // 1. Fetch categories
      let catCount = 0;
      const catRes = await fetch('http://127.0.0.1:8000/api/categories/');
      if (catRes.ok) {
        const catData = await catRes.json();
        catCount = (catData.data || catData).length;
      }

      // 2. Fetch products
      let prodCount = 0;
      const prodRes = await fetch('http://127.0.0.1:8000/api/products/');
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        prodCount = (prodData.data || prodData).length;
      }

      // 3. Fetch orders
      let ordCount = 0;
      let revenue = 0;
      let orderList: any[] = [];
      const ordRes = await fetch('http://127.0.0.1:8000/api/orders/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        orderList = ordData.data || ordData;
        ordCount = orderList.length;
        
        // Sum total revenue
        orderList.forEach((ord: any) => {
          const items = ord.order_items || [];
          items.forEach((item: any) => {
            const itemPrice = parseFloat(item.product?.price || '0');
            revenue += itemPrice * item.qty;
          });
        });
      }

      setStats({
        products: prodCount,
        categories: catCount,
        orders: ordCount,
        revenue: revenue,
      });
      setRecentOrders(orderList.slice(0, 5));
    } catch (e: any) {
      setErrorMsg('Showing offline fallback metrics.');
      // Offline fallback values
      setStats({
        products: 4,
        categories: 4,
        orders: 3,
        revenue: 429.48,
      });
      setRecentOrders([
        { id: 101, customer: { user: { username: 'john_doe' } }, order_time: '2026-06-03T14:30:00Z', total: 79.99 },
        { id: 102, customer: { user: { username: 'emma_w' } }, order_time: '2026-06-04T09:15:00Z', total: 199.99 },
        { id: 103, customer: { user: { username: 'alex_k' } }, order_time: '2026-06-04T10:45:00Z', total: 149.50 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const statCards = [
    { name: 'Total Revenue', value: `$${stats.revenue.toFixed(2)}`, desc: 'Overall gross sales', color: 'from-secondary/10 to-secondary/5', border: 'border-secondary/20', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { name: 'Total Orders', value: stats.orders, desc: 'Successful orders', color: 'from-primary/10 to-primary/5', border: 'border-primary/20', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' },
    { name: 'Active Products', value: stats.products, desc: 'Available in store', color: 'from-blue/10 to-blue/5', border: 'border-blue/20', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
    { name: 'Categories', value: stats.categories, desc: 'Product groups', color: 'from-orange/10 to-orange/5', border: 'border-orange/20', icon: 'M7 7h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
  ];

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-300">
      
      {errorMsg && (
        <div className="rounded-2xl bg-warning/10 border border-warning/20 p-4 text-xs font-semibold text-warning">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <div
            key={card.name}
            className={`p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-border-custom dark:border-zinc-800 bg-gradient-to-br ${card.color} flex flex-col justify-between h-40`}
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-sm font-semibold text-text-secondary dark:text-zinc-400">{card.name}</span>
                <h3 className="text-3xl font-extrabold text-text-primary dark:text-white mt-2">{card.value}</h3>
              </div>
              <div className="p-2 rounded-xl bg-bg-main border border-border-100 dark:bg-zinc-800 dark:border-zinc-750 text-text-secondary dark:text-zinc-350">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d={card.icon} />
                </svg>
              </div>
            </div>
            <span className="text-xs text-text-secondary dark:text-zinc-500">{card.desc}</span>
          </div>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-border-custom dark:border-zinc-850">
        <h2 className="text-lg font-bold text-text-primary dark:text-zinc-100 mb-6 border-b border-border-100 dark:border-zinc-800 pb-4">
          Recent Orders
        </h2>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-text-secondary dark:text-zinc-350">
            <thead className="border-b border-border-100 dark:border-zinc-800 text-xs uppercase tracking-wider text-text-secondary dark:text-zinc-400">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-100 dark:divide-zinc-850">
              {recentOrders.map((ord) => {
                const total = ord.total || (ord.order_items || []).reduce((acc: number, item: any) => {
                  return acc + (parseFloat(item.product?.price || '0') * item.qty);
                }, 0);
                
                return (
                  <tr key={ord.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-850/20 transition-colors">
                    <td className="py-4 px-4 font-bold text-text-primary dark:text-white">#{ord.id}</td>
                    <td className="py-4 px-4 text-text-primary dark:text-zinc-200">{ord.customer?.user?.username || 'Guest'}</td>
                    <td className="py-4 px-4">{new Date(ord.order_time).toLocaleDateString()}</td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center rounded-full bg-success-100 px-2.5 py-0.5 text-xs font-semibold text-success border border-success/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                        Paid / COD
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right font-extrabold text-text-primary dark:text-white">${parseFloat(total).toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
