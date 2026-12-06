import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calculator, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import FreeCalculatorsSuite from '@/components/FreeCalculatorsSuite';
import ViralShareBar from '@/components/ViralShareBar';
import { FREE_TOOLS, getFreeToolBySlug } from '@/lib/freeToolsRegistry';

export function generateStaticParams() {
  return FREE_TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const tool = getFreeToolBySlug(params.slug);
  if (!tool) {
    return { title: 'Free Tool Not Found' };
  }
  const canonical = `https://www.nearme-india.org/tools/${tool.slug}`;
  return {
    title: tool.seoTitle,
    description: tool.description,
    keywords: tool.keywords,
    alternates: { canonical },
    openGraph: {
      title: tool.seoTitle,
      description: tool.description,
      url: canonical,
      siteName: 'NearMe India',
      type: 'website',
      locale: 'en_IN',
    },
    twitter: {
      card: 'summary_large_image',
      title: tool.seoTitle,
      description: tool.description,
    },
  };
}

export default function DedicatedFreeToolPage({
  params,
}: {
  params: { slug: string };
}) {
  const tool = getFreeToolBySlug(params.slug);
  if (!tool) {
    notFound();
  }

  const canonical = `https://www.nearme-india.org/tools/${tool.slug}`;
  const otherTools = FREE_TOOLS.filter((t) => t.slug !== tool.slug);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: tool.title,
      url: canonical,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
      description: tool.description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'NearMe India', item: 'https://www.nearme-india.org' },
        { '@type': 'ListItem', position: 2, name: 'Free India Tools', item: 'https://www.nearme-india.org/tools' },
        { '@type': 'ListItem', position: 3, name: tool.shortLabel, item: canonical },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: tool.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white py-10 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="max-w-6xl mx-auto space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-400 flex items-center gap-2">
          <Link href="/" className="hover:text-white">Home</Link>
          <span>/</span>
          <Link href="/tools" className="hover:text-white">Free India Tools</Link>
          <span>/</span>
          <span className="text-emerald-300 font-semibold">{tool.shortLabel}</span>
        </nav>

        <section className="text-center max-w-3xl mx-auto space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-400 flex items-center justify-center gap-1.5">
            <Calculator className="w-4 h-4" /> {tool.ogBadge}
          </p>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-balance">
            {tool.headline}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {tool.subheadline}
          </p>
        </section>

        <FreeCalculatorsSuite initialTab={tool.id} />

        <ViralShareBar
          title={`${tool.title} — NearMe India`}
          url={canonical}
          summary={tool.description}
          heading={`Share This Free ${tool.shortLabel} on WhatsApp`}
        />

        {/* Tool-specific FAQs for Google Rich Snippets */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tool.faqs.map((faq) => (
              <div key={faq.question} className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-1.5">
                <h3 className="text-sm font-extrabold text-white">{faq.question}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Cross-link all other dedicated high-volume tools */}
        <section className="space-y-3">
          <h2 className="text-base font-black text-white">More 100% Free Indian Money-Saving &amp; Shop Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {otherTools.map((other) => (
              <Link
                key={other.slug}
                href={`/tools/${other.slug}`}
                className="bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 space-y-1 transition-colors"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  {other.badge}
                </p>
                <p className="text-xs font-extrabold text-white">{other.shortLabel}</p>
              </Link>
            ))}
          </div>
        </section>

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
