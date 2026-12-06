import type { Metadata } from 'next';

const canonical = 'https://www.nearme-india.org/contact';

export const metadata: Metadata = {
  title: 'Contact & 24/7 Self-Support Desk (EN, HI, KN, TA, TE, MR)',
  description:
    'Get instant 24/7 support for NearMe India bill audits, free shop listings, Razorpay 15/85 UPI Escrow, and refunds in 6 Indian languages.',
  alternates: { canonical },
  openGraph: {
    title: 'Contact & 24/7 Multi-Language Support | NearMe India',
    description:
      'Reach NearMe India support for bill audits, merchant onboarding, escrow OTP help, and refund queries.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
