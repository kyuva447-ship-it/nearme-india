import type { Metadata } from 'next';
import Link from 'next/link';
import { Sparkles, ArrowRight, Calculator, Store, Rss } from 'lucide-react';
import {
  generateAutonomousInstagramPost,
  loadInstagramAgentState,
  saveInstagramAgentState,
} from '@/lib/instagramAgent';
import ViralShareBar from '@/components/ViralShareBar';

export const revalidate = 300;

const canonical = 'https://www.nearme-india.org/feed';

export const metadata: Metadata = {
  title: 'Daily India Money-Saving Visual Cards & Reels Feed (@nearme_india)',
  description:
    'Daily visual guides & short reels on spotting 22K gold making overcharges, private hospital bill markups, fake GSTIN numbers, car garage inflated quotes, and free No-GST shop tools.',
  alternates: { canonical },
  openGraph: {
    title: 'NearMe India Daily Money-Saving Visual Feed (@nearme_india)',
    description:
      'Swipe visual Indian bill-saving cards & watch short vertical reels updated daily — 100% free tools for Indian families & local shop owners.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default async function PublicVisualFeedPage() {
  const state = await loadInstagramAgentState();
  let posts = state.posts;

  if (posts.length === 0) {
    try {
      const firstPost = await generateAutonomousInstagramPost(0);
      state.posts = [firstPost];
      state.lastRunAt = new Date().toISOString();
      await saveInstagramAgentState(state);
      posts = state.posts;
    } catch {
      posts = [];
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'NearMe India Daily Visual Money-Saving & Shop Growth Feed',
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
    <div className="min-h-screen bg-slate-950 text-white py-10 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="max-w-6xl mx-auto space-y-10">
        <section className="text-center max-w-3xl mx-auto space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-fuchsia-400 flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4" /> Updated Automatically Daily • @nearme_india
          </p>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Daily India Money-Saving Visual Cards &amp; Shop Growth Feed
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Swipe quick visual checklists on Gold making charges, Hospital bills, Fake GSTIN checks, Car/Bike service rates, AC electricity costs, and Free No-GST shop tools.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Link
              href="/tools"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5"
            >
              <Calculator className="w-4 h-4" /> Try All 6 Free Tools
            </Link>
            <Link
              href="/claim"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-bold flex items-center gap-1.5"
            >
              <Store className="w-4 h-4" /> List Shop Free (No GST)
            </Link>
            <a
              href="/instagram-feed.xml"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-fuchsia-500/40 text-fuchsia-300 text-xs font-bold flex items-center gap-1.5"
            >
              <Rss className="w-4 h-4" /> Auto-Post RSS Feed
            </a>
          </div>
        </section>

        <section className="space-y-8">
          {posts.slice(0, 12).map((post) => (
            <article
              key={post.id}
              id={post.id}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    {post.cityFocus} • {new Date(post.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                  <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
                    {post.slides[0]?.headline || post.pillar}
                  </h2>
                </div>
                <Link
                  href={post.ctaPath || '/tools'}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 shrink-0"
                >
                  Open Free Tool <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {[1, 2, 3].map((slideNum) => (
                  <div
                    key={slideNum}
                    className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/instagram/card/${encodeURIComponent(post.id)}?slide=${slideNum}`}
                      alt={`${post.slides[slideNum - 1]?.headline || post.pillar} — Slide ${slideNum}`}
                      loading="lazy"
                      className="w-full aspect-[4/5] object-cover"
                    />
                  </div>
                ))}
              </div>

              {post.reelVideoUrl && (
                <div className="bg-slate-950 border border-fuchsia-500/35 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
                  <video
                    src={post.reelVideoUrl}
                    controls
                    playsInline
                    className="w-36 aspect-[9/16] rounded-xl bg-black border border-slate-800 shrink-0"
                  />
                  <div className="space-y-1.5">
                    <p className="text-xs font-black text-fuchsia-300 uppercase">
                      15-Second Visual Short / Reel
                    </p>
                    <p className="text-sm font-bold text-white">{post.reelScript.title}</p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {post.reelScript.hinglishVoiceover}
                    </p>
                  </div>
                </div>
              )}

              <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                {post.caption}
              </p>
            </article>
          ))}
        </section>

        <ViralShareBar
          title="NearMe India Daily Money-Saving Visual Cards & Free Tools"
          url={canonical}
          summary="Swipe daily visual tips to stop overpaying on gold making charges, hospital bills, fake GST bills & garage quotes — 100% free."
          heading="Share These Free Indian Money-Saving Cards on WhatsApp"
        />
      </main>
    </div>
  );
}
