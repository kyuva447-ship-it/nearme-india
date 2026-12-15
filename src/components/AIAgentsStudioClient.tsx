'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  FileSearch,
  Globe,
  Scale,
  Store,
  Pill,
  ShieldAlert,
  Send,
  Paperclip,
  X,
  Mic,
  MicOff,
  Copy,
  Check,
  Download,
  Share2,
  Square,
  RotateCcw,
  ExternalLink,
  ArrowRight,
  Loader2,
  MapPin,
} from 'lucide-react';
import {
  AI_AGENTS_CATALOG,
  AGENT_BY_ID,
  VALID_AGENT_IDS,
  type AgentId,
  type AgentAudience,
} from '@/lib/aiAgentsCatalog';
import { LANGUAGES, normalizeLang } from '@/lib/i18n';
import type { SupportedLang } from '@/lib/autonomousStore';
import { useToast } from '@/components/Toast';

interface GroundedSource {
  url: string;
  title: string;
}

interface AgentTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  imagePreview?: string;
  sources?: GroundedSource[];
  streaming?: boolean;
  error?: string;
}

const AGENT_ICONS: Record<AgentId, React.ComponentType<{ className?: string }>> = {
  'bill-negotiator': FileSearch,
  'price-scout': Globe,
  'consumer-rights': Scale,
  'shop-growth': Store,
  'medicine-saver': Pill,
  'scam-contract-shield': ShieldAlert,
};

const SPEECH_LOCALE_BY_LANG: Record<SupportedLang, string> = {
  EN: 'en-IN',
  HI: 'hi-IN',
  TE: 'te-IN',
  TA: 'ta-IN',
  KN: 'kn-IN',
  MR: 'mr-IN',
};

const QUICK_CITIES = [
  'All India',
  'Bengaluru',
  'Hyderabad',
  'Madanapalle',
  'Mumbai',
  'Delhi NCR',
  'Chennai',
  'Pune',
  'Kolkata',
];

function renderInlineBold(line: string, keyPrefix: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
}

