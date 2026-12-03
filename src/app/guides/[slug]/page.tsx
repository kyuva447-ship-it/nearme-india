import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2, HelpCircle, BookOpen, ShieldCheck } from 'lucide-react';
import { fetchAllSeoGuides, fetchSeoGuideBySlug } from '@/lib/seoGuides';
import ViralShareBar from '@/components/ViralShareBar';
import InstantRazorpayButton from '@/components/InstantRazorpayButton';

export const revalidate = 600;

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const guide = await fetchSeoGuideBySlug(params.slug);
  if (!guide) {
    return { title: 'Guide Not Found | NearMe India' };
  }

  const canonical = `https://www.nearme-india.org/guides/${guide.slug}`;
  return {
    title: guide.title,
    description: guide.description,
    keywords: guide.keywords,
    alternates: { canonical },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: canonical,
      siteName: 'NearMe India',
      type: 'article',
      publishedTime: guide.publishedAt,
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.title,
      description: guide.description,
    },
  };
}

export default async function GuideDetailPage({ params }: PageProps) {
  const guide = await fetchSeoGuideBySlug(params.slug);
  if (!guide) {
    notFound();
  }

  const allGuides = await fetchAllSeoGuides();
  const related = allGuides.filter((g) => g.slug !== guide.slug).slice(0, 3);
  const canonical = `https://www.nearme-india.org/guides/${guide.slug}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      datePublished: guide.publishedAt,
      dateModified: guide.publishedAt,
      mainEntityOfPage: canonical,
      author: {
        '@type': 'Organization',
        name: 'NearMe India',
        url: 'https://www.nearme-india.org',
      },
      publisher: {
        '@type': 'Organization',
        name: 'NearMe India',
        url: 'https://www.nearme-india.org',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.nearme-india.org' },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: 'https://www.nearme-india.org/guides' },
        { '@type': 'ListItem', position: 3, name: guide.title, item: canonical },
      ],
    },
    ...(guide.faqs.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: guide.faqs.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: f.answer,
              },
            })),
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white py-10 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="max-w-4xl mx-auto space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
          <Link href="/" className="hover:text-white">Home</Link>
          <span>/</span>
          <Link href="/guides" className="hover:text-white">Guides</Link>
          <span>/</span>
          <span className="text-slate-200 font-semibold">{guide.category}</span>
        </nav>

        <article className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="space-y-3 border-b border-slate-800 pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-bold">
                {guide.category}
              </span>
              <span className="text-slate-400 font-mono">
                {guide.cityFocus} · {guide.readMinutes} min read
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-white">
              {guide.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {guide.description}
            </p>
          </div>

          <div className="space-y-6">
            {guide.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="text-lg sm:text-xl font-extrabold text-emerald-300">
                  {sec.heading}
                </h2>
                <p className="text-sm text-slate-200 leading-relaxed">{sec.body}</p>
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="space-y-2 pt-1">
                    {sec.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Direct Action Conversion Box */}
          <div className="bg-gradient-to-r from-emerald-950/90 via-slate-950 to-cyan-950/80 border border-emerald-500/45 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Try NearMe India Live Now
              </p>
              <p className="text-sm font-bold text-white">
                Audit bills in 60s, use our free Gold/Hospital/Garage calculators, or list your shop free (No GST needed) + 2 free leads.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href={guide.ctaHref}
                className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black whitespace-nowrap flex items-center justify-center gap-2 transition-colors"
              >
                {guide.ctaLabel} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/tools"
                className="px-4 py-3 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-400/50 text-cyan-200 text-xs sm:text-sm font-black whitespace-nowrap flex items-center justify-center gap-1.5 transition-colors"
              >
                Free Calculators
              </Link>
              <InstantRazorpayButton
                label="₹49 Express Pass (UPI)"
                itemName={`Express Audit / Lead Pass — ${guide.category}`}
                amountInRupees={49}
                actionType="lead_unlock"
                metadata={{ guide_slug: guide.slug }}
                variant="gold"
                className="py-3"
              />
            </div>
          </div>

          {guide.faqs.length > 0 && (
            <section className="space-y-3 pt-4 border-t border-slate-800">
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-cyan-400" />
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {guide.faqs.map((faq) => (
                  <div
                    key={faq.question}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5"
                  >
                    <h3 className="text-sm font-bold text-white">{faq.question}</h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>

        <ViralShareBar
          title={guide.title}
          url={canonical}
          summary={guide.description}
          heading="Share this free guide on WhatsApp so others don't overpay"
        />

        {related.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              More Free Guides on NearMe India
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/guides/${r.slug}`}
                  className="bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-xl p-4 space-y-1.5 transition-colors"
                >
                  <span className="text-[10px] font-bold uppercase text-cyan-300">{r.category}</span>
                  <p className="text-xs sm:text-sm font-bold text-white leading-snug">{r.title}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
