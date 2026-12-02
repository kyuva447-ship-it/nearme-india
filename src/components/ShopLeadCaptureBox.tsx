'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PhoneCall, CheckCircle2, Loader2, ShieldCheck, FileSearch, Lock } from 'lucide-react';
import { useToast } from '@/components/Toast';

interface ShopLeadCaptureBoxProps {
  shopName: string;
  city: string;
  category: string;
  merchantId?: string | null;
}

export default function ShopLeadCaptureBox({
  shopName,
  city,
  category,
  merchantId,
}: ShopLeadCaptureBoxProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [requirement, setRequirement] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      toast('Enter a valid 10-digit Indian mobile number', 'error');
      return;
    }
    if (requirement.trim().length < 4) {
      toast('Tell us briefly what quote or service you need', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/leads/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim() || 'Verified Buyer',
          phone: cleanPhone,
          requirement: requirement.trim(),
          city,
          category,
          shopName,
          merchantId: merchantId || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSubmitted(true);
        toast('Quote request received! Nearby verified providers notified.', 'success');
      } else {
        toast(data.error || 'Could not send request right now', 'error');
      }
    } catch {
      toast('Network error — please try again', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <section className="bg-emerald-950/35 border border-emerald-500/45 rounded-3xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-black text-white">
              Free Quote Request Sent for {shopName}!
            </h2>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Your requirement has been routed to verified {category} providers in {city}. Before you pay any advance, protect yourself with these 2 tools:
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/#auditor"
            className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black flex items-center gap-1.5 transition-colors"
          >
            <FileSearch className="w-4 h-4" /> Check Their Quote / Bill First
          </Link>
          <Link
            href="/escrow"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 transition-colors"
          >
            <Lock className="w-4 h-4" /> Pay Safely via 15/85 Escrow
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-slate-900 border border-cyan-500/35 rounded-3xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
            <PhoneCall className="w-3.5 h-3.5" /> Free Callback &amp; Fair-Price Quote
          </p>
          <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
            Need a Price Quote from {shopName} or Top {city} Pros?
          </h2>
        </div>
        <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1 shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" /> 100% Free for Buyers
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <input
          type="text"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Your Name"
          className="md:col-span-3 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-3 text-xs sm:text-sm text-white outline-none"
        />
        <input
          type="tel"
          maxLength={10}
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
          placeholder="10-Digit Mobile"
          className="md:col-span-3 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-3 text-xs sm:text-sm font-mono text-white outline-none"
        />
        <input
          type="text"
          value={requirement}
          onChange={(e) => setRequirement(e.target.value)}
          placeholder={`What do you need? (e.g. ${category} rate / service)`}
          className="md:col-span-4 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-3 text-xs sm:text-sm text-white outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="md:col-span-2 py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Get Free Quote'}
        </button>
      </form>
    </section>
  );
}
