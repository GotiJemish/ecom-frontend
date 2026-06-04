"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user, token, isAuthenticated, loading } = useAuth();
  const router = useRouter();

  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  
  // Address form fields
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const [submitLoading, setSubmitLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login?redirect=checkout');
    }
  }, [isAuthenticated, loading, router]);

  useEffect(() => {
    if (isAuthenticated && user?.customer_id) {
      fetchAddresses();
    }
  }, [isAuthenticated, user]);

  const fetchAddresses = async () => {
    if (!user?.customer_id) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/address/?customer=${user.customer_id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const addressList = data.data || data;
        setAddresses(addressList);
        
        // Auto-select default or first address
        if (addressList.length > 0) {
          const defaultAddr = addressList.find((a: any) => a.default_address);
          setSelectedAddressId(defaultAddr ? defaultAddr.id : addressList[0].id);
        }
      }
    } catch (e) {
      console.error('Error fetching addresses:', e);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressLine1.trim() || !user?.customer_id) return;

    setAddressLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('http://127.0.0.1:8000/api/address/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer: user.customer_id,
          address_line1: addressLine1,
          address_line2: addressLine2,
          default_address: isDefault
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to create address');
      }

      await fetchAddresses();
      setAddressLine1('');
      setAddressLine2('');
      setIsDefault(false);
      setShowAddressForm(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to add address.');
    } finally {
      setAddressLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setErrorMsg('Please select a shipping address.');
      return;
    }
    if (cartItems.length === 0) return;

    setSubmitLoading(true);
    setErrorMsg('');

    try {
      const orderItemsPayload = cartItems.map((item) => ({
        product: item.id,
        qty: item.qty
      }));

      const res = await fetch('http://127.0.0.1:8000/api/orders/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer: user?.customer_id,
          order_items: orderItemsPayload,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Failed to place the order.');
      }

      // Order created successfully!
      clearCart();
      alert('Order placed successfully!');
      router.push('/profile');
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong while placing your order.');
    } finally {
      setSubmitLoading(false);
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
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mb-10">Checkout</h1>

        {errorMsg && (
          <div className="mb-6 rounded-2xl bg-red-50 p-4 border border-red-200/50 text-sm font-semibold text-red-650 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400">
            ⚠️ {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Shipping Addresses Section */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            
            {/* Address Selection */}
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50">
              <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-4 mb-6">
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Shipping Address</h2>
                {!showAddressForm && (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="text-sm font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                  >
                    + Add New
                  </button>
                )}
              </div>

              {showAddressForm ? (
                <form onSubmit={handleAddAddress} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Address Line 1</label>
                    <input
                      type="text"
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      placeholder="Street address, P.O. box, company name"
                      className="mt-1 block w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200 outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Address Line 2 (Optional)</label>
                    <input
                      type="text"
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      placeholder="Apartment, suite, unit, building, floor"
                      className="mt-1 block w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200 outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="default_address"
                      checked={isDefault}
                      onChange={(e) => setIsDefault(e.target.checked)}
                      className="rounded border-zinc-300 text-violet-600 focus:ring-violet-500"
                    />
                    <label htmlFor="default_address" className="text-sm text-zinc-700 dark:text-zinc-300">
                      Set as default address
                    </label>
                  </div>
                  <div className="flex gap-4 mt-2">
                    <button
                      type="submit"
                      disabled={addressLoading}
                      className="rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
                    >
                      {addressLoading ? 'Saving...' : 'Save Address'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="rounded-full border border-zinc-300 dark:border-zinc-700 px-5 py-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  {addresses.length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-sm text-zinc-500 italic">No addresses saved. Please add one to continue.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {addresses.map((addr) => (
                        <label
                          key={addr.id}
                          className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
                            selectedAddressId === addr.id
                              ? 'border-violet-600 bg-violet-50/10 dark:border-violet-500 dark:bg-violet-950/10'
                              : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/30'
                          }`}
                        >
                          <input
                            type="radio"
                            name="address"
                            checked={selectedAddressId === addr.id}
                            onChange={() => setSelectedAddressId(addr.id)}
                            className="mt-1 border-zinc-300 text-violet-600 focus:ring-violet-500"
                          />
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                              {addr.address_line1} {addr.address_line2 ? `, ${addr.address_line2}` : ''}
                            </p>
                            {addr.default_address && (
                              <span className="mt-1 inline-flex items-center rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-600 dark:bg-violet-950/40 dark:text-violet-400">
                                Default
                              </span>
                            )}
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Payment Method Placeholder */}
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 border-b border-zinc-150 dark:border-zinc-800 pb-4 mb-4">
                Payment Method
              </h2>
              <div className="flex items-center gap-3 p-4 rounded-2xl border border-violet-600 bg-violet-50/10 dark:border-violet-500 dark:bg-violet-950/10">
                <svg className="w-6 h-6 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Cash on Delivery (COD)</p>
                  <p className="text-xs text-zinc-500">Pay cash when the courier delivers to your address.</p>
                </div>
              </div>
            </div>

          </div>

          {/* Checkout Total Card */}
          <div className="lg:col-span-4">
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 border-b border-zinc-150 dark:border-zinc-800 pb-4">
                Your Order
              </h2>

              <div className="mt-6 flex flex-col gap-4 border-b border-zinc-150 dark:border-zinc-800 pb-6 max-h-60 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <div className="flex-1 pr-4">
                      <span className="font-semibold text-zinc-850 dark:text-zinc-100">{item.title}</span>
                      <span className="text-zinc-400 text-xs ml-2">x{item.qty}</span>
                    </div>
                    <span className="font-bold text-zinc-900 dark:text-zinc-50">${(item.price * item.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>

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
                <button
                  onClick={handlePlaceOrder}
                  disabled={submitLoading || cartItems.length === 0}
                  className="block w-full text-center rounded-full bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-violet-500 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {submitLoading ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
