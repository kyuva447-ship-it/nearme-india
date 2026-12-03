'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calculator,
  Gem,
  Stethoscope,
  Wrench,
  Percent,
  MessageCircle,
  ArrowRight,
  FileSearch,
  Store,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

type CalcTab = 'gold' | 'hospital' | 'garage' | 'gst';

export default function FreeCalculatorsSuite() {
  const [tab, setTab] = useState<CalcTab>('gold');

  // 1. Gold Making Charges Checker
  const [goldWeightGrams, setGoldWeightGrams] = useState('15');
  const [goldRatePerGram, setGoldRatePerGram] = useState('7600');
  const [makingPct, setMakingPct] = useState('18');
  const [stoneCharges, setStoneCharges] = useState('0');

  // 2. Hospital Bill Overcharge Estimator
  const [hospitalTotal, setHospitalTotal] = useState('145000');
  const [icuDays, setIcuDays] = useState('4');
  const [pharmacySharePct, setPharmacySharePct] = useState('35');

  // 3. Car & Bike Garage Quote Checker
  const [vehicleType, setVehicleType] = useState<'bike' | 'hatchback' | 'sedan' | 'suv'>('hatchback');
  const [serviceTier, setServiceTier] = useState<'basic' | 'major' | 'ac_brake'>('basic');
  const [garageQuote, setGarageQuote] = useState('12500');

  // 4. Instant India GST Calculator
  const [gstAmount, setGstAmount] = useState('10000');
  const [gstRate, setGstRate] = useState<number>(18);
  const [gstMode, setGstMode] = useState<'exclusive' | 'inclusive'>('exclusive');

  const goldResult = useMemo(() => {
    const w = Math.max(0, Number(goldWeightGrams) || 0);
    const r = Math.max(0, Number(goldRatePerGram) || 0);
    const m = Math.max(0, Number(makingPct) || 0);
    const stone = Math.max(0, Number(stoneCharges) || 0);
    const metalValue = w * r;
    const makingFee = metalValue * (m / 100);
    const subtotal = metalValue + makingFee + stone;
    const gst3 = subtotal * 0.03;
    const finalBill = Math.round(subtotal + gst3);

    // Fair Indian market making benchmark: 8% to 12%
    const fairMaking = metalValue * 0.1;
    const fairTotal = Math.round((metalValue + fairMaking + stone) * 1.03);
    const potentialSavings = Math.max(0, finalBill - fairTotal);
    const verdict =
      m <= 10
        ? 'Fair Making Charge'
        : m <= 14
          ? 'Slightly High — Negotiate 2–4% Off'
          : 'High Overcharge Alert — Negotiate Hard!';

    return {
      metalValue: Math.round(metalValue),
      makingFee: Math.round(makingFee),
      gst3: Math.round(gst3),
      finalBill,
      fairTotal,
      potentialSavings,
      verdict,
      isHigh: m > 12,
    };
  }, [goldWeightGrams, goldRatePerGram, makingPct, stoneCharges]);

  const hospitalResult = useMemo(() => {
    const total = Math.max(0, Number(hospitalTotal) || 0);
    const days = Math.max(1, Number(icuDays) || 1);
    const pharmaPct = Math.min(80, Math.max(5, Number(pharmacySharePct) || 30));

    const pharmaPortion = total * (pharmaPct / 100);
    // Indian private hospital bills typically show 18%-32% inflated consumables, duplicate nursing/admin & branded MRP markups
    const estimatedConsumableMarkup = Math.round(pharmaPortion * 0.34);
    const estimatedAdminDuplicate = Math.round(days * 1850);
    const estimatedSavings = Math.min(
      Math.round(total * 0.35),
      estimatedConsumableMarkup + estimatedAdminDuplicate
    );
    const fairBenchmark = Math.max(0, Math.round(total - estimatedSavings));

    return {
      total: Math.round(total),
      estimatedSavings,
      fairBenchmark,
      perDayCost: Math.round(total / days),
    };
  }, [hospitalTotal, icuDays, pharmacySharePct]);

  const garageResult = useMemo(() => {
    const benchmarks: Record<typeof vehicleType, Record<typeof serviceTier, [number, number]>> = {
      bike: {
        basic: [900, 1800],
        major: [2200, 4200],
        ac_brake: [1200, 2600],
      },
      hatchback: {
        basic: [3200, 5200],
        major: [6500, 10500],
        ac_brake: [4000, 7200],
      },
      sedan: {
        basic: [4200, 6800],
        major: [8500, 13500],
        ac_brake: [5000, 8800],
      },
      suv: {
        basic: [5500, 8800],
        major: [11000, 17500],
        ac_brake: [6500, 11500],
      },
    };
    const [fairMin, fairMax] = benchmarks[vehicleType][serviceTier];
    const quoted = Math.max(0, Number(garageQuote) || 0);
    const overcharge = Math.max(0, Math.round(quoted - fairMax));
    const isOverpriced = quoted > fairMax;
    return { fairMin, fairMax, quoted: Math.round(quoted), overcharge, isOverpriced };
  }, [vehicleType, serviceTier, garageQuote]);

  const gstResult = useMemo(() => {
    const amount = Math.max(0, Number(gstAmount) || 0);
    if (gstMode === 'exclusive') {
      const gst = (amount * gstRate) / 100;
      return {
        baseAmount: Math.round(amount * 100) / 100,
        gstAmount: Math.round(gst * 100) / 100,
        cgst: Math.round((gst / 2) * 100) / 100,
        sgst: Math.round((gst / 2) * 100) / 100,
        totalAmount: Math.round((amount + gst) * 100) / 100,
      };
    }
    const base = amount / (1 + gstRate / 100);
    const gst = amount - base;
    return {
      baseAmount: Math.round(base * 100) / 100,
      gstAmount: Math.round(gst * 100) / 100,
      cgst: Math.round((gst / 2) * 100) / 100,
      sgst: Math.round((gst / 2) * 100) / 100,
      totalAmount: Math.round(amount * 100) / 100,
    };
  }, [gstAmount, gstRate, gstMode]);

  const whatsappShareText = useMemo(() => {
    if (tab === 'gold') {
      return `I just checked my Gold Jewellery bill (${goldWeightGrams}g at ${makingPct}% making) on NearMe India! Final bill: ₹${goldResult.finalBill.toLocaleString('en-IN')} — Potential savings vs 10% fair making: ₹${goldResult.potentialSavings.toLocaleString('en-IN')}.\n\nCheck your bill free here: https://www.nearme-india.org/tools?utm_source=whatsapp`;
    }
    if (tab === 'hospital') {
      return `I checked a ₹${hospitalResult.total.toLocaleString('en-IN')} hospital bill on NearMe India — estimated hidden overcharge/consumables savings: ₹${hospitalResult.estimatedSavings.toLocaleString('en-IN')}!\n\nCheck any Indian bill free here: https://www.nearme-india.org/tools?utm_source=whatsapp`;
    }
    if (tab === 'garage') {
      return `I checked a ₹${garageResult.quoted.toLocaleString('en-IN')} vehicle service quote on NearMe India — fair Indian market rate is ₹${garageResult.fairMin.toLocaleString('en-IN')}–₹${garageResult.fairMax.toLocaleString('en-IN')}${garageResult.overcharge > 0 ? ` (₹${garageResult.overcharge.toLocaleString('en-IN')} above average!)` : ''}.\n\nCheck your garage bill free: https://www.nearme-india.org/tools?utm_source=whatsapp`;
    }
    return `Quick India GST Check (${gstRate}%): Base ₹${gstResult.baseAmount.toLocaleString('en-IN')} + GST ₹${gstResult.gstAmount.toLocaleString('en-IN')} = Total ₹${gstResult.totalAmount.toLocaleString('en-IN')}.\n\nFree India Bill & GST Tools: https://www.nearme-india.org/tools?utm_source=whatsapp`;
  }, [tab, goldWeightGrams, makingPct, goldResult, hospitalResult, garageResult, gstRate, gstResult]);

  const tabs: Array<{ id: CalcTab; label: string; icon: React.ReactNode }> = [
    { id: 'gold', label: 'Gold Making Check', icon: <Gem className="w-4 h-4 text-amber-300" /> },
    { id: 'hospital', label: 'Hospital Bill Check', icon: <Stethoscope className="w-4 h-4 text-rose-300" /> },
    { id: 'garage', label: 'Car/Bike Garage Check', icon: <Wrench className="w-4 h-4 text-cyan-300" /> },
    { id: 'gst', label: 'India GST Calculator', icon: <Percent className="w-4 h-4 text-emerald-300" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Selector Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`p-3.5 rounded-2xl border text-left font-extrabold text-xs sm:text-sm flex items-center gap-2 transition-all ${
              tab === item.id
                ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-lg'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Main Calculator Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-5">
          {tab === 'gold' && (
            <>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <Gem className="w-5 h-5 text-amber-300" /> Gold Making Charges &amp; 3% GST Checker
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Check if a jeweller is charging excess making charges (fair Indian benchmark is 8%–12%) before you pay.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Gold Weight (grams)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={goldWeightGrams}
                    onChange={(e) => setGoldWeightGrams(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Gold Rate per Gram (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={goldRatePerGram}
                    onChange={(e) => setGoldRatePerGram(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Jeweller Making Charges (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    step="0.5"
                    value={makingPct}
                    onChange={(e) => setMakingPct(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Stone / Hallmark Extras (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={stoneCharges}
                    onChange={(e) => setStoneCharges(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {tab === 'hospital' && (
            <>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-rose-300" /> Hospital Bill Overcharge Estimator
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Instantly estimate hidden consumables, non-payable kit charges, and MRP markups on any Indian hospital bill.
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Total Hospital Bill (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={hospitalTotal}
                    onChange={(e) => setHospitalTotal(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-rose-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">Days Admitted (Ward / ICU)</label>
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={icuDays}
                      onChange={(e) => setIcuDays(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-rose-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Pharmacy &amp; Consumables Share ({pharmacySharePct}%)
                    </label>
                    <input
                      type="range"
                      min="10"
                      max="70"
                      value={pharmacySharePct}
                      onChange={(e) => setPharmacySharePct(e.target.value)}
                      className="w-full accent-emerald-400 mt-3"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'garage' && (
            <>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-cyan-300" /> Car &amp; Bike Garage Service Quote Checker
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Compare any workshop or dealership estimate against fair Indian multi-brand garage benchmarks.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Vehicle Type</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as typeof vehicleType)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white outline-none"
                  >
                    <option value="bike">Bike / Scooter (2-Wheeler)</option>
                    <option value="hatchback">Hatchback (Swift, i20, Tiago, Baleno)</option>
                    <option value="sedan">Sedan (City, Dzire, Verna, Slavia)</option>
                    <option value="suv">SUV / MPV (Creta, Nexon, Innova, XUV)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Service Type</label>
                  <select
                    value={serviceTier}
                    onChange={(e) => setServiceTier(e.target.value as typeof serviceTier)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white outline-none"
                  >
                    <option value="basic">Standard Periodic Oil + Filter Service</option>
                    <option value="major">Major Service (Fluids, Plugs, Filters, Alignment)</option>
                    <option value="ac_brake">AC Gas + Brake Pad Replacement</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Workshop / Dealer Quote (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={garageQuote}
                    onChange={(e) => setGarageQuote(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {tab === 'gst' && (
            <>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <Percent className="w-5 h-5 text-emerald-300" /> Instant India GST Calculator (CGST + SGST)
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Verify whether a shop or supplier calculated 3%, 5%, 12%, 18%, or 28% GST accurately on your invoice.
                </p>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setGstMode('exclusive')}
                    className={`py-2.5 rounded-xl text-xs font-bold border ${
                      gstMode === 'exclusive'
                        ? 'bg-emerald-600/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Add GST (+ GST)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGstMode('inclusive')}
                    className={`py-2.5 rounded-xl text-xs font-bold border ${
                      gstMode === 'inclusive'
                        ? 'bg-emerald-600/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Remove GST (Inclusive Bill)
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={gstAmount}
                    onChange={(e) => setGstAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">GST Slab</label>
                  <div className="grid grid-cols-5 gap-2">
                    {[3, 5, 12, 18, 28].map((slab) => (
                      <button
                        key={slab}
                        type="button"
                        onClick={() => setGstRate(slab)}
                        className={`py-2.5 rounded-xl text-xs font-black border ${
                          gstRate === slab
                            ? 'bg-emerald-600 border-emerald-400 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300'
                        }`}
                      >
                        {slab}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Live Result & Viral WhatsApp Share Panel */}
        <aside className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/50 border border-emerald-500/40 rounded-3xl p-6 space-y-5 tabular-nums">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <Calculator className="w-4 h-4" /> Instant Fair-Price Result
            </span>
            <span className="text-[11px] text-slate-400 font-semibold">100% Free</span>
          </div>

          {tab === 'gold' && (
            <div className="space-y-3">
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Pure Gold Value</span>
                  <span className="font-bold text-white">₹{goldResult.metalValue.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Making Charges ({makingPct}%)</span>
                  <span className="font-bold text-amber-300">₹{goldResult.makingFee.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>3% GST</span>
                  <span className="font-bold text-white">₹{goldResult.gst3.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-800 text-sm">
                  <span className="font-black text-white">Quoted Final Bill</span>
                  <span className="font-black text-cyan-300">₹{goldResult.finalBill.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div
                className={`rounded-2xl p-4 border ${
                  goldResult.isHigh
                    ? 'bg-rose-950/40 border-rose-500/45'
                    : 'bg-emerald-950/40 border-emerald-500/45'
                }`}
              >
                <p className="text-xs font-black flex items-center gap-1.5 text-white">
                  {goldResult.isHigh ? (
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                  {goldResult.verdict}
                </p>
                {goldResult.potentialSavings > 0 && (
                  <p className="text-xl font-black text-emerald-300 mt-1">
                    Save up to ₹{goldResult.potentialSavings.toLocaleString('en-IN')}
                  </p>
                )}
                <p className="text-[11px] text-slate-300 mt-1">
                  Target fair bill at 10% making: ₹{goldResult.fairTotal.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          )}

          {tab === 'hospital' && (
            <div className="space-y-3">
              <div className="bg-rose-950/40 border border-rose-500/45 rounded-2xl p-4 space-y-1">
                <p className="text-xs text-rose-200 font-bold">Estimated Negotiable Overcharge</p>
                <p className="text-3xl font-black text-emerald-300">
                  ₹{hospitalResult.estimatedSavings.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-slate-300">
                  Fair target bill: ₹{hospitalResult.fairBenchmark.toLocaleString('en-IN')} (avg ₹
                  {hospitalResult.perDayCost.toLocaleString('en-IN')}/day)
                </p>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Upload your actual 1–500+ page hospital PDF or photos to get exact line-by-line NPPA &amp; consumables flags to show the billing desk.
              </p>
            </div>
          )}

          {tab === 'garage' && (
            <div className="space-y-3">
              <div
                className={`rounded-2xl p-4 border space-y-1 ${
                  garageResult.isOverpriced
                    ? 'bg-rose-950/40 border-rose-500/45'
                    : 'bg-emerald-950/40 border-emerald-500/45'
                }`}
              >
                <p className="text-xs font-bold text-slate-200">Fair Indian Market Range</p>
                <p className="text-2xl font-black text-white">
                  ₹{garageResult.fairMin.toLocaleString('en-IN')} – ₹{garageResult.fairMax.toLocaleString('en-IN')}
                </p>
                {garageResult.overcharge > 0 ? (
                  <p className="text-xs font-black text-rose-300 pt-1">
                    Quoted ₹{garageResult.overcharge.toLocaleString('en-IN')} above typical fair rates!
                  </p>
                ) : (
                  <p className="text-xs font-black text-emerald-300 pt-1">
                    Quote looks within fair Indian workshop range.
                  </p>
                )}
              </div>
            </div>
          )}

          {tab === 'gst' && (
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Base Taxable Value</span>
                <span className="font-bold text-white">₹{gstResult.baseAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>CGST ({gstRate / 2}%)</span>
                <span className="font-bold text-cyan-300">₹{gstResult.cgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>SGST ({gstRate / 2}%)</span>
                <span className="font-bold text-cyan-300">₹{gstResult.sgst.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Total GST ({gstRate}%)</span>
                <span className="font-bold text-amber-300">₹{gstResult.gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-800 text-base">
                <span className="font-black text-white">Net Invoice Total</span>
                <span className="font-black text-emerald-300">₹{gstResult.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}

          {/* Viral WhatsApp Share + Full Bill Auditor Conversion */}
          <div className="space-y-2.5 pt-1">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(whatsappShareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Share Result on WhatsApp
            </a>
            <Link
              href="/#auditor"
              className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black flex items-center justify-center gap-2 transition-colors"
            >
              <FileSearch className="w-4 h-4" /> Upload Full Bill for Line-by-Line Audit
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/claim"
              className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Store className="w-3.5 h-3.5" /> Own a Shop? List Free (No GST Needed) + 2 Leads
            </Link>
          </div>

          <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            100% browser-side free check. No sign-up required.
          </p>
        </aside>
      </div>
    </div>
  );
}
