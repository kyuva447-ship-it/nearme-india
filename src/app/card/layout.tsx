import type { Metadata } from 'next';

const canonical = 'https://www.nearme-india.org/card';

export const metadata: Metadata = {
  title: 'Free Shop Counter QR Standee & WhatsApp Business Card Maker (India)',
  description:
    'Generate a printable Shop Counter QR Standee (PNG) and WhatsApp Digital Business Card in 15 seconds — 100% free for Indian shop owners, with or without GST.',
  alternates: { canonical },
  openGraph: {
    title: 'Free Shop Counter QR Standee & WhatsApp Card Maker | NearMe India',
    description:
      'Create a high-resolution printable Shop Counter QR Standee and digital business card free in 15 seconds — no GST or login required.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default function CardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
