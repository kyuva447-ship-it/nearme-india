'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, MapPin, ShieldCheck, CheckCircle2, ArrowRight, Store } from 'lucide-react';

export interface ShopCardSummary {
  slug: string;
  businessName: string;
  city: string;
  category: string;
  address: string | null;
  trustScore: number;
  isClaimed: boolean;
  isVerifiedPro: boolean;
}

interface ShopsFilterGridProps {
  shops: ShopCardSummary[];
  cities: string[];
}

const PAGE_SIZE = 24;

export default function ShopsFilterGrid({ shops, cities }: ShopsFilterGridProps) {
  const [query, setQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'unclaimed'>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shops.filter((s) => {
      if (selectedCity !== 'All' && s.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }
      if (statusFilter === 'verified' && !s.isClaimed) return false;
      if (statusFilter === 'unclaimed' && s.isClaimed) return false;
      if (!q) return true;
      return (
        s.businessName.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (s.address ? s.address.toLowerCase().includes(q) : false)
      );
    });
  }, [shops, query, selectedCity, statusFilter]);

  const visibleShops = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visibleShops.length);

  return (
    <div className="space-y-6">
      {/* Fast Search & Filter Controls */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center gap-2.5 bg-slate-950 border border-slate-700 focus-within:border-emerald-400 rounded-xl px-3.5 py-2.5">
            <Search className="w-4 h-4 text-cyan-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search shop name, city, garage, lab, pharmacy, hardware..."
              aria-label="Filter local shops"
              className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-slate-400 outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {(
              [
                { id: 'all', label: 'All Shops' },
                { id: 'verified', label: 'Verified' },
                { id: 'unclaimed', label: 'Claimable (2 Free Leads)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  statusFilter === tab.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-950 border border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* City Quick Filter */}
        {cities.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-bold mr-1">City:</span>
            <button
              type="button"
              onClick={() => {
                setSelectedCity('All');
                setVisibleCount(PAGE_SIZE);
              }}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                selectedCity === 'All'
                  ? 'bg-cyan-500 text-slate-950 font-extrabold'
                  : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-cyan-500/50'
              }`}
            >
              All ({shops.length})
            </button>
            {cities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setSelectedCity(city);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  selectedCity === city
                    ? 'bg-cyan-500 text-slate-950 font-extrabold'
                    : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-cyan-500/50'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>
          Showing <strong className="text-white">{visibleShops.length}</strong> of{' '}
          <strong className="text-white">{filtered.length}</strong> local businesses
        </span>
        {selectedCity !== 'All' || query || statusFilter !== 'all' ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCity('All');
              setStatusFilter('all');
              setVisibleCount(PAGE_SIZE);
            }}
            className="text-cyan-300 hover:text-cyan-200 font-bold"
          >
            Reset Filters
          </button>
        ) : null}
      </div>

      {/* Empty State */}
      {visibleShops.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <Store className="w-8 h-8 text-emerald-400 mx-auto" />
          <p className="text-sm font-bold text-white">No matching shops found for that filter</p>
          <p className="text-xs text-slate-400">
            Own a shop in this city? List it free in 60 seconds and get 2 free customer leads.
          </p>
          <Link
            href="/claim"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition-colors"
          >
            List Your Shop Free <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleShops.map((shop) => (
            <article
              key={shop.slug}
              className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-cyan-300 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {shop.city}
                  </span>
                  {shop.isClaimed ? (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {shop.isVerifiedPro ? 'Gold Pro' : 'Verified'}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold">
                      Unclaimed · 2 Free Leads
                    </span>
                  )}
                </div>

                <h2 className="text-base font-extrabold text-white leading-snug">
                  <Link href={`/shop/${shop.slug}`} className="hover:text-emerald-300 transition-colors">
                    {shop.businessName}
                  </Link>
                </h2>
                <p className="text-xs text-slate-300 font-semibold">{shop.category}</p>
                {shop.address && (
                  <p className="text-[11px] text-slate-400 line-clamp-2">{shop.address}</p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
                <span className="text-emerald-300 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> {shop.trustScore}% Trust
                </span>
                <Link
                  href={`/shop/${shop.slug}`}
                  className="text-cyan-300 hover:text-cyan-200 font-extrabold flex items-center gap-1"
                >
                  {shop.isClaimed ? 'View Profile' : 'Claim / Inspect'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Load More Pagination */}
      {remaining > 0 && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold transition-colors"
          >
            Load More Shops ({remaining} more available)
          </button>
        </div>
      )}
    </div>
  );
}
