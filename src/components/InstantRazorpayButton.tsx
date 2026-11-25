'use client';

import { useState } from 'react';
import { Loader2, Crown, Zap } from 'lucide-react';
import { triggerNearMeCheckout } from '@/lib/razorpayClient';
import { useToast } from '@/components/Toast';

interface InstantRazorpayButtonProps {
  label: string;
  itemName: string;
  amountInRupees: number;
  actionType: 'lead_unlock' | 'wallet_recharge' | 'pro_subscription';
  metadata?: Record<string, string | number>;
  phoneOverride?: string;
  variant?: 'gold' | 'emerald' | 'cyan';
  className?: string;
}

export default function InstantRazorpayButton({
  label,
  itemName,
  amountInRupees,
  actionType,
  metadata,
  phoneOverride,
  variant = 'gold',
  className = '',
}: InstantRazorpayButtonProps) {
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const variantClasses =
    variant === 'emerald'
      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
      : variant === 'cyan'
        ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
        : 'bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950';

  const handleClick = () => {
    setBusy(true);
    toast(`Opening secure Razorpay UPI checkout (₹${amountInRupees})...`, 'info');
    triggerNearMeCheckout({
      itemName,
      amountInRupees,
      actionType,
      metadata,
      phoneOverride,
      onSuccess: () => {
        setBusy(false);
        toast(`${itemName} activated!`, 'success');
      },
      onFallback: () => {
        setBusy(false);
        toast('Checkout cancelled or unavailable — you can retry anytime on /pricing', 'info');
      },
    });
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleClick}
      className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-60 transition-all whitespace-nowrap ${variantClasses} ${className}`}
    >
      {busy ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : variant === 'gold' ? (
        <Crown className="w-3.5 h-3.5" />
      ) : (
        <Zap className="w-3.5 h-3.5" />
      )}
      {busy ? 'Opening Razorpay...' : label}
    </button>
  );
}
