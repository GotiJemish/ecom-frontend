"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import Link from 'next/link';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<'customer' | 'vendor'>('customer');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        username: username.trim(),
        email: email.trim(),
        password: password,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        mobile: mobile.trim(),
        address: address.trim(),
        role: role,
      };

      const res = await register(payload);
      if (!res.success) {
        throw new Error(res.error || 'Registration failed.');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Validation failed. Please verify details.');
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center py-12 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-zinc-950">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Create a new account
        </h2>
        <p className="mt-2 text-center text-sm text-zinc-650 dark:text-zinc-400">
          Or{' '}
          <Link href="/login" className="font-medium text-violet-600 hover:text-violet-500 dark:text-violet-400 dark:hover:text-violet-300 underline">
            log in to your account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-zinc-900 py-8 px-4 shadow-xl rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 sm:px-10">
          
          {errorMsg && (
            <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-650 dark:bg-red-950/20 dark:text-red-400">
              ⚠️ {errorMsg}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-xl bg-green-50 p-3 text-xs font-semibold text-green-650 dark:bg-green-950/20 dark:text-green-400">
              Registration successful! Redirecting to login...
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Role selection */}
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-zinc-700 dark:text-zinc-350">
                Register as
              </label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="mt-1 block w-full rounded-xl border border-zinc-250 bg-white p-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-900 text-zinc-850 dark:text-zinc-200 outline-none"
              >
                <option value="customer">Customer (Buy Products)</option>
                <option value="vendor">Vendor (Sell Products)</option>
              </select>
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-zinc-700 dark:text-zinc-350">
                Username
              </label>
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-zinc-200 rounded-xl shadow-sm sm:text-sm bg-white dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-150"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-350">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-zinc-200 rounded-xl shadow-sm sm:text-sm bg-white dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-150"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-zinc-700 dark:text-zinc-350">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-zinc-200 rounded-xl shadow-sm sm:text-sm bg-white dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-150"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-zinc-700 dark:text-zinc-350">
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-zinc-200 rounded-xl shadow-sm sm:text-sm bg-white dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-150"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-zinc-700 dark:text-zinc-350">
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-zinc-200 rounded-xl shadow-sm sm:text-sm bg-white dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-150"
                />
              </div>
            </div>

            <div>
              <label htmlFor="mobile" className="block text-sm font-medium text-zinc-700 dark:text-zinc-350">
                Mobile Number
              </label>
              <input
                id="mobile"
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="e.g. +1234567890"
                className="appearance-none block w-full px-3 py-2 border border-zinc-200 rounded-xl shadow-sm sm:text-sm bg-white dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-150"
              />
            </div>

            {role === 'vendor' && (
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-zinc-700 dark:text-zinc-350">
                  Business Address
                </label>
                <textarea
                  id="address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-zinc-200 rounded-xl shadow-sm sm:text-sm bg-white dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-150"
                />
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-violet-600 hover:bg-violet-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 disabled:opacity-50 transition-all cursor-pointer animate-pulse-slow"
              >
                {submitting ? 'Registering...' : 'Register'}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
