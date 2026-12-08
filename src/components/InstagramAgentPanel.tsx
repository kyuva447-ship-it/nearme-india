'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Play,
  Pause,
  Send,
  Copy,
  Download,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Film,
  Users,
  Layers,
  Loader2,
  ChevronDown,
  MessageSquare,
  Share2,
  Rss,
} from 'lucide-react';
import type { InstagramAgentState, InstagramPostRecord } from '@/lib/instagramAgent';
import { useToast } from '@/components/Toast';

interface InstagramAgentPanelProps {
  password: string;
  connected: boolean;
  initialState?: InstagramAgentState | null;
  onRefreshOwner: () => Promise<void>;
}

export default function InstagramAgentPanel({
  password,
  connected,
  initialState,
  onRefreshOwner,
}: InstagramAgentPanelProps) {
  const { toast } = useToast();
  const [agentState, setAgentState] = useState<InstagramAgentState | null>(initialState || null);
  const [isConnected, setIsConnected] = useState<boolean>(connected);
  const [busy, setBusy] = useState<string | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(
    initialState?.posts?.[0]?.id || null
  );
  const [activeTab, setActiveTab] = useState<'carousel' | 'reel' | 'influencer'>('carousel');
  const [showSetupGuide, setShowSetupGuide] = useState<boolean>(!connected);

  const posts = agentState?.posts || [];
  const selectedPost: InstagramPostRecord | null =
    posts.find((p) => p.id === selectedPostId) || posts[0] || null;

  const callInstagramApi = async (payload: Record<string, unknown>, busyKey: string) => {
    setBusy(busyKey);
    try {
      const res = await fetch('/api/instagram/autopilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, ...payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.instagramAgent) {
        setAgentState(data.instagramAgent);
        if (data.instagramAgent.posts?.[0]?.id && payload.forceGenerate) {
          setSelectedPostId(data.instagramAgent.posts[0].id);
        }
      }
      if (typeof data.connected === 'boolean') {
        setIsConnected(data.connected);
      }
      if (res.ok && data.ok !== false) {
        toast(data.summary || 'Instagram AI Agent updated!', 'success');
        await onRefreshOwner();
      } else {
        toast(data.error || 'Could not complete Instagram action', 'error');
      }
    } catch {
      toast('Network error contacting Instagram AI Agent', 'error');
    } finally {
      setBusy(null);
    }
  };

  const copyText = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(`Copied ${label}!`, 'success');
    } catch {
      toast('Clipboard unavailable', 'error');
    }
  };

  const handleNativeMobileShare = async (post: InstagramPostRecord) => {
    const fullCaption = `${post.caption}\n\n${post.hashtags}`;
    try {
      await navigator.clipboard.writeText(fullCaption);
    } catch {
      // Ignore clipboard failure
    }

    setBusy(`share-${post.id}`);
    try {
      const imgUrl = `/api/instagram/card/${encodeURIComponent(post.id)}?slide=1`;
      const res = await fetch(imgUrl);
      const blob = await res.blob();
      const file = new File([blob], `nearme-india-${post.id}.png`, { type: 'image/png' });

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: post.slides[0]?.headline || 'NearMe India',
          text: fullCaption,
          files: [file],
        });
        toast('Shared image! Caption is also copied — just paste & post!', 'success');
        return;
      }

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: post.slides[0]?.headline || 'NearMe India',
          text: fullCaption,
          url: `https://www.nearme-india.org/feed#${encodeURIComponent(post.id)}`,
        });
        toast('Shared! Caption copied to clipboard.', 'success');
        return;
      }

      toast('Caption copied! Tap Download Slide 1–3 to post on Instagram.', 'info');
    } catch {
      toast('Caption copied! You can also download the slides below.', 'info');
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="bg-slate-900 border border-fuchsia-500/40 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-800 bg-gradient-to-r from-slate-950 via-fuchsia-950/35 to-slate-950 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-fuchsia-400" />
              Autonomous Instagram AI Agent (@nearme_india)
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border ${
                isConnected
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                  : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
              }`}
            >
              {isConnected
                ? 'LIVE AUTO-POSTING & COMMENT BOT ACTIVE'
                : 'AI STUDIO QUEUE READY • CONNECT META FOR 100% AUTO-POST'}
            </span>
          </div>
          <p className="text-xs text-slate-300">
            Zero prompts required — automatically invents topics, designs 3-slide 1080×1350 carousels, writes captions/hashtags, scripts 20s Reels, drafts Influencer DMs, publishes 2x/day at Indian peak hours, and replies to comments 24/7.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() =>
              callInstagramApi({ action: 'run', forceGenerate: true }, 'generate')
            }
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-500 hover:to-pink-500 text-white text-xs font-black flex items-center gap-1.5 disabled:opacity-50 transition-all"
          >
            {busy === 'generate' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {isConnected ? 'AI Create & Auto-Post Now' : 'AI Generate Next Post Now'}
          </button>

          <button
            type="button"
            disabled={busy !== null}
            onClick={() =>
              callInstagramApi(
                { action: 'toggle_enabled', enabled: !(agentState?.enabled ?? true) },
                'toggle'
              )
            }
            className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 hover:border-fuchsia-400 text-xs font-bold text-slate-200 flex items-center gap-1.5 disabled:opacity-50"
          >
            {(agentState?.enabled ?? true) ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-300" /> Pause IG Agent
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-300" /> Resume IG Agent
              </>
            )}
          </button>

          <a
            href="https://www.instagram.com/nearme_india/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-fuchsia-200 flex items-center gap-1.5"
          >
            @nearme_india <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-950/70 border-b border-slate-800 text-xs">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <p className="text-[11px] text-slate-400 font-semibold">Auto-Published Posts &amp; Reels</p>
          <p className="text-xl font-black text-emerald-300 mt-0.5">
            {agentState?.totalAutoPublished || 0} Posts · {agentState?.totalReelsPublished || 0} Reels
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <p className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
            <MessageSquare className="w-3 h-3 text-cyan-400" /> Auto-Replied Comments
          </p>
          <p className="text-xl font-black text-cyan-300 mt-0.5">
            {agentState?.totalCommentsReplied || 0}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <p className="text-[11px] text-slate-400 font-semibold">Ready AI Campaigns</p>
          <p className="text-xl font-black text-fuchsia-300 mt-0.5">{posts.length}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <p className="text-[11px] text-slate-400 font-semibold">Schedule (24/7 IST)</p>
          <p className="text-sm font-black text-white mt-1">
            {(agentState?.enabled ?? true) ? '2x Daily + Hourly Replies' : 'Paused'}
          </p>
        </div>
      </div>

      {/* Status Bar */}
      {agentState?.lastStatusSummary && (
        <div className="px-5 py-2.5 bg-slate-950 border-b border-slate-800 text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="text-fuchsia-300">Latest Agent Note:</strong>{' '}
            {agentState.lastStatusSummary}
          </span>
          {agentState.lastRunAt && (
            <span className="font-mono text-slate-500">
              {new Date(agentState.lastRunAt).toLocaleString('en-IN')}
            </span>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <div className="p-5 space-y-5">
        {posts.length === 0 ? (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm font-bold text-white">
              Your @nearme_india AI Content Creator is ready!
            </p>
            <p className="text-xs text-slate-400 max-w-xl mx-auto">
              Tap <strong>&quot;{isConnected ? 'AI Create & Auto-Post Now' : 'AI Generate Next Post Now'}&quot;</strong> above — without typing any prompt, the AI will create a complete 3-slide 1080×1350 carousel, caption, hashtags, 20-second Reel script, and 3 Influencer collab DMs.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Campaign List */}
            <div className="lg:col-span-4 space-y-2 max-h-[460px] overflow-y-auto pr-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                AI Generated Campaigns ({posts.length})
              </p>
              {posts.map((post) => {
                const isSelected = selectedPost?.id === post.id;
                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => setSelectedPostId(post.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all space-y-1 ${
                      isSelected
                        ? 'bg-fuchsia-950/35 border-fuchsia-400/70'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          post.status === 'published'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : post.status === 'error'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-200'
                        }`}
                      >
                        {post.status === 'published'
                          ? 'Published Live'
                          : post.status === 'error'
                            ? 'Retry Needed'
                            : 'Ready in Queue'}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {post.cityFocus}
                      </span>
                    </div>
                    <p className="text-xs font-extrabold text-white line-clamp-2">
                      {post.slides[0].headline}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {new Date(post.createdAt).toLocaleString('en-IN')}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Selected Campaign Studio */}
            {selectedPost && (
              <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'carousel', label: '3-Slide Post & Caption', icon: Layers },
                        { id: 'reel', label: '20s Reel Script', icon: Film },
                        { id: 'influencer', label: 'Influencer DMs', icon: Users },
                      ] as const
                    ).map((t) => {
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveTab(t.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                            activeTab === t.id
                              ? 'bg-fuchsia-600 text-white'
                              : 'bg-slate-900 text-slate-300 border border-slate-800'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" /> {t.label}
                        </button>
                      );
                    })}
                  </div>

                  {selectedPost.status !== 'published' && isConnected && (
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() =>
                        callInstagramApi(
                          { action: 'publish_post', postId: selectedPost.id },
                          `pub-${selectedPost.id}`
                        )
                      }
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {busy === `pub-${selectedPost.id}` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      Publish Live to @nearme_india
                    </button>
                  )}

                  {selectedPost.igPermalink && (
                    <a
                      href={selectedPost.igPermalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> View Live Post
                    </a>
                  )}
                </div>

                {selectedPost.errorMessage && (
                  <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{selectedPost.errorMessage}</span>
                  </div>
                )}

                {activeTab === 'carousel' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[1, 2, 3].map((slideNum) => {
                        const imgSrc = `/api/instagram/card/${encodeURIComponent(selectedPost.id)}?slide=${slideNum}`;
                        return (
                          <div
                            key={slideNum}
                            className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgSrc}
                              alt={`Slide ${slideNum}: ${selectedPost.slides[slideNum - 1]?.headline || ''}`}
                              className="w-full aspect-[4/5] object-cover bg-slate-950"
                            />
                            <a
                              href={imgSrc}
                              download={`nearme-india-${selectedPost.id}-slide-${slideNum}.png`}
                              className="py-2 px-3 bg-slate-900 hover:bg-slate-800 border-t border-slate-800 text-[11px] font-bold text-emerald-300 flex items-center justify-center gap-1.5"
                            >
                              <Download className="w-3.5 h-3.5" /> Download Slide {slideNum}
                            </a>
                          </div>
                        );
                      })}
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-fuchsia-300">
                          Ready Instagram Caption + Hashtags
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busy !== null}
                            onClick={() => handleNativeMobileShare(selectedPost)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black flex items-center gap-1 disabled:opacity-50"
                          >
                            {busy === `share-${selectedPost.id}` ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Share2 className="w-3 h-3" />
                            )}
                            1-Tap Share to Instagram / WhatsApp
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              copyText(
                                'Caption & Hashtags',
                                `${selectedPost.caption}\n\n${selectedPost.hashtags}`
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-[11px] font-black flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" /> Copy Full Caption
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed">
                        {selectedPost.caption}
                      </p>
                      <p className="text-[11px] text-cyan-300 leading-relaxed pt-1 border-t border-slate-800">
                        {selectedPost.hashtags}
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'reel' && (
                  <div className="space-y-3 text-xs">
                    {selectedPost.reelVideoUrl ? (
                      <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4">
                        <video
                          src={selectedPost.reelVideoUrl}
                          controls
                          playsInline
                          className="w-40 aspect-[9/16] rounded-xl border border-slate-700 bg-black shrink-0"
                        />
                        <div className="space-y-2 flex-1">
                          <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase">
                            {selectedPost.reelStatus === 'published'
                              ? 'Published Live as Instagram Reel'
                              : '15s Vertical 1080×1920 MP4 Ready'}
                          </span>
                          <p className="text-sm font-black text-white">
                            Auto-Rendered Vertical Video Reel (MP4)
                          </p>
                          <p className="text-slate-300 leading-relaxed">
                            Rendered automatically for ₹0 by your 24/7 GitHub Actions server from the 3 AI slides with smooth motion &amp; clean audio track.
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            <a
                              href={selectedPost.reelVideoUrl}
                              download={`nearme-india-reel-${selectedPost.id}.mp4`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black flex items-center gap-1.5"
                            >
                              <Download className="w-3.5 h-3.5" /> Download MP4 Reel
                            </a>
                            {selectedPost.reelPermalink && (
                              <a
                                href={selectedPost.reelPermalink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3.5 py-2 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-black flex items-center gap-1.5"
                              >
                                <ExternalLink className="w-3.5 h-3.5" /> Watch Live on @nearme_india
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-slate-300">
                        <strong className="text-fuchsia-300">Auto Video Reel Pipeline:</strong> Your 24/7 GitHub Actions server automatically renders a 15-second vertical <strong className="text-white">1080×1920 MP4 Reel</strong> from these 3 slides daily at Indian evening prime time and auto-publishes it to <strong className="text-white">@nearme_india</strong> once Meta keys are set.
                      </div>
                    )}

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                      <p className="text-sm font-black text-white">
                        {selectedPost.reelScript.title}
                      </p>
                      <p className="text-amber-300 font-bold">
                        Hook (0–3s): {selectedPost.reelScript.hook0to3s}
                      </p>
                      <div className="space-y-1.5 pt-1">
                        {selectedPost.reelScript.scenes.map((scene, idx) => (
                          <p
                            key={idx}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200"
                          >
                            {scene}
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-emerald-300">
                          Ready Hinglish Voiceover (Read Aloud in 20 Seconds)
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            copyText('Reel Voiceover', selectedPost.reelScript.hinglishVoiceover)
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" /> Copy
                        </button>
                      </div>
                      <p className="text-slate-200 leading-relaxed">
                        {selectedPost.reelScript.hinglishVoiceover}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Audio Vibe: {selectedPost.reelScript.audioVibe}
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'influencer' && (
                  <div className="space-y-2.5">
                    {selectedPost.influencerPitches.map((pitch, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-black text-cyan-300">{pitch.niche}</p>
                          <button
                            type="button"
                            onClick={() => copyText(pitch.niche, pitch.dmText)}
                            className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-black flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" /> Copy DM
                          </button>
                        </div>
                        <p className="text-slate-200 leading-relaxed">{pitch.dmText}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Super Easy No-Coding Auto-Post Options */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowSetupGuide((prev) => !prev)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-200 hover:bg-slate-900/70"
          >
            <span className="flex items-center gap-2">
              <Rss className="w-4 h-4 text-emerald-400" />
              {isConnected
                ? '✓ Direct Auto-Posting Connected to @nearme_india + Public RSS Feed Active'
                : 'Easy Way to Auto-Post to @nearme_india (NO Coding / NO Facebook Developers!)'}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-fuchsia-400 transition-transform ${
                showSetupGuide ? 'rotate-180' : ''
              }`}
            />
          </button>
          {showSetupGuide && (
            <div className="px-4 pb-4 pt-2 border-t border-slate-800 text-xs text-slate-300 space-y-3 leading-relaxed">
              <div className="bg-emerald-950/35 border border-emerald-500/35 rounded-xl p-3 space-y-2">
                <p className="font-black text-emerald-300">
                  Easiest 100% Automatic Method (Zero Coding — Takes 2 Minutes on Phone):
                </p>
                <p>
                  Your AI already publishes every daily graphic, caption &amp; video into this live Auto-Post RSS link:
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 text-[11px] font-mono break-all">
                    https://www.nearme-india.org/instagram-feed.xml
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        'Instagram Auto-Post RSS URL',
                        'https://www.nearme-india.org/instagram-feed.xml'
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copy RSS Link
                  </button>
                  <a
                    href="/feed"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1"
                  >
                    View Live Public Feed <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-200 pt-1">
                  <li>
                    Open any free auto-poster like <strong className="text-white">Make.com</strong>, <strong className="text-white">IFTTT</strong>, or <strong className="text-white">dlvr.it</strong> on your phone.
                  </li>
                  <li>
                    Connect <strong className="text-white">@nearme_india</strong> with normal <strong className="text-emerald-300">&quot;Log in with Instagram&quot;</strong> (no coding, no developer tokens).
                  </li>
                  <li>
                    Paste the RSS link above (<strong className="text-cyan-300">nearme-india.org/instagram-feed.xml</strong>) as the source — it will auto-post to Instagram, Facebook &amp; X every day automatically!
                  </li>
                </ol>
              </div>
              <p className="text-[11px] text-slate-400">
                Bonus: Every AI post also publishes automatically to <strong className="text-slate-200">nearme-india.org/feed</strong> for Google Images &amp; Google Discover — zero setup needed.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
