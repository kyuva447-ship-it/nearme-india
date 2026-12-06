import type { Metadata } from 'next';

const canonical = 'https://www.nearme-india.org/add-shop';

export const metadata: Metadata = {
  title: 'Add Your Local Shop Online Free in India (No GST Required)',
  description:
    'Add your kirana store, clinic, garage, tailor, salon, or service shop to NearMe India free in 30 seconds — only Shop Name & Mobile Number needed.',
  alternates: { canonical },
  openGraph: {
    title: 'Add Your Shop Free (No GST Needed) | NearMe India',
    description:
      'Get a Google-indexed shop page, 2 free customer leads, and a printable Counter QR Standee in 30 seconds — zero GST required.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default function AddShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
