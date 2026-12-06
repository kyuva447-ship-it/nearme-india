import type { Metadata } from 'next';

const canonical = 'https://www.nearme-india.org/search';

export const metadata: Metadata = {
  title: 'Search Verified Local Shops & Services Near Me Across India',
  description:
    'Find verified plumbers, electricians, car & bike garages, diagnostic labs, pharmacies, tailors, and wholesale suppliers across 19,300+ Indian pincodes.',
  alternates: { canonical },
  openGraph: {
    title: 'Search Verified Local Shops & Services Near Me | NearMe India',
    description:
      'Compare fair local rates and connect directly with verified shops and technicians across Bengaluru, Hyderabad, Delhi, Mumbai, Pune, Chennai & all India.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return children;
}
