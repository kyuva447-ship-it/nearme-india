import Link from 'next/link';
import type { Metadata } from 'next';
import { Store, QrCode } from 'lucide-react';
import { fetchPublicShops } from '@/lib/shopDirectory';
import ShopsFilterGrid, { type ShopCardSummary } from '@/components/ShopsFilterGrid';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Verified & Discovered Indian Shops Directory | NearMe India',
  description:
    'Browse local Indian businesses, car/bike garages, diagnostic labs, hardware suppliers, pharmacies, and service pros across Bengaluru, Hyderabad, Delhi, Mumbai, Pune, and Chennai. Claim your shop free and get 2 customer leads.',
  alternates: {
    canonical: 'https://www.nearme-india.org/shops',
  },
};

export default async function ShopsDirectoryPage() {
  const shops = await fetchPublicShops(120);
  const cities = Array.from(new Set(shops.map((s) => s.city))).slice(0, 14);
  const summaries: ShopCardSummary[] = shops.map((s) => ({
    slug: s.slug,
    businessName: s.businessName,
    city: s.city,
    category: s.category,
    address: s.address,
    trustScore: s.trustScore,
    isClaimed: s.isClaimed,
    isVerifiedPro: s.isVerifiedPro,
  }));

  return (
    <div className="min-h-screen bg-slate-950 text-white py-10 px-4 sm:px-6 lg:px-8">
      <main className="max-w-6xl mx-auto space-y-8">
        {/* Hero */}
        <section className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Live Pan-India Business Index · Updated Hourly
            </p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Verified &amp; Discovered Local Businesses ({summaries.length})
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Explore local shops, car/bike garages, diagnostic labs, wholesale dealers, and service pros indexed across India. Own one of these businesses? Claim your page free in 30 seconds to unlock 2 free customer leads and your printable Counter QR Standee.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/card"
              className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-2 transition-colors"
            >
              <QrCode className="w-4 h-4" /> Free Shop QR Standee
            </Link>
            <Link
              href="/claim"
              className="px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-100 text-xs font-bold flex items-center gap-2 transition-colors"
            >
              <Store className="w-4 h-4 text-cyan-400" /> Add / Claim Your Shop
            </Link>
          </div>
        </section>

        {/* Fast Searchable & Paginated Directory */}
        <ShopsFilterGrid shops={summaries} cities={cities} />
      </main>
    </div>
  );
}
