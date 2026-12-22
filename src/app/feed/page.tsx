import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Bot, Store, Calculator } from 'lucide-react';
import { ensureFreshSocialCampaigns } from '@/lib/instagramAgent';
import ZeroKeySocialDashboard from '@/components/ZeroKeySocialDashboard';
import ViralShareBar from '@/components/ViralShareBar';

export const revalidate = 300;

const canonical = 'https://www.nearme-india.org/feed';

export const metadata: Metadata = {
  title: 'Zero-Key Social Media Autopilot Dashboard & Daily Visual Feed (@nearme_india)',
  description:
    'Self-running Instagram, Facebook, WhatsApp & Reels dashboard for NearMe India — 1080x1350 visual cards, 1-tap mobile sharing, AI multi-platform post creator, and zero-key auto-post RSS feed.',
  alternates: { canonical },
  openGraph: {
    title: 'NearMe India Social Media Autopilot & Daily Visual Feed (@nearme_india)',
    description:
      'Daily self-updating Indian bill-saving visual cards, Facebook/Instagram posts, and 15-second Reels scripts.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default async function PublicVisualFeedPage() {
  // Automatically self-generates a fresh campaign every 12 hours with ZERO Vercel keys or cron secrets
  const state = await ensureFreshSocialCampaigns();
  const posts = state.posts;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'NearMe India Daily Visual Money-Saving & Social Autopilot Feed',
    url: canonical,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: posts.slice(0, 12).map((post, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'ImageObject',
          name: post.slides[0]?.headline || post.pillar,
          description: post.caption,
          contentUrl: `https://www.nearme-india.org/api/instagram/card/${encodeURIComponent(post.id)}?slide=1`,
          url: `${canonical}#${encodeURIComponent(post.id)}`,
        },
      })),
    },
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <main className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs text-slate-400">
              <Link href="/" className="hover:text-white transition-colors">
                NearMe India
              </Link>
              {' / '}
              <span className="text-emerald-400 font-semibold">Social Media Autopilot Dashboard</span>
              {' · '}
              <span>@nearme_india</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-balance">
              Zero-Key Instagram, Facebook &amp; WhatsApp Social Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Self-generates fresh visual carousels, captions, hashtags, and Reel scripts every 12 hours automatically — post to Instagram &amp; Facebook in 1 tap or connect the live RSS feed without any Vercel keys.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/agents"
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Bot className="w-3.5 h-3.5" /> 6 Live AI Agents
            </Link>
            <Link
              href="/tools"
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5" /> Free Tools
            </Link>
            <Link
              href="/claim"
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Store className="w-3.5 h-3.5" /> List Shop Free <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </header>

        <ZeroKeySocialDashboard posts={posts} lastRunAt={state.lastRunAt} />

        <ViralShareBar
          title="NearMe India Daily Money-Saving Visual Cards & Free AI Agents"
          url={canonical}
          summary="Swipe daily visual tips to stop overpaying on gold making charges, hospital bills, fake GST bills & garage quotes — plus 6 free AI agents."
          heading="Share NearMe India on WhatsApp & Local Groups"
        />
      </main>
    </div>
  );
}