function SafeMarkdownView({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Markdown table block
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      const parsedRows = tableLines
        .filter((row) => !/^\|[\s:|-]+\|$/.test(row))
        .map((row) =>
          row
            .slice(1, -1)
            .split('|')
            .map((cell) => cell.trim())
        );

      if (parsedRows.length > 0) {
        const [headerRow, ...bodyRows] = parsedRows;
        blocks.push(
          <div key={`tbl-${i}`} className="my-3 overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-200">
                <tr>
                  {headerRow.map((cell, ci) => (
                    <th key={`th-${ci}`} className="px-3 py-2 font-semibold whitespace-nowrap">
                      {renderInlineBold(cell, `th-${i}-${ci}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300 tabular-nums">
                {bodyRows.map((row, ri) => (
                  <tr key={`tr-${ri}`} className="hover:bg-slate-900/50">
                    {row.map((cell, ci) => (
                      <td key={`td-${ri}-${ci}`} className="px-3 py-2 align-top">
                        {renderInlineBold(cell, `td-${i}-${ri}-${ci}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h4 key={`h4-${i}`} className="text-sm font-bold text-emerald-300 mt-4 mb-1.5">
          {renderInlineBold(trimmed.slice(4), `h4-${i}`)}
        </h4>
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h3 key={`h3-${i}`} className="text-base font-bold text-white mt-4 mb-2 pb-1 border-b border-slate-800">
          {renderInlineBold(trimmed.slice(3), `h3-${i}`)}
        </h3>
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2 key={`h2-${i}`} className="text-lg font-bold text-white mt-4 mb-2">
          {renderInlineBold(trimmed.slice(2), `h2-${i}`)}
        </h2>
      );
      i += 1;
      continue;
    }

    // Bullet list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-2 space-y-1.5 pl-4 list-disc text-slate-200 text-sm leading-relaxed">
          {items.map((item, idx) => (
            <li key={`li-${idx}`}>{renderInlineBold(item, `ul-${i}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-2 space-y-1.5 pl-5 list-decimal text-slate-200 text-sm leading-relaxed">
          {items.map((item, idx) => (
            <li key={`oli-${idx}`}>{renderInlineBold(item, `ol-${i}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <div
          key={`bq-${i}`}
          className="my-3 rounded-lg bg-slate-950/90 border border-slate-800 px-4 py-3 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed"
        >
          {quoteLines.map((ql, idx) => (
            <p key={`ql-${idx}`}>{renderInlineBold(ql, `bq-${i}-${idx}`)}</p>
          ))}
        </div>
      );
      continue;
    }

    // Standard paragraph
    blocks.push(
      <p key={`p-${i}`} className="my-2 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
        {renderInlineBold(rawLine, `p-${i}`)}
      </p>
    );
    i += 1;
  }

  return <div className="space-y-1">{blocks}</div>;
}

async function compressImageToJpegBase64(file: File): Promise<{
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  previewUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = compressedUrl.split(',')[1] || '';
        resolve({
          base64,
          mimeType: 'image/jpeg',
          previewUrl: compressedUrl,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function AIAgentsStudioClient() {
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [selectedAgentId, setSelectedAgentId] = useState<AgentId>('bill-negotiator');
  const [audienceFilter, setAudienceFilter] = useState<'all' | AgentAudience>('all');
  const [lang, setLang] = useState<SupportedLang>('EN');
  const [city, setCity] = useState<string>('All India');
  const [inputText, setInputText] = useState<string>('');
  const [attachedImage, setAttachedImage] = useState<{
    base64: string;
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
    previewUrl: string;
    name: string;
  } | null>(null);

  const [turnsByAgent, setTurnsByAgent] = useState<Record<AgentId, AgentTurn[]>>({
    'bill-negotiator': [],
    'price-scout': [],
    'consumer-rights': [],
    'shop-growth': [],
    'medicine-saver': [],
    'scam-contract-shield': [],
  });

  const [isStreaming, setIsStreaming] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedTurnId, setCopiedTurnId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const outputEndRef = useRef<HTMLDivElement | null>(null);
  const autoRunExecutedRef = useRef<boolean>(false);

  const activeAgent = AGENT_BY_ID[selectedAgentId];
  const activeTurns = turnsByAgent[selectedAgentId] || [];

  useEffect(() => {
    const savedLang = normalizeLang(localStorage.getItem('nearme_lang'));
    setLang(savedLang);
    const savedCity = localStorage.getItem('nearme_city');
    if (savedCity) setCity(savedCity);

    const onLangChange = (e: Event) => {
      const custom = e as CustomEvent<SupportedLang>;
      setLang(normalizeLang(custom.detail));
    };
    window.addEventListener('nearme-lang-change', onLangChange);
    return () => window.removeEventListener('nearme-lang-change', onLangChange);
  }, []);

  const runAgent = useCallback(
    async (overridePrompt?: string, overrideAgentId?: AgentId) => {
      const targetAgentId = overrideAgentId ?? selectedAgentId;
      const cleanPrompt = (overridePrompt ?? inputText).trim();
      if (!cleanPrompt || isStreaming) return;

      const userTurnId = `u-${Date.now()}`;
      const assistantTurnId = `a-${Date.now() + 1}`;
      const currentImage = overridePrompt ? null : attachedImage;

      const priorTurns = (turnsByAgent[targetAgentId] || [])
        .filter((t) => !t.streaming && !t.error && t.text.trim())
        .slice(-4)
        .map((t) => ({ role: t.role, text: t.text.slice(0, 2000) }));

      setTurnsByAgent((prev) => ({
        ...prev,
        [targetAgentId]: [
          ...(prev[targetAgentId] || []),
          {
            id: userTurnId,
            role: 'user',
            text: cleanPrompt,
            imagePreview: currentImage?.previewUrl,
          },
          {
            id: assistantTurnId,
            role: 'assistant',
            text: '',
            streaming: true,
          },
        ],
      }));

      if (!overridePrompt) {
        setInputText('');
        setAttachedImage(null);
      }

      setIsStreaming(true);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/agents/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            agentId: targetAgentId,
            prompt: cleanPrompt,
            language: lang,
            city,
            imageBase64: currentImage?.base64,
            imageMimeType: currentImage?.mimeType,
            history: priorTurns,
          }),
        });

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          const msg = errJson.error || `Request failed (${res.status})`;
          setTurnsByAgent((prev) => ({
            ...prev,
            [targetAgentId]: (prev[targetAgentId] || []).map((t) =>
              t.id === assistantTurnId ? { ...t, streaming: false, error: msg } : t
            ),
          }));
          return;
        }

        const reader = res.body?.getReader();
        if (!reader) {
          throw new Error('Streaming response unavailable.');
        }

        const decoder = new TextDecoder();
        let buffer = '';
        let currentEvent = 'message';

        const processLine = (line: string) => {
          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            const rawJson = line.slice(5).trim();
            if (!rawJson) return;
            try {
              const payload = JSON.parse(rawJson);
              if (currentEvent === 'delta' && typeof payload.text === 'string') {
                setTurnsByAgent((prev) => ({
                  ...prev,
                  [targetAgentId]: (prev[targetAgentId] || []).map((t) =>
                    t.id === assistantTurnId ? { ...t, text: t.text + payload.text } : t
                  ),
                }));
              } else if (currentEvent === 'sources' && Array.isArray(payload.sources)) {
                setTurnsByAgent((prev) => ({
                  ...prev,
                  [targetAgentId]: (prev[targetAgentId] || []).map((t) =>
                    t.id === assistantTurnId ? { ...t, sources: payload.sources } : t
                  ),
                }));
              } else if (currentEvent === 'error' && typeof payload.error === 'string') {
                setTurnsByAgent((prev) => ({
                  ...prev,
                  [targetAgentId]: (prev[targetAgentId] || []).map((t) =>
                    t.id === assistantTurnId
                      ? { ...t, streaming: false, error: payload.error }
                      : t
                  ),
                }));
              } else if (currentEvent === 'done') {
                setTurnsByAgent((prev) => ({
                  ...prev,
                  [targetAgentId]: (prev[targetAgentId] || []).map((t) =>
                    t.id === assistantTurnId ? { ...t, streaming: false } : t
                  ),
                }));
              }
            } catch {
              // Ignore malformed SSE fragment
            }
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split('\n');
          buffer = parts.pop() || '';
          for (const part of parts) {
            processLine(part);
          }
        }
        if (buffer.trim()) processLine(buffer);

        setTurnsByAgent((prev) => ({
          ...prev,
          [targetAgentId]: (prev[targetAgentId] || []).map((t) =>
            t.id === assistantTurnId ? { ...t, streaming: false } : t
          ),
        }));
      } catch (err) {
        const isAbort = err instanceof Error && err.name === 'AbortError';
        setTurnsByAgent((prev) => ({
          ...prev,
          [targetAgentId]: (prev[targetAgentId] || []).map((t) =>
            t.id === assistantTurnId
              ? {
                  ...t,
                  streaming: false,
                  error: isAbort
                    ? undefined
                    : 'Connection interrupted while streaming. Please retry.',
                }
              : t
          ),
        }));
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [selectedAgentId, inputText, isStreaming, attachedImage, turnsByAgent, lang, city]
  );

  // Sync URL params (?agent=...&prompt=...&autorun=1) when arriving from Homepage
  useEffect(() => {
    const paramAgent = searchParams.get('agent') as AgentId | null;
    const paramPrompt = searchParams.get('prompt');
    const autoRun = searchParams.get('autorun') === '1';

    let resolvedAgent: AgentId = 'bill-negotiator';
    if (paramAgent && VALID_AGENT_IDS.includes(paramAgent)) {
      resolvedAgent = paramAgent;
      setSelectedAgentId(paramAgent);
    }

    if (paramPrompt && paramPrompt.trim()) {
      setInputText(paramPrompt.trim());
      if (autoRun && !autoRunExecutedRef.current) {
        autoRunExecutedRef.current = true;
        setTimeout(() => {
          runAgent(paramPrompt.trim(), resolvedAgent);
        }, 120);
      }
    }
  }, [searchParams, runAgent]);

  useEffect(() => {
    if (activeTurns.length > 0) {
      outputEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activeTurns.length]);

  const handleStopStreaming = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Please attach a JPG, PNG, or WebP photo of your bill or screenshot.', 'error');
      return;
    }
    try {
      const compressed = await compressImageToJpegBase64(file);
      setAttachedImage({
        ...compressed,
        name: file.name,
      });
      toast('Photo attached — ask your question or tap Run Agent.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not attach image.', 'error');
    }
  };

  const handleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      toast('Voice typing is supported in Chrome & Android browsers.', 'info');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onstart: () => void;
        onend: () => void;
        onerror: () => void;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        start: () => void;
      };
      recognition.lang = SPEECH_LOCALE_BY_LANG[lang] || 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => {
        setIsListening(false);
        toast('Could not capture voice. Please try speaking again or type.', 'error');
      };
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
          toast('Voice captured!', 'success');
        }
      };
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleCopy = async (turnId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTurnId(turnId);
      toast('Copied to clipboard', 'success');
      setTimeout(() => setCopiedTurnId(null), 2000);
    } catch {
      toast('Could not copy text', 'error');
    }
  };

  const getWhatsAppShareUrl = (text: string) => {
    const summary = `${text.slice(0, 1400)}\n\nChecked free on NearMe India: https://www.nearme-india.org/agents`;
    return `https://wa.me/?text=${encodeURIComponent(summary)}`;
  };

  const handleDownloadTxt = (text: string) => {
    const header = `NearMe India — ${activeAgent.name}\nDate: ${new Date().toLocaleString('en-IN')}\nPortal: https://www.nearme-india.org/agents\n\n`;
    const blob = new Blob([header + text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nearme-${activeAgent.id}-report.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearChat = () => {
    if (isStreaming) handleStopStreaming();
    setTurnsByAgent((prev) => ({ ...prev, [selectedAgentId]: [] }));
  };

  const filteredAgents = AI_AGENTS_CATALOG.filter((agent) => {
    if (audienceFilter === 'all') return true;
    return agent.audience === audienceFilter || agent.audience === 'both';
  });

  const ActiveIcon = AGENT_ICONS[activeAgent.id];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Clean Workspace Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-800">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Link href="/" className="hover:text-white transition-colors">
                NearMe India
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-emerald-400 font-medium">AI Agents Studio</span>
              <span aria-hidden="true">·</span>
              <span>Free · No Login Required</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-balance">
              6 Live AI Agents Built for Indian Bills, Prices &amp; Local Shops
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Pick an agent below, upload a bill photo or tap any instant example, and watch live streaming analysis with real-time web price checks in 6 Indian languages.
            </p>
          </div>

          {/* City & Language Workspace Controls */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <select
                aria-label="Select city for AI agent"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  localStorage.setItem('nearme_city', e.target.value);
                }}
                className="bg-transparent text-xs font-semibold text-slate-200 outline-none cursor-pointer"
              >
                {QUICK_CITIES.map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div
              role="group"
              aria-label="Agent output language"
              className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5"
            >
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    setLang(l.code);
                    localStorage.setItem('nearme_lang', l.code);
                  }}
                  className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    lang === l.code
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {l.code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main 2-Column Workspace Layout (Sidebar Rail + Live Interactive Canvas) */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-6 items-start">
          {/* Left Rail: Agent Selector + Audience Segmented Filter */}
          <aside className="space-y-4">
            <div
              role="tablist"
              aria-label="Filter agents by audience"
              className="grid grid-cols-3 gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg"
            >
              {[
                { id: 'all', label: 'All (6)' },
                { id: 'consumers', label: 'Consumers' },
                { id: 'shops', label: 'Shops' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={audienceFilter === tab.id}
                  onClick={() => setAudienceFilter(tab.id as 'all' | AgentAudience)}
                  className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    audienceFilter === tab.id
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {filteredAgents.map((agent) => {
                const Icon = AGENT_ICONS[agent.id];
                const isActive = agent.id === selectedAgentId;
                const turnCount = (turnsByAgent[agent.id] || []).filter(
                  (t) => t.role === 'assistant'
                ).length;

                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                      isActive
                        ? 'bg-slate-900 border-emerald-500/70'
                        : 'bg-slate-950 hover:bg-slate-900/70 border-slate-800'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-white truncate">
                            {agent.shortName}
                          </p>
                          {turnCount > 0 && (
                            <span className="text-[11px] font-mono tabular-nums text-emerald-400 shrink-0">
                              {turnCount}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-2 leading-snug">
                          {agent.tagline}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1.5">
                          {agent.audienceLabel}
                          {agent.usesLiveWebSearch ? ' · Live Search' : ''}
                          {agent.supportsVision ? ' · Photo Ready' : ''}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quiet Cross-Link to Shop Claim & Bill Maker */}
            <div className="pt-4 border-t border-slate-800 space-y-2 text-xs">
              <p className="text-slate-400 font-semibold">Also 100% Free This Month</p>
              <div className="flex flex-col gap-1.5">
                <Link
                  href="/claim"
                  className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center justify-between py-1"
                >
                  <span>List Your Shop Free + 25 Leads</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/tools/free-bill-maker"
                  className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center justify-between py-1"
                >
                  <span>Free WhatsApp Shop Bill Maker</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Interactive Agent Canvas */}
          <section className="bg-slate-900/70 border border-slate-800 rounded-2xl flex flex-col min-h-[600px]">
            {/* Agent Canvas Top Bar */}
            <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <ActiveIcon className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-white truncate">
                    {activeAgent.name}
                  </h2>
                  <p className="text-xs text-slate-400 truncate">
                    {activeAgent.outputLabel} · {city} · {lang}
                  </p>
                </div>
              </div>

              {activeTurns.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  New Session
                </button>
              )}
            </div>

            {/* Stream / Conversation Viewport */}
            <div className="flex-1 p-5 space-y-5 overflow-y-auto max-h-[65vh]">
              {activeTurns.length === 0 ? (
                <div className="py-4 space-y-6">
                  <div className="space-y-2 max-w-2xl">
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {activeAgent.description}
                    </p>
                    <p className="text-xs text-slate-400">
                      Try one of these real Indian scenarios in 1 tap, or paste your own bill / upload a photo below:
                    </p>
                  </div>

                  {/* 1-Tap Instant Live Examples */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeAgent.presets.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        disabled={isStreaming}
                        onClick={() => runAgent(preset.prompt)}
                        className="text-left p-4 rounded-xl bg-slate-950/90 hover:bg-slate-950 border border-slate-800 hover:border-emerald-500/60 transition-colors space-y-1.5 disabled:opacity-50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-emerald-400">
                            {preset.label}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        </div>
                        <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                          {preset.prompt}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {activeTurns.map((turn) => (
                    <div
                      key={turn.id}
                      className={
                        turn.role === 'user'
                          ? 'flex justify-end'
                          : 'flex justify-start'
                      }
                    >
                      {turn.role === 'user' ? (
                        <div className="max-w-2xl bg-slate-800/90 border border-slate-700 rounded-2xl px-4 py-3 space-y-2">
                          {turn.imagePreview && (
                            <img
                              src={turn.imagePreview}
                              alt="Uploaded bill or screenshot"
                              referrerPolicy="no-referrer"
                              className="max-h-48 rounded-lg border border-slate-700 object-contain"
                            />
                          )}
                          <p className="text-sm text-white whitespace-pre-wrap leading-relaxed">
                            {turn.text}
                          </p>
                        </div>
                      ) : (
                        <div className="w-full bg-slate-950/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                            <span className="text-xs font-semibold text-emerald-400">
                              {activeAgent.shortName}
                              {turn.streaming ? ' · Streaming live...' : ' · Ready'}
                            </span>
                            {turn.streaming && (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                            )}
                          </div>

                          {turn.error ? (
                            <div className="rounded-lg bg-rose-950/40 border border-rose-500/40 p-3 text-xs text-rose-200">
                              {turn.error}
                            </div>
                          ) : turn.text ? (
                            <SafeMarkdownView content={turn.text} />
                          ) : (
                            <div className="space-y-2 py-2">
                              <div className="h-3.5 bg-slate-800 rounded w-3/4 animate-pulse" />
                              <div className="h-3.5 bg-slate-800 rounded w-5/6 animate-pulse" />
                              <div className="h-3.5 bg-slate-800 rounded w-2/3 animate-pulse" />
                            </div>
                          )}

                          {/* Verified Live Web Grounding Citations */}
                          {turn.sources && turn.sources.length > 0 && (
                            <div className="pt-3 border-t border-slate-800 space-y-2">
                              <p className="text-xs font-semibold text-slate-400">
                                Verified Web Sources
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {turn.sources.map((src) => (
                                  <a
                                    key={src.url}
                                    href={src.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-cyan-300 hover:text-cyan-200 transition-colors max-w-[260px]"
                                  >
                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                    <span className="truncate">{src.title}</span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Action Bar once complete */}
                          {!turn.streaming && turn.text && !turn.error && (
                            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopy(turn.id, turn.text)}
                                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
                              >
                                {copiedTurnId === turn.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    Copy Result
                                  </>
                                )}
                              </button>
                              <a
                                href={getWhatsAppShareUrl(turn.text)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-xs font-semibold text-emerald-300 flex items-center gap-1.5 transition-colors"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                                Share on WhatsApp
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDownloadTxt(turn.text)}
                                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Save Report
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={outputEndRef} />
                </div>
              )}
            </div>

            {/* Composer Footer: Photo Attach + Voice Dictation + Streaming Send */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAgent();
              }}
              className="p-4 border-t border-slate-800 bg-slate-950/60 rounded-b-2xl space-y-3"
            >
              {attachedImage && (
                <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl p-2">
                  <img
                    src={attachedImage.previewUrl}
                    alt="Attached preview"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-700"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white truncate">
                      {attachedImage.name}
                    </p>
                    <p className="text-[11px] text-emerald-400">
                      Photo ready for multimodal vision check
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    aria-label="Remove attached photo"
                    className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-end">
                <div className="flex-1 bg-slate-900 border border-slate-700 focus-within:border-emerald-500 rounded-xl p-2.5 flex flex-col gap-2 transition-colors">
                  <textarea
                    rows={2}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        runAgent();
                      }
                    }}
                    placeholder={activeAgent.placeholder}
                    className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none resize-none leading-relaxed"
                  />
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileAttach}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Paperclip className="w-3.5 h-3.5 text-cyan-400" />
                        Attach Bill Photo
                      </button>
                      <button
                        type="button"
                        onClick={handleVoiceInput}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                          isListening
                            ? 'bg-rose-600/20 border-rose-500 text-rose-300'
                            : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {isListening ? (
                          <>
                            <MicOff className="w-3.5 h-3.5" />
                            Listening...
                          </>
                        ) : (
                          <>
                            <Mic className="w-3.5 h-3.5 text-emerald-400" />
                            Speak ({lang})
                          </>
                        )}
                      </button>
                    </div>
                    <span className="hidden sm:inline text-[11px] text-slate-500">
                      {activeAgent.ctaHint}
                    </span>
                  </div>
                </div>

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={handleStopStreaming}
                    className="px-5 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Square className="w-4 h-4" />
                    Stop
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    className="px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    Run Agent
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
