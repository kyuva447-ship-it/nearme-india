import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Loader2 } from 'lucide-react';
import AIAgentsStudioClient from '@/components/AIAgentsStudioClient';

const canonical = 'https://www.nearme-india.org/agents';

export const metadata: Metadata = {
  title: 'AI Agents Studio — 6 Free Live AI Agents for Indian Bills, Prices & Shops',
  description:
    'Run 6 live streaming AI agents free with no login: Bill Overcharge Negotiator, Live Market Price Scout, Consumer Rights & Refund Drafter, Shop Growth Copilot, Jan Aushadhi Medicine Saver, and Scam & Contract Shield.',
  alternates: { canonical },
  openGraph: {
    title: 'AI Agents Studio — 6 Free Live AI Agents | NearMe India',
    description:
      'Upload any Indian bill photo or ask a question in 6 languages for instant streaming bill audits, live web price checks, refund notices, and local shop WhatsApp marketing.',
    url: canonical,
    type: 'website',
  },
};

export default function AIAgentsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
        </div>
      }
    >
      <AIAgentsStudioClient />
    </Suspense>
  );
}
