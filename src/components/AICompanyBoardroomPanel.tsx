'use client';

import { useState, useEffect } from 'react';
import {
  Building2,
  Briefcase,
  Newspaper,
  Globe,
  MapPin,
  TrendingUp,
  Clapperboard,
  BookOpen,
  ShieldCheck,
  Zap,
  Loader2,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useToast } from '@/components/Toast';
import type { AICompanyBoardroomState, DepartmentReport } from '@/lib/aiCompanyEngine';

interface AICompanyBoardroomPanelProps {
  password: string;
  initialState: AICompanyBoardroomState | null;
  onRefreshOwner: () => Promise<void>;
}

const DEFAULT_DEPARTMENTS: DepartmentReport[] = [
  {
    id: 'ceo',
    department: 'CEO & Strategy Agent',
    roleTitle: 'Virtual Company Director',
    status: 'active',
    lastRunAt: '',
    latestOutput: 'Coordinates all 8 AI departments 24/7 and audits traffic, indexed assets, and conversion progress.',
    metricLabel: 'Status',
    metricValue: '24/7 Ready',
  },
  {
    id: 'newsroom',
    department: 'Consumer Newsroom Agent',
    roleTitle: 'Chief Editor (/news)',
    status: 'active',
    lastRunAt: '',
    latestOutput: 'Publishes 2x daily Indian Fair-Price Consumer Alerts on gold, hospital, GST, garage & power bills.',
    metricLabel: 'Schedule',
    metricValue: '2x Daily IST',
  },
  {
    id: 'distribution',
    department: 'Search & WebSub Agent',
    roleTitle: 'Head of Organic Distribution',
    status: 'active',
    lastRunAt: '',
    latestOutput: 'Broadcasts fresh URLs & RSS feeds hourly to IndexNow, Bing, Yandex, and Google WebSub Hub.',
    metricLabel: 'Search Hubs',
    metricValue: '4 Engines',
  },
  {
    id: 'supply',
    department: 'Local Supply Harvester',
    roleTitle: 'Head of Shop Acquisition',
    status: 'active',
    lastRunAt: '',
    latestOutput: 'Discovers local businesses across 28 Indian cities × 12 categories and builds free no-GST shop pages.',
    metricLabel: 'Coverage',
    metricValue: '28 Cities',
  },
  {
    id: 'sales',
    department: 'Sales & Conversion Agent',
    roleTitle: 'Head of Merchant Revenue',
    status: 'active',
    lastRunAt: '',
    latestOutput: 'Auto-matches buyer requests, powers ₹49/₹199/₹299 unlocks, and sends polite email invites when enabled.',
    metricLabel: 'Outreach',
    metricValue: 'Auto-Ready',
  },
  {
    id: 'social',
    department: 'Social & Video Studio Agent',
    roleTitle: 'Content & Reels Director (/feed)',
    status: 'active',
    lastRunAt: '',
    latestOutput: 'Creates 2x daily 1080×1350 visual carousels + daily 15s vertical MP4 Reels on /feed & /instagram-feed.xml.',
    metricLabel: 'Studio',
    metricValue: 'Cards + MP4',
  },
  {
    id: 'seo',
    department: 'SEO Editorial Agent',
    roleTitle: 'Programmatic Guides (/guides)',
    status: 'active',
    lastRunAt: '',
    latestOutput: 'Auto-publishes 2x daily Indian bill-saving & local business guides plus serves 6 free utility tools.',
    metricLabel: 'Tools & Guides',
    metricValue: 'Live 24/7',
  },
  {
    id: 'security',
    department: 'CTO & Trust Governance',
    roleTitle: 'Security, RLS & Uptime Watchdog',
    status: 'active',
    lastRunAt: '',
    latestOutput: 'Runs hourly 20-route uptime checks, Mod-36 GSTIN checks, RLS policies, and 401 private route locks.',
    metricLabel: 'Protection',
    metricValue: '100% Locked',
  },
];

function getDepartmentMeta(id: string) {
  switch (id) {
    case 'ceo':
      return {
        icon: Briefcase,
        accent: 'border-indigo-500/40 bg-indigo-950/30',
        iconColor: 'text-indigo-300',
      };
    case 'newsroom':
      return {
        icon: Newspaper,
        accent: 'border-amber-500/40 bg-amber-950/25',
        iconColor: 'text-amber-300',
      };
    case 'distribution':
      return {
        icon: Globe,
        accent: 'border-cyan-500/40 bg-cyan-950/25',
        iconColor: 'text-cyan-300',
      };
    case 'supply':
      return {
        icon: MapPin,
        accent: 'border-emerald-500/40 bg-emerald-950/25',
        iconColor: 'text-emerald-300',
      };
    case 'sales':
      return {
        icon: TrendingUp,
        accent: 'border-lime-500/40 bg-lime-950/20',
        iconColor: 'text-lime-300',
      };
    case 'social':
      return {
        icon: Clapperboard,
        accent: 'border-fuchsia-500/40 bg-fuchsia-950/25',
        iconColor: 'text-fuchsia-300',
      };
    case 'seo':
      return {
        icon: BookOpen,
        accent: 'border-sky-500/40 bg-sky-950/25',
        iconColor: 'text-sky-300',
      };
    case 'security':
    default:
      return {
        icon: ShieldCheck,
        accent: 'border-teal-500/40 bg-teal-950/25',
        iconColor: 'text-teal-300',
      };
  }
}

