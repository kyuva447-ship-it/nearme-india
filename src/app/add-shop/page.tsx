'use client';

import React, { useState } from 'react';
import { Store, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/Toast';

export default function AddShopPage() {
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [category, setCategory] = useState('Local Services');
  const [gstin, setGstin] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    businessName: string;
    phone: string;
    gstin: string | null;
    merchantId: string;
  } | null>(null);
  const { toast } = useToast();

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!businessName.trim() || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      toast('Enter your Shop Name and valid 10-digit Indian mobile number', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: businessName.trim(),
          phone: cleanPhone,
          city: city.trim() || 'Bengaluru',
          category: category.trim() || 'Local Services',
          gstin: gstin.trim().toUpperCase(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.merchant_id) {
        localStorage.setItem('nearme_user_phone', data.phone);
        setResult({
          businessName: businessName.trim(),
          phone: cleanPhone,
          gstin: gstin.trim() ? gstin.trim().toUpperCase() : null,
          merchantId: data.merchant_id,
        });
        toast('Shop listed free! 2 Free Customer Leads unlocked.', 'success');
      } else {
        toast(data.error || 'Could not list shop right now', 'error');
      }
    } catch {
      toast('Connection failed. Please retry.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-white">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
        <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
          <Store className="w-7 h-7 text-emerald-400" />
        </div>
        <div className="text-center space-y-1.5">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            No GST Required • 2 Free Leads
          </span>
          <h1 className="text-2xl font-black">List Your Shop Free in 30 Seconds</h1>
          <p className="text-slate-400 text-xs">
            No GST number needed. Small shops, garages, plumbers, home businesses &amp; wholesalers can join free with just a mobile number.
          </p>
        </div>

        {!result ? (
          <form onSubmit={handleOnboard} className="space-y-3">
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Shop / Business / Service Name"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-Digit Mobile"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white font-mono outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City (e.g. Bengaluru)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category (e.g. Kirana, Mechanic, Plumber, Salon)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            />
            <div>
              <input
                type="text"
                maxLength={15}
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="GSTIN — Optional (No GST? Leave blank!)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white font-mono uppercase outline-none focus:border-emerald-500"
              />
              <p className="text-[11px] text-emerald-300/90 mt-1 px-1">
                No GST? Leave empty — 100% free with mobile verification. Adding GST is optional.
              </p>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              List Shop Free &amp; Get 2 Free Leads
            </button>
          </form>
        ) : (
          <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl p-5 space-y-3 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <p className="font-bold text-white">{result.businessName} is Live!</p>
            <p className="text-xs font-mono text-emerald-300">
              Mobile Verified (+91 {result.phone}) · 2 Free Leads Credited
              {result.gstin ? ` · GSTIN ${result.gstin}` : ' · No GST Needed'}
            </p>
            <Link
              href="/dashboard"
              className="block w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl"
            >
              Open Merchant Dashboard
            </Link>
            <Link
              href="/card"
              className="block w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-emerald-200 text-xs font-bold rounded-xl"
            >
              Download Free Counter QR Standee
            </Link>
          </div>
        )}

        <div className="text-center pt-2 border-t border-slate-800">
          <Link href="/" className="text-xs text-slate-400 hover:text-white">
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}

