'use client';

import { useState } from 'react';
import { Share2, MessageCircle, Copy, Check, Camera } from 'lucide-react';

interface ViralShareBarProps {
  title: string;
  url: string;
  summary?: string;
  heading?: string;
}

export default function ViralShareBar({
  title,
  url,
  summary,
  heading = 'Found this useful? Share on WhatsApp & help friends save money',
}: ViralShareBarProps) {
  const [copied, setCopied] = useState(false);

  const shareText = summary
    ? `${title}\n${summary}\n${url}`
    : `${title} — ${url}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const twitterHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${title} — via NearMe India`
  )}&url=${encodeURIComponent(url)}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    url
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
          <Share2 className="w-4 h-4 text-emerald-400" />
        </div>
        <div>
          <p className="text-xs sm:text-sm font-extrabold text-white">{heading}</p>
          <p className="text-[11px] text-slate-400">
            1-tap share to family groups, housing societies, or business contacts
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp
        </a>
        <a
          href="https://www.instagram.com/nearme_india/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 text-white text-xs font-extrabold flex items-center gap-1.5 transition-colors"
        >
          <Camera className="w-3.5 h-3.5" />
          @nearme_india
        </a>
        <a
          href={twitterHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition-colors"
        >
          X / Twitter
        </a>
        <a
          href={linkedinHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition-colors"
        >
          LinkedIn
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : 'Copy Link'}
        </button>
      </div>
    </div>
  );
}
