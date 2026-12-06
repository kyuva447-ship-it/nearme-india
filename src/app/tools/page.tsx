import type { Metadata } from 'next';
import Link from 'next/link';
import { Calculator, ArrowRight, ShieldCheck } from 'lucide-react';
import FreeCalculatorsSuite from '@/components/FreeCalculatorsSuite';
import ViralShareBar from '@/components/ViralShareBar';
import { FREE_TOOLS } from '@/lib/freeToolsRegistry';

const canonical = 'https://www.nearme-india.org/tools';

export const metadata: Metadata = {
  title: '6 Free India Bill Tools — Shop Bill Maker, Gold Making, GST/GSTIN, Hospital & AC Calculator',
  description:
    'Free instant Indian utilities: No-GST Shop Bill Maker, 22K Gold Making Charges & 3% GST Calculator, Fake GSTIN Verifier, Hospital Overcharge Estimator, Car Garage Checker & Electricity Bill Calculator.',
  alternates: { canonical },
  openGraph: {
    title: '6 Free India Bill & Fair-Rate Tools | NearMe India',
    description:
      'Make free WhatsApp shop bills (No GST), check gold making charges, verify fake GSTINs, estimate hospital & garage overcharges, and calculate electricity bills — 100% free.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default function FreeToolsPage() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'NearMe India Free Daily Money-Saving & Shop Tools',
      itemListElement: FREE_TOOLS.map((tool, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: tool.title,
        url: `https://www.nearme-india.org/tools/${tool.slug}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'NearMe India Free Bill & Fair-Rate Tools',
      url: canonical,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
      description:
        'Free Indian utility suite: Shop Bill Maker (No GST), Gold Making Charges Calculator, Fake GSTIN Verifier, Hospital Bill Overcharge Estimator, Car Garage Quote Checker & Electricity Bill Calculator.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white py-10 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="max-w-6xl mx-auto space-y-8">
        <section className="text-center max-w-3xl mx-auto space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-400 flex items-center justify-center gap-1.5">
            <Calculator className="w-4 h-4" /> 6 Free Indian Money-Saving &amp; Shop Tools
          </p>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Check Fair Prices, Verify GSTINs &amp; Make Free WhatsApp Shop Bills
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            100% free browser tools built for India — zero login, zero ads, instant WhatsApp sharing.
          </p>
        </section>

        <FreeCalculatorsSuite initialTab="billmaker" />

        {/* Dedicated SEO Landing Pages Directory for Google Crawl & Direct Sharing */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-black text-white">
            Direct Tool Links (Bookmark or Share Any Individual Tool)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {FREE_TOOLS.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-5 flex flex-col justify-between gap-2 transition-all"
              >
                <div className="space-y-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">
                    {tool.badge}
                  </p>
                  <h3 className="text-sm font-black text-white">{tool.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{tool.description}</p>
                </div>
                <span className="text-xs font-bold text-cyan-300 flex items-center gap-1 pt-1">
                  Open Dedicated Tool <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <ViralShareBar
          title="6 Free India Bill Tools — Shop Bill Maker, Gold Making, GST/GSTIN, Hospital & AC Calculator"
          url={canonical}
          summary="Make free WhatsApp shop bills (no GST), check 22K gold making charges, verify fake GSTINs, check hospital/garage bills, and calculate AC power cost — 100% free."
          heading="Help Friends, Family & Shopkeepers Save Money — Share This Free Suite"
        />

        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Have an actual PDF or photo of your bill?
            </p>
            <h2 className="text-base sm:text-lg font-black text-white">
              Audit 1–500+ Page Hospital, Garage, Pharmacy or B2B Bills Line-by-Line
            </h2>
          </div>
          <Link
            href="/#auditor"
            className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black whitespace-nowrap flex items-center justify-center gap-2 transition-colors"
          >
            Open Full Bill Auditor <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}
