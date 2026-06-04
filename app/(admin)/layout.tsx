"use client";

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isAdmin, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push('/login?redirect=/admin/dashboard');
      } else if (!isAdmin) {
        alert('Access denied. Administrators only.');
        router.push('/');
      }
    }
  }, [isAuthenticated, isAdmin, loading, router]);

  if (loading || !isAuthenticated || !isAdmin) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-main text-text-primary">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  const navLinks = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
    { name: 'Products', href: '/admin/products', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
    { name: 'Categories', href: '/admin/categories', icon: 'M7 7h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { name: 'Orders', href: '/admin/orders', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
  ];

  return (
    <div className="flex min-h-screen bg-bg-main text-text-primary font-sans dark:bg-zinc-950 dark:text-zinc-50">
      
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-zinc-900 border-r border-border-custom dark:border-zinc-800/80 flex flex-col justify-between p-4 flex-shrink-0">
        <div>
          {/* Header */}
          <div className="flex items-center px-2 py-4 border-b border-border-100 dark:border-zinc-850 mb-6">
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-xl font-bold tracking-tight text-transparent">
              NovaCart Admin
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                    active
                      ? 'bg-primary text-white shadow-lg shadow-primary/10'
                      : 'text-text-secondary hover:bg-zinc-100 hover:text-text-primary dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-200'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d={link.icon} />
                  </svg>
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col gap-2 border-t border-border-100 dark:border-zinc-800/85 pt-4">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-text-secondary hover:text-text-primary hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-250 dark:hover:bg-zinc-800/50 rounded-xl"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Shop
          </Link>
          
          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-danger hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl text-left cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-x-hidden">
        
        {/* Top bar */}
        <header className="h-16 border-b border-border-custom dark:border-zinc-800/80 bg-white dark:bg-zinc-900/40 flex items-center justify-between px-8 flex-shrink-0">
          <h1 className="text-lg font-bold text-text-primary dark:text-zinc-200">
            {navLinks.find((l) => l.href === pathname)?.name || 'Admin Panel'}
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-xs text-text-secondary dark:text-zinc-400">Welcome, <span className="font-semibold text-text-primary dark:text-zinc-200">{user?.username}</span></span>
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white shadow-md">
              {user?.username.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-grow p-8 overflow-y-auto">
          {children}
        </main>
      </div>

    </div>
  );
}