export default function AICompanyBoardroomPanel({
  password,
  initialState,
  onRefreshOwner,
}: AICompanyBoardroomPanelProps) {
  const [boardroom, setBoardroom] = useState<AICompanyBoardroomState | null>(initialState);
  const [running, setRunning] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (initialState) {
      setBoardroom(initialState);
    }
  }, [initialState]);

  const handleRunAllDepartments = async () => {
    setRunning(true);
    try {
      const res = await fetch('/api/company/boardroom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, forceBulletin: true }),
      });
      const data = await res.json();
      const updatedBoardroom = data?.boardroom || data?.state;
      if (res.ok && updatedBoardroom) {
        setBoardroom(updatedBoardroom);
        toast(
          'All 8 AI Company departments completed a full cycle — new /news alert published & search hubs pinged!',
          'success'
        );
        await onRefreshOwner();
      } else {
        toast(data?.error || 'Could not run AI Company Boardroom cycle', 'error');
      }
    } catch {
      toast('Connection error while running AI Company departments', 'error');
    } finally {
      setRunning(false);
    }
  };

  const departments =
    boardroom?.departments && boardroom.departments.length > 0
      ? boardroom.departments
      : DEFAULT_DEPARTMENTS;

  const activeCount = departments.filter((d) => d.status === 'active').length;

  return (
    <section className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl shadow-emerald-950/20">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-black text-white">
              24/7 Autonomous AI Company — Executive Boardroom (8 Departments)
            </h2>
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono font-bold">
              {activeCount}/{departments.length} DEPARTMENTS ACTIVE
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Runs 100% automatically inside <span className="text-emerald-300 font-semibold">nearme-india.org</span> every hour with zero external tools: publishes daily consumer alerts, visual cards &amp; MP4 reels, local shop profiles, SEO guides, multi-engine search pings, and security watchdogs.
          </p>
        </div>

        <button
          type="button"
          disabled={running}
          onClick={handleRunAllDepartments}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-black flex items-center justify-center gap-2 shrink-0 transition-all"
        >
          {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
          {running ? 'Running All 8 Departments...' : 'Run All 8 AI Departments Now'}
        </button>
      </div>

      {/* Executive Summary & Counters */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
          <span className="text-cyan-300 font-bold uppercase tracking-wider">
            CEO Executive Brief
          </span>
          <span>
            {boardroom?.lastBoardroomRunAt
              ? `Last Auto-Cycle: ${new Date(boardroom.lastBoardroomRunAt).toLocaleString('en-IN')}`
              : 'Hourly 24/7 Cron Ready'}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          {boardroom?.executiveBrief ||
            'All 8 autonomous AI company departments are online and synchronized to grow NearMe India 24/7 without manual work.'}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800/80 text-xs tabular-nums">
          <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2">
            <p className="text-[11px] text-slate-400">Company Cycles</p>
            <p className="text-base font-black text-white">
              {boardroom?.totalCompanyCycles || 0}
            </p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2">
            <p className="text-[11px] text-slate-400">Newsroom Alerts</p>
            <p className="text-base font-black text-amber-300">
              {boardroom?.totalBulletinsPublished || 0}
            </p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2">
            <p className="text-[11px] text-slate-400">Search &amp; WebSub Pings</p>
            <p className="text-base font-black text-cyan-300">
              {boardroom?.totalWebSubPings || 0}
            </p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2">
            <p className="text-[11px] text-slate-400">Auto Emails Sent</p>
            <p className="text-base font-black text-emerald-300">
              {boardroom?.totalEmailsSent || 0}
            </p>
          </div>
        </div>
      </div>

      {/* 8-Department Live Org Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {departments.map((dept) => {
          const meta = getDepartmentMeta(dept.id);
          const Icon = meta.icon;
          const isActive = dept.status === 'active';
          return (
            <div
              key={dept.id}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${meta.accent}`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-950/80 border border-white/10 flex items-center justify-center shrink-0">
                    <Icon className={`w-4 h-4 ${meta.iconColor}`} />
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    {isActive ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <AlertTriangle className="w-3 h-3" />
                    )}
                    {isActive ? '24/7 ACTIVE' : dept.status.toUpperCase()}
                  </span>
                </div>

                <div>
                  <h3 className="text-xs sm:text-sm font-black text-white leading-tight">
                    {dept.department}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">{dept.roleTitle}</p>
                </div>

                <p className="text-[11px] text-slate-200 leading-relaxed line-clamp-3">
                  {dept.latestOutput}
                </p>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">{dept.metricLabel}</span>
                <span className="font-mono font-bold text-white">{dept.metricValue}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Public AI Output Destinations */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800 text-xs">
        <span className="text-slate-400 font-semibold">Live Public AI Outputs:</span>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { href: '/news', label: 'Consumer Newsroom (/news)', style: 'border-amber-500/40 text-amber-300' },
            { href: '/feed', label: 'Visual & Reels Feed (/feed)', style: 'border-fuchsia-500/40 text-fuchsia-300' },
            { href: '/guides', label: 'SEO Guides (/guides)', style: 'border-sky-500/40 text-sky-300' },
            { href: '/shops', label: 'Local Shops (/shops)', style: 'border-emerald-500/40 text-emerald-300' },
            { href: '/tools', label: '6 Free Tools (/tools)', style: 'border-cyan-500/40 text-cyan-300' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border font-bold flex items-center gap-1.5 transition-colors ${link.style}`}
            >
              {link.label} <ExternalLink className="w-3 h-3" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
