'use client';
import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useToast } from '@/components/Toast';
import UpiFallbackModal from '@/components/UpiFallbackModal';
import SavingsPassModal from '@/components/SavingsPassModal';

export default function PricingPage() {
  const { toast } = useToast();
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [fallbackPlan, setFallbackPlan] = useState<{ name: string; amount: number } | null>(null);
  const [confirmedPlan, setConfirmedPlan] = useState<{ name: string; amount: number } | null>(null);

  const handlePayment = async (planName: string, amount: number) => {
    setBusyPlan(planName);
    toast(`Initiating secure Razorpay checkout for ${planName} (₹${amount})...`, 'info');
    try {
      const savedPhone =
        typeof window !== 'undefined' ? localStorage.getItem('nearme_user_phone') || '' : '';
      const cleanDigits = savedPhone.replace(/\D/g, '').slice(-10);
      const actionType =
        amount === 999 || amount === 299
          ? 'pro_subscription'
          : amount === 49
            ? 'lead_unlock'
            : 'wallet_recharge';
      const orderMetadata = {
        plan: planName,
        ...(cleanDigits.length === 10 ? { merchant_id: `m-${cleanDigits}` } : {}),
      };

      const res = await fetch('/api/payment/razorpay-split', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          type: actionType,
          phone: cleanDigits || undefined,
          metadata: orderMetadata,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data?.error || 'Could not initiate checkout order', 'error');
        return;
      }

      if (data.fallbackMode || !data.order_id || !data.key_id) {
        setFallbackPlan({ name: planName, amount });
        return;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const Rzp = typeof window !== 'undefined' ? (window as any).Razorpay : null;
      if (!Rzp) {
        setFallbackPlan({ name: planName, amount });
        return;
      }

      const rzp = new Rzp({
        key: data.key_id,
        amount: data.amount,
        currency: data.currency || 'INR',
        name: 'NearMe India',
        description: planName,
        order_id: data.order_id,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...response,
              actionType,
              amountInRupees: amount,
              phone: cleanDigits || undefined,
              metadata: orderMetadata,
            }),
          });
          if (!verifyRes.ok) {
            toast('Payment signature verification failed', 'error');
            return;
          }
          toast(`${planName} verified and activated!`, 'success');
          window.location.href = `/success?payment_id=${encodeURIComponent(
            response.razorpay_payment_id || data.order_id
          )}&amount=${amount}&item=${encodeURIComponent(planName)}`;
        },
        prefill: cleanDigits ? { contact: cleanDigits } : undefined,
        theme: { color: '#059669' },
        modal: {
          ondismiss: () => setFallbackPlan({ name: planName, amount }),
        },
      });
      rzp.on('payment.failed', () => setFallbackPlan({ name: planName, amount }));
      rzp.open();
    } catch {
      toast('Checkout gateway unavailable right now', 'error');
    } finally {
      setBusyPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 py-16 text-slate-100">
      {fallbackPlan && (
        <UpiFallbackModal
          amount={fallbackPlan.amount}
          onClose={() => setFallbackPlan(null)}
          onSuccess={() => {
            setConfirmedPlan(fallbackPlan);
            setFallbackPlan(null);
            toast(`${fallbackPlan.name} lock recorded!`, 'success');
          }}
        />
      )}
      {confirmedPlan && (
        <SavingsPassModal
          amount={confirmedPlan.amount}
          service={confirmedPlan.name}
          onClose={() => setConfirmedPlan(null)}
        />
      )}
      <div className="max-w-6xl mx-auto px-6 space-y-12">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
            Transparent Pricing for Customers &amp; Local Businesses
          </h1>
          <p className="text-lg text-slate-400">
            Instant Razorpay Live UPI &amp; Card checkout · Start free with 2 customer leads, top up only when you grow.
          </p>
        </div>

        {/* Low-Friction Instant Entry Strip (₹49 & ₹299/mo Verified Pro) */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-950/80 border border-cyan-500/40 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                Quick Try · Zero Commitment
              </span>
              <h2 className="text-xl font-black text-white">₹49 Instant Lead / Bill Audit Pass</h2>
              <p className="text-xs text-slate-300">
                Unlock 1 verified customer phone lead OR 1 instant bill overcharge audit report via Razorpay UPI.
              </p>
            </div>
            <button
              type="button"
              disabled={busyPlan === 'Instant Pass'}
              onClick={() => handlePayment('Instant Pass', 49)}
              className="px-5 py-3.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-xs font-black whitespace-nowrap shrink-0 transition-colors"
            >
              {busyPlan === 'Instant Pass' ? 'Opening Razorpay...' : 'Pay ₹49 via Razorpay'}
            </button>
          </div>

          <div className="bg-slate-950/80 border border-amber-400/45 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                Best for Local Shops
              </span>
              <h2 className="text-xl font-black text-white">₹299/mo Verified Pro Badge</h2>
              <p className="text-xs text-slate-300">
                Rank #1 in your city directory, display the Gold PRO Trust Seal, and receive priority buyer matches.
              </p>
            </div>
            <button
              type="button"
              disabled={busyPlan === 'Verified Pro Badge'}
              onClick={() => handlePayment('Verified Pro Badge', 299)}
              className="px-5 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 text-xs font-black whitespace-nowrap shrink-0 transition-colors"
            >
              {busyPlan === 'Verified Pro Badge' ? 'Opening Razorpay...' : 'Activate ₹299/mo'}
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Starter Pack */}
          <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700 flex flex-col">
            <h3 className="text-xl font-bold text-emerald-400 mb-2">Starter Merchant Wallet</h3>
            <div className="text-4xl font-black text-white mb-6">₹199</div>
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0"/> <span className="text-sm text-slate-300">₹199 Lead Wallet Balance (4 Verified Customer Phone Unlocks at ₹49 each)</span></li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0"/> <span className="text-sm text-slate-300">Google-Indexed Shop Profile &amp; Free Counter QR Standee</span></li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0"/> <span className="text-sm text-slate-300">15/85 Razorpay Escrow Access Included</span></li>
            </ul>
            <button
              type="button"
              disabled={busyPlan === 'Starter Pack'}
              onClick={() => handlePayment('Starter Pack', 199)}
              className="w-full py-4 rounded-xl bg-slate-700 hover:bg-slate-600 disabled:opacity-60 text-white font-bold transition-colors"
            >
              {busyPlan === 'Starter Pack' ? 'Opening Razorpay...' : 'Top Up ₹199 via Razorpay'}
            </button>
          </div>

          {/* Growth Pack */}
          <div className="bg-gradient-to-b from-emerald-600 to-teal-700 rounded-3xl p-8 border border-emerald-500 flex flex-col transform md:-translate-y-4 shadow-2xl shadow-emerald-900/50">
            <div className="bg-emerald-400 text-teal-900 text-xs font-black uppercase tracking-wider py-1 px-3 rounded-full self-start mb-4">Most Popular</div>
            <h3 className="text-xl font-bold text-white mb-2">Growth Merchant Wallet</h3>
            <div className="text-4xl font-black text-white mb-6">₹499</div>
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0"/> <span className="text-sm text-emerald-50">₹499 Lead Wallet Balance (10 Verified Customer Phone Unlocks)</span></li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0"/> <span className="text-sm text-emerald-50">Priority AI Lead Matching Across Your City</span></li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0"/> <span className="text-sm text-emerald-50">GSTIN Mod-36 Trust Seal &amp; Embeddable Website Badge</span></li>
            </ul>
            <button
              type="button"
              disabled={busyPlan === 'Growth Pack'}
              onClick={() => handlePayment('Growth Pack', 499)}
              className="w-full py-4 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 disabled:opacity-60 font-black transition-colors"
            >
              {busyPlan === 'Growth Pack' ? 'Opening Razorpay...' : 'Top Up ₹499 via Razorpay'}
            </button>
          </div>

          {/* B2B Pro */}
          <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700 flex flex-col">
            <h3 className="text-xl font-bold text-indigo-400 mb-2">B2B Enterprise Plan</h3>
            <div className="text-4xl font-black text-white mb-2">₹999<span className="text-lg text-slate-500 font-normal">/month</span></div>
            <ul className="space-y-4 mb-8 flex-1 mt-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0"/> <span className="text-sm text-slate-300">Unlimited B2B Wholesale Trade &amp; Escrow Workflow Tracking</span></li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0"/> <span className="text-sm text-slate-300">Top Pan-India Directory Ranking</span></li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0"/> <span className="text-sm text-slate-300">Local Legend Verification Shield &amp; MSME 43B(h) Ready</span></li>
            </ul>
            <button
              type="button"
              disabled={busyPlan === 'B2B Pro Plan'}
              onClick={() => handlePayment('B2B Pro Plan', 999)}
              className="w-full py-4 rounded-xl bg-slate-700 hover:bg-slate-600 disabled:opacity-60 text-white font-bold transition-colors"
            >
              {busyPlan === 'B2B Pro Plan' ? 'Opening Razorpay...' : 'Subscribe ₹999/mo via Razorpay'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
