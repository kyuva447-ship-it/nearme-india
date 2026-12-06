import type { Metadata } from 'next';

const canonical = 'https://www.nearme-india.org/escrow';

export const metadata: Metadata = {
  title: '15/85 UPI Escrow Protection & 6-Digit Delivery OTP (Razorpay Live)',
  description:
    'Stop losing advance payments to unknown contractors or suppliers. Lock 15% via Razorpay Escrow and release 85% only after 6-digit Delivery OTP confirmation.',
  alternates: { canonical },
  openGraph: {
    title: '15/85 UPI Escrow Protection & 48-Hour Refund Guarantee | NearMe India',
    description:
      'Protect advance payments for local services and wholesale orders with Razorpay Escrow and 6-digit Delivery OTP verification.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default function EscrowLayout({ children }: { children: React.ReactNode }) {
  return children;
}
