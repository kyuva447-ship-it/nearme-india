'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Share2,
  Copy,
  Check,
  Download,
  Rss,
  Wand2,
  Loader2,
  ArrowRight,
  ExternalLink,
  CalendarClock,
  Layers,
  Video,
  Send,
} from 'lucide-react';
import type { InstagramPostRecord } from '@/lib/instagramAgent';
import { LANGUAGES } from '@/lib/i18n';
import type { SupportedLang } from '@/lib/autonomousStore';
import { useToast } from '@/components/Toast';

interface GeneratedSocialPack {
  campaignTitle: string;
  instagramCaption: string;
  instagramHashtags: string;
  carouselSlides: string[];
  facebookPost: string;
  whatsappBroadcast: string;
  reelScript15s: string;
}

interface ZeroKeySocialDashboardProps {
  posts: InstagramPostRecord[];
  lastRunAt: string | null;
}

const QUICK_TOPICS = [
  {
    label: '1-Month Free Launch Offer',
    topic:
      'NearMe India 1-Month 100% Free Launch Offer: Free Verified Pro shop listing + 25 free customer leads + 6 live AI agents at ₹0 till 9 Jan 2027',
  },
  {
    label: '6 New Free AI Agents',
    topic:
      'Launch of 6 free live AI agents on nearme-india.org/agents for hospital/garage bill audits, live market prices, consumer refund notices, and shop growth',
  },
  {
    label: 'Hospital & Gold Bill Alert',
    topic:
      'How Indian families can catch ₹10,000–₹50,000 hidden overcharges in private hospital bills and 22K gold making charges in 30 seconds free',
  },
  {
    label: 'Free Shop Tools (No GST)',
    topic:
      'Small shop owners, mechanics, tailors, and clinics in India: Free WhatsApp Bill Maker + Free Counter QR Standee + Free shop listing without GST',
  },
];

const SITE_URL = 'https://www.nearme-india.org';
const RSS_FEED_URL = `${SITE_URL}/instagram-feed.xml`;

