import type { Metadata } from 'next';

const canonical = 'https://www.nearme-india.org/claim';

export const metadata: Metadata = {
  title: 'List Your Shop Free in India (No GST Needed) + Get 2 Free Leads',
  description:
    'Claim or list your local Indian shop, clinic, garage, or service business free in 30 seconds using just your mobile number — No GST needed. Get 2 free customer leads immediately.',
  alternates: { canonical },
  openGraph: {
    title: 'List Your Shop Free in India (No GST Needed) + 2 Free Leads | NearMe India',
    description:
      'Register your shop free in 30 seconds with just your mobile number (no GST required) and unlock 2 free customer leads plus a free Counter QR Standee.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default function ClaimLayout({ children }: { children: React.ReactNode }) {
  return children;
}
