"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useRouter } from 'next/navigation';

export const Header: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    // Fetch categories for dropdown/nav
    fetch('http://127.0.0.1:8000/api/categories/')
      .then(res => res.json())
      .then(data => {
        if (data.data) {
          setCategories(data.data.slice(0, 5));
        } else if (Array.isArray(data)) {
          setCategories(data.slice(0, 5));
        }
      })
      .catch(err => console.error('Error fetching categories in header:', err));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200/50 bg-white/80 backdrop-blur-md dark:border-zinc-800/50 dark:bg-zinc-950/80 transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center space-x-2">
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-2xl font-bold tracking-tight text-transparent dark:from-violet-400 dark:to-indigo-400">
              NovaCart
            </span>
          </Link>
          
          {/* Main Navigation */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium text-zinc-600 dark:text-zinc-300">
            <Link href="/" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">Shop</Link>
            {categories.map((cat) => (
              <Link 
                key={cat.id} 
                href={`/category/${cat.id}`} 
                className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors capitalize"
              >
                {cat.title}
              </Link>
            ))}
          </nav>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden sm:flex flex-1 max-w-sm mx-4">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-1.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-violet-400 dark:focus:bg-zinc-950 transition-all"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </form>

        {/* Action Buttons */}
        <div className="flex items-center space-x-4">
          
          {/* Search Icon for Mobile */}
          <button className="sm:hidden text-zinc-600 dark:text-zinc-300 hover:text-violet-600 dark:hover:text-violet-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>

          {/* Cart Icon */}
          <Link href="/cart" className="relative p-2 text-zinc-600 dark:text-zinc-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white ring-2 ring-white dark:ring-zinc-950">
                {cartCount}
              </span>
            )}
          </Link>

          {/* User Section */}
          <div className="relative">
            {isAuthenticated ? (
              <div>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 text-sm font-medium text-zinc-700 dark:text-zinc-200 focus:outline-none hover:text-violet-600 dark:hover:text-violet-400 transition-colors cursor-pointer"
                >
                  <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                    {user?.username.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:inline max-w-[100px] truncate">{user?.first_name || user?.username}</span>
                  <svg className={`w-4 h-4 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {dropdownOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-xl border border-zinc-200/50 bg-white p-1 shadow-lg ring-1 ring-black/5 focus:outline-none dark:border-zinc-800/50 dark:bg-zinc-900 dark:ring-white/5 z-20 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="px-3 py-2 text-xs border-b border-zinc-100 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                        Signed in as <span className="font-semibold text-zinc-800 dark:text-zinc-200">{user?.username}</span>
                      </div>
                      
                      {isAdmin && (
                        <Link
                          href="/admin/dashboard"
                          onClick={() => setDropdownOpen(false)}
                          className="flex w-full items-center px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-200 hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-zinc-800 dark:hover:text-violet-400 transition-colors"
                        >
                          Admin Panel
                        </Link>
                      )}

                      <Link
                        href="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex w-full items-center px-3 py-2 text-sm rounded-lg text-zinc-700 dark:text-zinc-200 hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-zinc-800 dark:hover:text-violet-400 transition-colors"
                      >
                        My Profile & Orders
                      </Link>

                      <button
                        onClick={() => {
                          logout();
                          setDropdownOpen(false);
                          router.push('/login');
                        }}
                        className="flex w-full items-center px-3 py-2 text-sm rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors text-left"
                      >
                        Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-zinc-700 hover:text-violet-600 dark:text-zinc-200 dark:hover:text-violet-400 transition-colors"
                >
                  Log in
                </Link>
                <span className="text-zinc-300 dark:text-zinc-700">|</span>
                <Link
                  href="/register"
                  className="rounded-full bg-violet-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-violet-500 shadow-sm dark:bg-violet-600 dark:hover:bg-violet-500 transition-all"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
