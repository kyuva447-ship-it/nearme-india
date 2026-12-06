import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, MapPin, Store, ArrowRight, Calculator, ShieldCheck } from 'lucide-react';
import { supabaseAdmin } from '@/lib/supabase/server';
import { buildShopSlug } from '@/lib/shopDirectory';
import ShopLeadCaptureBox from '@/components/ShopLeadCaptureBox';
import ViralShareBar from '@/components/ViralShareBar';

function formatCity(raw: string): string {
  return decodeURIComponent(raw || 'bengaluru')
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const CITY_CATEGORIES = [
  { slug: 'hospital-bill-overcharge-check', label: 'Hospital Bill Overcharge Check' },
  { slug: 'car-garage-bill-check', label: 'Car & Bike Garage Bill Check' },
  { slug: 'gold-making-charges-check', label: 'Gold Making Charges Check' },
  { slug: 'diagnostic-labs', label: 'Diagnostic Labs & Pathology' },
  { slug: 'plumber', label: 'Plumbers Near Me' },
  { slug: 'electrician', label: 'Electricians Near Me' },
  { slug: 'ac-repair', label: 'AC Repair & Servicing' },
  { slug: 'car-service', label: 'Car Service Centers' },
  { slug: 'bike-repair', label: 'Bike & Scooter Repair' },
  { slug: 'pharmacy-jan-aushadhi', label: 'Pharmacy & Jan Aushadhi' },
  { slug: 'wholesale-cement-tmt', label: 'Cement, Steel & Hardware' },
  { slug: 'carpenter', label: 'Carpenters & Furniture' },
  { slug: 'interior-renovation', label: 'Interior & Home Renovation' },
  { slug: 'solar-panel-installation', label: 'Solar & Inverter Dealers' },
  { slug: 'packers-movers', label: 'Packers & Movers' },
  { slug: 'mobile-laptop-repair', label: 'Mobile & Laptop Repair' },
  { slug: 'pest-control', label: 'Pest Control Services' },
  { slug: 'tailor', label: 'Local Tailors & Boutiques' },
];

export async function generateMetadata({
  params,
}: {
  params: { city: string };
}): Promise<Metadata> {
  const cityName = formatCity(params.city);
  const canonical = `https://www.nearme-india.org/services/${encodeURIComponent(params.city)}`;
  const title = `Verified Local Services, Shops & Bill Audit in ${cityName}`;
  const description = `Find trusted local shops in ${cityName}, check hospital, garage & gold bills for hidden overcharges, pay safely via 15/85 UPI Escrow, or list your ${cityName} shop FREE (No GST needed).`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} | NearMe India`,
      description,
      url: canonical,
      siteName: 'NearMe India',
      type: 'website',
    },
  };
}

export default async function CityServicesHubPage({
  params,
}: {
  params: { city: string };
}) {
  const cityName = formatCity(params.city);
  const canonical = `https://www.nearme-india.org/services/${encodeURIComponent(params.city)}`;

  let localShops: Array<{ slug: string; name: string; category: string; isClaimed: boolean }> = [];

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
  ) {
    try {
      const [{ data: wallets }, { data: leads }] = await Promise.all([
        supabaseAdmin
          .from('merchant_wallets')
          .select('merchant_id, business_name, city, category')
          .ilike('city', `%${cityName}%`)
          .limit(6),
        supabaseAdmin
          .from('outreach_leads')
          .select('id, business_name, city, category')
          .ilike('city', `%${cityName}%`)
          .order('created_at', { ascending: false })
          .limit(12),
      ]);

      const merged: Array<{ slug: string; name: string; category: string; isClaimed: boolean }> = [];
      for (const w of wallets || []) {
        if (/test-biz|demo|dummy/i.test(String(w.merchant_id || ''))) continue;
        merged.push({
          slug: buildShopSlug(String(w.business_name), String(w.city || cityName), String(w.merchant_id)),
          name: String(w.business_name),
          category: String(w.category || 'Local Services'),
          isClaimed: true,
        });
      }
      for (const l of leads || []) {
        if (/test-biz|demo|dummy/i.test(String(l.business_name || ''))) continue;
        merged.push({
          slug: buildShopSlug(String(l.business_name), String(l.city || cityName), `lead-${l.id}`),
          name: String(l.business_name),
          category: String(l.category || 'Local Services'),
          isClaimed: false,
        });
      }
      localShops = merged.slice(0, 12);
    } catch {
      // Optional DB lookup
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.nearme-india.org' },
      { '@type': 'ListItem', position: 2, name: 'Local Services', item: 'https://www.nearme-india.org/search' },
      { '@type': 'ListItem', position: 3, name: cityName, item: canonical },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white py-10 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="max-w-5xl mx-auto space-y-8">
        <nav className="flex items-center gap-2 text-xs font-bold text-slate-400">
          <Link href="/" className="hover:text-white">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/shops" className="hover:text-white">Shops</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-emerald-300">{cityName}</span>
        </nav>

        <section className="space-y-4">
          <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
            <MapPin className="w-4 h-4" /> NearMe India City Hub
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Verified Local Services &amp; Fair Rates in {cityName}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Compare verified {cityName} shops, audit any Indian bill (hospital, garage, gold, pharmacy, or B2B) in 60 seconds, or list your {cityName} shop FREE in 30 seconds — no GST needed.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/tools"
              className="px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs sm:text-sm font-black flex items-center gap-2 transition-colors"
            >
              <Calculator className="w-4 h-4" /> Free Bill &amp; Gold Calculators
            </Link>
            <Link
              href="/claim"
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black flex items-center gap-2 transition-colors"
            >
              <Store className="w-4 h-4" /> List Your {cityName} Shop Free (No GST)
            </Link>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-black text-white">
            Browse All Services &amp; Bill Checks in {cityName}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {CITY_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/services/${encodeURIComponent(params.city)}/${cat.slug}`}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 flex items-center justify-between gap-2 transition-colors"
              >
                <span className="text-sm font-bold text-white">{cat.label}</span>
                <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        {localShops.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Indexed Local Shops in {cityName}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {localShops.map((shop) => (
                <Link
                  key={shop.slug}
                  href={`/shop/${shop.slug}`}
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 space-y-1 transition-colors"
                >
                  <p className="text-sm font-extrabold text-white">{shop.name}</p>
                  <p className="text-xs text-slate-400">{shop.category}</p>
                  <span className="inline-block text-[11px] font-bold text-emerald-300 pt-1">
                    {shop.isClaimed ? 'Verified Partner →' : 'View / Claim Free →'}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <ShopLeadCaptureBox
          shopName={`Verified Local Pros in ${cityName}`}
          city={cityName}
          category="Local Services"
        />

        <ViralShareBar
          title={`Verified Local Shops & Fair Rates in ${cityName} — NearMe India`}
          url={canonical}
          summary={`Compare fair service quotes in ${cityName}, check hospital/garage/gold bills free, or list your local shop free (No GST needed).`}
          heading={`Share ${cityName} Directory on WhatsApp`}
        />
      </main>
    </div>
  );
}
