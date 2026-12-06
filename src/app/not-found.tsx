import Link from 'next/link';
import { Search, Store, Calculator, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-6">
        <p className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-400">
          NearMe India Directory
        </p>
        <h1 className="text-2xl sm:text-3xl font-black">
          This Page Moved — Explore Live Tools &amp; Shops
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          The link you opened may have been renamed or updated. Use any of the direct NearMe India links below:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <Link
            href="/"
            className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-4 h-4" /> Home &amp; Bill Auditor
          </Link>
          <Link
            href="/tools"
            className="py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black flex items-center justify-center gap-2 transition-colors"
          >
            <Calculator className="w-4 h-4" /> Free Bill Calculators
          </Link>
          <Link
            href="/shops"
            className="py-3 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Search className="w-4 h-4 text-cyan-400" /> Browse Live Shops
          </Link>
          <Link
            href="/claim"
            className="py-3 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Store className="w-4 h-4" /> List Shop Free (No GST)
          </Link>
        </div>
      </div>
    </div>
  );
}
