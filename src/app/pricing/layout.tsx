import type { Metadata } from 'next';

const canonical = 'https://www.nearme-india.org/pricing';

export const metadata: Metadata = {
  title: 'Transparent Pricing — Free Shop Listing, ₹49 Bill Audit & Lead Packs',
  description:
    '100% free shop listing with 2 free leads and 6 free India bill calculators. Full 1–500+ page bill audit or pay-per-lead unlock from ₹49 via Razorpay UPI.',
  alternates: { canonical },
  openGraph: {
    title: 'Transparent Pricing — Free Shop Listing & ₹49 Unlocks | NearMe India',
    description:
      'Zero commission on direct orders. Start free with 2 customer leads, or recharge lead packs and Verified Pro via Razorpay Live UPI.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