export default function ZeroKeySocialDashboard({
  posts,
  lastRunAt,
}: ZeroKeySocialDashboardProps) {
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<'queue' | 'generator' | 'autopost'>('queue');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharingPostId, setSharingPostId] = useState<string | null>(null);

  // Generator state
  const [topic, setTopic] = useState('');
  const [city, setCity] = useState('All India');
  const [lang, setLang] = useState<SupportedLang>('EN');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [generatedPack, setGeneratedPack] = useState<GeneratedSocialPack | null>(null);

  const copyText = async (id: string, text: string, label = 'Copied to clipboard') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast(label, 'success');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast('Could not copy automatically — please copy manually.', 'error');
    }
  };

  // Native Android/Mobile Web Share with real 1080x1350 PNG slide attached (Zero API keys!)
  const handleNativeAppShare = async (post: InstagramPostRecord, slideNum: 1 | 2 | 3 = 1) => {
    setSharingPostId(`${post.id}-${slideNum}`);
    const fullCaption = `${post.caption}\n\n${post.hashtags}`;

    // Pre-copy caption so user can immediately paste into Instagram/Facebook caption box
    try {
      await navigator.clipboard.writeText(fullCaption);
    } catch {
      // Clipboard optional if browser restricts
    }

    try {
      const cardUrl = `/api/instagram/card/${encodeURIComponent(post.id)}?slide=${slideNum}`;
      const res = await fetch(cardUrl);
      if (!res.ok) throw new Error('Slide image could not be loaded.');
      const blob = await res.blob();
      const file = new File([blob], `nearme-india-slide-${slideNum}.png`, {
        type: 'image/png',
      });

      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };

      if (nav.share && (!nav.canShare || nav.canShare({ files: [file] }))) {
        await nav.share({
          title: post.slides[0]?.headline || 'NearMe India',
          text: fullCaption,
          files: [file],
        });
        toast('Caption copied & image opened in your phone share sheet!', 'success');
        return;
      }

      // Desktop fallback: download PNG + copy caption
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = dlUrl;
      a.download = `nearme-india-${post.id}-slide-${slideNum}.png`;
      a.click();
      URL.revokeObjectURL(dlUrl);
      toast('Slide PNG downloaded & Instagram/Facebook caption copied!', 'success');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      toast('Caption copied! Use Download Slide if your browser blocks direct file share.', 'info');
    } finally {
      setSharingPostId(null);
    }
  };

  const handleGeneratePack = async (overrideTopic?: string) => {
    const cleanTopic = (overrideTopic ?? topic).trim();
    if (!cleanTopic || generating) return;
    if (overrideTopic) setTopic(overrideTopic);

    setGenerating(true);
    setGenError('');
    try {
      const res = await fetch('/api/social/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: cleanTopic, city, language: lang }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.pack) {
        setGenError(data.error || 'Could not generate social campaign pack.');
        return;
      }
      setGeneratedPack(data.pack as GeneratedSocialPack);
      toast('Instagram, Facebook, WhatsApp & Reel pack ready!', 'success');
    } catch {
      setGenError('Network error while generating social campaign. Please retry.');
    } finally {
      setGenerating(false);
    }
  };

  const totalSlides = posts.length * 3;
  const lastUpdatedLabel = lastRunAt
    ? new Date(lastRunAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Auto-synced';

  return (
    <div className="space-y-8">
      {/* Top KPI Strip (Real Tabular Metrics — Single Elevation) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Ready Social Campaigns</p>
          <p className="text-2xl font-bold text-white font-mono tabular-nums">{posts.length}</p>
          <p className="text-[11px] text-emerald-400">Self-refreshes every 12h</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">1080×1350 Visual Slides</p>
          <p className="text-2xl font-bold text-white font-mono tabular-nums">{totalSlides}</p>
          <p className="text-[11px] text-slate-400">Instagram &amp; Facebook ready</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Vercel Keys Required</p>
          <p className="text-2xl font-bold text-emerald-400 font-mono tabular-nums">0</p>
          <p className="text-[11px] text-slate-400">Native Share + Auto RSS</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">Last Auto-Update</p>
          <p className="text-base sm:text-lg font-bold text-white font-mono tabular-nums truncate">
            {lastUpdatedLabel}
          </p>
          <p className="text-[11px] text-cyan-400">Zero-secret self-running</p>
        </div>
      </section>

      {/* Segmented Dashboard Mode Switcher */}
      <div
        role="tablist"
        aria-label="Social Media Autopilot Sections"
        className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-900 border border-slate-800 rounded-xl"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'queue'}
          onClick={() => setActiveTab('queue')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeTab === 'queue'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          Daily Queue ({posts.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'generator'}
          onClick={() => setActiveTab('generator')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeTab === 'generator'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Wand2 className="w-4 h-4" />
          AI Post &amp; Reel Creator
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'autopost'}
          onClick={() => setActiveTab('autopost')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeTab === 'autopost'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <CalendarClock className="w-4 h-4" />
          Hands-Free Auto-Post (Zero Keys)
        </button>
      </div>

      {/* TAB 1: DAILY SELF-RUNNING QUEUE */}
      {activeTab === 'queue' && (
        <section className="space-y-6">
          {posts.slice(0, 12).map((post) => {
            const fullInstagramCopy = `${post.caption}\n\n${post.hashtags}`;
            const postPermalink = `${SITE_URL}/feed#${encodeURIComponent(post.id)}`;
            const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
              postPermalink
            )}`;
            const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
              `${post.slides[0]?.headline || post.pillar}\n\n${post.caption.slice(0, 500)}\n\nTry free: ${SITE_URL}${post.ctaPath || '/agents'}`
            )}`;

            return (
              <article
                key={post.id}
                id={post.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">
                      <span className="text-emerald-400 font-semibold">{post.cityFocus}</span>
                      {' · '}
                      <span>
                        {new Date(post.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      {' · '}
                      <span>3 Slides + Reel Script</span>
                    </p>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      {post.slides[0]?.headline || post.pillar}
                    </h2>
                  </div>

                  <Link
                    href={post.ctaPath || '/agents'}
                    className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    Open Linked Tool <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* 3 Visual Slides */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {([1, 2, 3] as const).map((slideNum) => {
                    const imgSrc = `/api/instagram/card/${encodeURIComponent(post.id)}?slide=${slideNum}`;
                    return (
                      <div
                        key={slideNum}
                        className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex flex-col"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgSrc}
                          alt={`${post.slides[slideNum - 1]?.headline || post.pillar} — Slide ${slideNum}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full aspect-[4/5] object-cover"
                        />
                        <div className="px-3 py-2 border-t border-slate-800 flex items-center justify-between text-xs">
                          <span className="text-slate-400 font-mono tabular-nums">
                            Slide {slideNum}/3
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleNativeAppShare(post, slideNum)}
                              disabled={sharingPostId === `${post.id}-${slideNum}`}
                              className="text-emerald-400 hover:text-emerald-300 font-semibold"
                            >
                              {sharingPostId === `${post.id}-${slideNum}` ? 'Opening...' : 'Share'}
                            </button>
                            <a
                              href={imgSrc}
                              download={`nearme-slide-${slideNum}.png`}
                              className="text-slate-400 hover:text-white inline-flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" />
                              PNG
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Zero-Key 1-Tap Multi-Platform Publishing Bar */}
                <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleNativeAppShare(post, 1)}
                    disabled={sharingPostId === `${post.id}-1`}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {sharingPostId === `${post.id}-1`
                      ? 'Preparing Slide...'
                      : 'Post to Instagram / FB App (1-Tap)'}
                  </button>

                  <a
                    href={facebookShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-sky-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Share on Facebook
                  </a>

                  <a
                    href={whatsappShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    WhatsApp Status / Group
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `cap-${post.id}`,
                        fullInstagramCopy,
                        'Instagram & Facebook caption + hashtags copied!'
                      )
                    }
                    className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    {copiedId === `cap-${post.id}` ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Caption + Hashtags
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `reel-${post.id}`,
                        `REEL: ${post.reelScript.title}\nHOOK: ${post.reelScript.hook0to3s}\n\nVOICEOVER:\n${post.reelScript.hinglishVoiceover}`,
                        '15s Reel script copied!'
                      )
                    }
                    className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Video className="w-3.5 h-3.5 text-amber-400" />
                    Copy Reel Script
                  </button>
                </div>

                {post.reelVideoUrl && (
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4">
                    <video
                      src={post.reelVideoUrl}
                      controls
                      playsInline
                      className="w-36 aspect-[9/16] rounded-lg bg-black border border-slate-800 shrink-0"
                    />
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-amber-400">
                        15-Second Vertical MP4 Reel Ready
                      </p>
                      <p className="text-sm font-bold text-white">{post.reelScript.title}</p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {post.reelScript.hinglishVoiceover}
                      </p>
                      <a
                        href={post.reelVideoUrl}
                        download={`nearme-reel-${post.id}.mp4`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 pt-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download MP4 for Instagram / Facebook Reels
                      </a>
                    </div>
                  </div>
                )}

                <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                  {post.caption}
                </p>
              </article>
            );
          })}
        </section>
      )}

      {/* TAB 2: ON-DEMAND AI MULTI-PLATFORM POST GENERATOR */}
      {activeTab === 'generator' && (
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Instant Multi-Platform Social Campaign Creator
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Enter any offer, alert, or city focus — generates ready-to-post copy for Instagram, Facebook, WhatsApp Status, and a 15-second Reel script in 6 Indian languages.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_TOPICS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={generating}
                onClick={() => handleGeneratePack(preset.topic)}
                className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/60 text-xs font-semibold text-slate-200 transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGeneratePack();
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Target City / Region
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="All India, Bengaluru, Hyderabad, Madanapalle..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Language
                </label>
                <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg p-1">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => setLang(l.code)}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                        lang === l.code
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {l.code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Campaign Topic or Offer
              </label>
              <textarea
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Example: Announce our 1-Month Free Launch Offer & 6 Free AI Agents for local shop owners and families in Bengaluru"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            {genError && (
              <p className="text-xs text-rose-400 font-semibold">{genError}</p>
            )}

            <button
              type="submit"
              disabled={!topic.trim() || generating}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Instagram, Facebook &amp; WhatsApp Pack...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  Generate Complete Social Pack
                </>
              )}
            </button>
          </form>

          {generatedPack && (
            <div className="pt-5 border-t border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-emerald-400">
                {generatedPack.campaignTitle}
              </h3>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Instagram */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-white">Instagram Carousel &amp; Caption</p>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          'gen-ig',
                          `${generatedPack.instagramCaption}\n\n${generatedPack.instagramHashtags}`,
                          'Instagram caption & hashtags copied!'
                        )
                      }
                      className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                    >
                      {copiedId === 'gen-ig' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy
                    </button>
                  </div>
                  <div className="space-y-1 text-xs text-slate-300 border-b border-slate-800 pb-2.5">
                    {generatedPack.carouselSlides.map((slide, idx) => (
                      <p key={idx}>
                        <span className="text-emerald-400 font-mono">Slide {idx + 1}:</span> {slide}
                      </p>
                    ))}
                  </div>
                  <p className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {generatedPack.instagramCaption}
                  </p>
                  <p className="text-[11px] text-cyan-400 leading-relaxed">
                    {generatedPack.instagramHashtags}
                  </p>
                </div>

                {/* Facebook */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-white">Facebook Page &amp; Group Post</p>
                    <div className="flex items-center gap-3">
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                          `${SITE_URL}/agents`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open FB
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          copyText('gen-fb', generatedPack.facebookPost, 'Facebook post copied!')
                        }
                        className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                      >
                        {copiedId === 'gen-fb' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {generatedPack.facebookPost}
                  </p>
                </div>

                {/* WhatsApp */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-white">WhatsApp Status &amp; Group Blast</p>
                    <div className="flex items-center gap-3">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          generatedPack.whatsappBroadcast
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Send Now
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            'gen-wa',
                            generatedPack.whatsappBroadcast,
                            'WhatsApp message copied!'
                          )
                        }
                        className="text-xs font-semibold text-slate-300 hover:text-white inline-flex items-center gap-1"
                      >
                        {copiedId === 'gen-wa' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {generatedPack.whatsappBroadcast}
                  </p>
                </div>

                {/* 15s Reel Script */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-white">15-Second Instagram &amp; FB Reel Script</p>
                    <button
                      type="button"
                      onClick={() =>
                        copyText('gen-reel', generatedPack.reelScript15s, 'Reel script copied!')
                      }
                      className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                    >
                      {copiedId === 'gen-reel' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy
                    </button>
                  </div>
                  <p className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {generatedPack.reelScript15s}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: HANDS-FREE ZERO-KEY RSS BRIDGE FOR INSTAGRAM & FACEBOOK */}
      {activeTab === 'autopost' && (
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-xl font-bold text-white">
              100% Hands-Free Instagram &amp; Facebook Auto-Posting (Zero Vercel Keys)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Your website automatically generates a brand-new 3-slide visual campaign + caption + hashtags every 12 hours and publishes it to your live Media RSS Feed below — with zero Vercel API keys or Meta Developer setup required.
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-400">Live Self-Updating Media RSS URL</p>
              <p className="text-sm font-mono text-emerald-400 truncate mt-0.5">{RSS_FEED_URL}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  copyText('rss-url', RSS_FEED_URL, 'Auto-Post RSS URL copied!')
                }
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                {copiedId === 'rss-url' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Feed URL
              </button>
              <a
                href="/instagram-feed.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
              >
                <Rss className="w-3.5 h-3.5 text-amber-400" />
                Inspect Feed
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
              <p className="font-bold text-white">1. Open Any Free No-Code Bridge</p>
              <p className="text-slate-300 leading-relaxed">
                Open <span className="text-emerald-400 font-semibold">Make.com</span>,{' '}
                <span className="text-emerald-400 font-semibold">dlvr.it</span>, or{' '}
                <span className="text-emerald-400 font-semibold">IFTTT</span> on your phone (all have free plans).
              </p>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
              <p className="font-bold text-white">2. Tap “Continue with Facebook / Instagram”</p>
              <p className="text-slate-300 leading-relaxed">
                Sign into your Facebook Page &amp; <span className="font-mono text-white">@nearme_india</span> directly inside that app — zero Vercel keys or developer tokens needed.
              </p>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
              <p className="font-bold text-white">3. Paste Your Self-Updating RSS URL</p>
              <p className="text-slate-300 leading-relaxed">
                Every time NearMe India creates a new campaign (every 12 hours automatically), your Facebook Page &amp; Instagram account post the PNG image + caption automatically.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
