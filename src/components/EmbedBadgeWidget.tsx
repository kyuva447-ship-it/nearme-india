'use client';

import { useState } from 'react';
import { Code2, Copy, Check, ShieldCheck } from 'lucide-react';

interface EmbedBadgeWidgetProps {
  businessName: string;
  shopUrl: string;
  trustScore: number;
}

export default function EmbedBadgeWidget({
  businessName,
  shopUrl,
  trustScore,
}: EmbedBadgeWidgetProps) {
  const [copied, setCopied] = useState(false);

  const safeName = businessName.replace(/"/g, '&quot;');
  const htmlSnippet = `<a href="${shopUrl}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:10px;background:#022c22;color:#ecfdf5;border:1px solid #10b981;font-family:system-ui,sans-serif;font-size:13px;font-weight:700;text-decoration:none;">&#10004; ${safeName} · ${trustScore}% Verified on NearMe India</a>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(htmlSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
            <Code2 className="w-4 h-4" /> Free Website Trust Badge (Auto-SEO Backlink)
          </p>
          <p className="text-xs text-slate-300">
            Own <strong className="text-white">{businessName}</strong>? Paste this badge on your website, Google Site, or blog to show your <strong className="text-emerald-300">{trustScore}% NearMe Trust Score</strong> and boost Google trust.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center gap-1.5 shrink-0 transition-colors"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Badge HTML Copied!' : 'Copy Free Badge HTML'}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-1">
        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-950 border border-emerald-500 text-emerald-100 text-xs font-bold shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          {businessName} · {trustScore}% Verified on NearMe India
        </span>
        <code className="text-[11px] font-mono text-slate-400 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 block w-full overflow-x-auto whitespace-nowrap">
          {htmlSnippet}
        </code>
      </div>
    </section>
  );
}
