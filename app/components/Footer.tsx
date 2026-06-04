import React from 'react';
import Link from 'next/link';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/40 text-zinc-600 dark:text-zinc-400 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-lg font-bold tracking-tight text-transparent dark:from-violet-400 dark:to-indigo-400">
              NovaCart
            </span>
            <span className="text-sm text-zinc-500 dark:text-zinc-500">
              © {new Date().getFullYear()} NovaCart Inc. All rights reserved.
            </span>
          </div>
          <div className="flex space-x-6 text-sm">
            <Link href="/" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">Shop</Link>
            <Link href="/cart" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">Cart</Link>
            <Link href="/profile" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">My Profile</Link>
            <a href="#" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
