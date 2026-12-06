import type { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';

export const metadata: Metadata = {
  alternates: {
    canonical: 'https://www.nearme-india.org',
  },
};

export default function HomePage() {
  return <HomeClient />;
}
