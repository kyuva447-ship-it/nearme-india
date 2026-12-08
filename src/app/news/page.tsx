import type { Metadata } from 'next';
import Link from 'next/link';
import { Newspaper, ArrowRight, CheckCircle2, ShieldAlert, Calculator, Store } from 'lucide-react';
import { loadNewsroomBulletins } from '@/lib/aiCompanyEngine';
import ViralShareBar from '@/components/ViralShareBar';

export const revalidate = 300;

const canonical = 'https://www.nearme-india.org/news';

export const metadata: Metadata = {
  title: 'Daily India Fair-Price Alerts & Bill Overcharge Newsroom | NearMe India',
  description:
    'Live daily Indian consumer advisories on 22K gold making charges, private hospital bill consumables, fake GSTIN scams, car service overcharging, electricity bills, and free No-GST shop tools.',
  alternates: { canonical },
  openGraph: {
    title: 'Daily India Fair-Price & Bill Watch Newsroom | NearMe India',
    description:
      'Updated automatically twice daily with city-specific Indian fair-price benchmarks, scam alerts, and free bill-checking tools.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default async function ConsumerNewsroomPage() {
  const bulletins = await loadNewsroomBulletins();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'NearMe India Daily Fair-Price & Consumer Watch Newsroom',
    url: canonical,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: bulletins.slice(0, 15).map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'NewsArticle',
          headline: b.headline,
          description: b.summary,
          datePublished: b.publishedAt,
          publisher: {
            '@type': 'Organization',
            name: 'NearMe India',
            url: 'https://www.nearme-india.org',
          },
          mainEntityOfPage: `${canonical}#${b.slug}`,
        },
      })),
    },
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white py-10 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <main className="max-w-5xl mx-auto space-y-8">
        <section className="text-center max-w-3xl mx-auto space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-amber-400 flex items-center justify-center gap-1.5">
            <Newspaper className="w-4 h-4" /> Autonomous Consumer Watch Newsroom • Updated 2x Daily
          </p>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            India Fair-Price Alerts &amp; Bill Overcharge Bulletins
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Daily city-by-city consumer briefings covering 22K gold making charges, hospital bill markups, fake GSTIN bills, car/bike garage quotes, and free small-shop growth tools.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Link
              href="/tools"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5"
            >
              <Calculator className="w-4 h-4" /> 6 Free Fair-Price Tools
            </Link>
            <Link
              href="/feed"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-fuchsia-500/40 text-fuchsia-300 text-xs font-bold"
            >
              Visual Cards &amp; Reels Feed
            </Link>
            <Link
              href="/claim"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-bold flex items-center gap-1.5"
            >
              <Store className="w-4 h-4" /> List Shop Free (No GST)
            </Link>
          </div>
        </section>

        <section className="space-y-5">
          {bulletins.map((item) => (
            <article
              key={item.id}
              id={item.slug}
              className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-3xl p-6 space-y-4 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-300 font-black uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" /> {item.category} · {item.cityFocus}
                </span>
                <time dateTime={item.publishedAt} className="text-slate-400 font-mono">
                  {new Date(item.publishedAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </time>
              </div>

              <h2 className="text-lg sm:text-xl font-black text-white leading-snug">
                {item.headline}
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.summary}</p>

              <ul className="space-y-1.5 pt-1">
                {item.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="text-xs text-slate-200 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
                <Link
                  href={item.toolPath || '/tools'}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 transition-colors"
                >
                  {item.toolLabel || 'Check Fair Price Free'} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/#auditor"
                  className="text-xs font-bold text-cyan-300 hover:text-cyan-200"
                >
                  Upload Actual Bill (1–500+ Pages) →
                </Link>
              </div>
            </article>
          ))}
        </section>

        <ViralShareBar
          title="Daily India Fair-Price & Bill Overcharge Newsroom — NearMe India"
          url={canonical}
          summary="Daily consumer alerts on gold making charges, hospital bills, fake GSTINs, car service quotes & free shop tools across India."
          heading="Warn Friends & Family About Overcharging — Share This Newsroom"
        />
      </main>
    </div>
  );
}
