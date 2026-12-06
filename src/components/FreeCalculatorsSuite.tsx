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
  Zap,
  Receipt,
  Plus,
  Trash2,
  Download,
  Copy,
} from 'lucide-react';
import { validateGstinMod36 } from '@/lib/seeded-marketplace';
import type { FreeToolId } from '@/lib/freeToolsRegistry';

interface BillLineItem {
  id: number;
  name: string;
  qty: string;
  rate: string;
}

const APPLIANCE_PRESETS = [
  { label: '1.5 Ton Inverter AC', watts: '1150', hours: '8' },
  { label: '1.5 Ton Non-Inverter AC', watts: '1650', hours: '8' },
  { label: 'Water Geyser (2kW)', watts: '2000', hours: '1.5' },
  { label: 'Desert Air Cooler', watts: '220', hours: '10' },
  { label: 'Double-Door Fridge', watts: '180', hours: '14' },
  { label: '1 HP Water Motor', watts: '750', hours: '1.5' },
];

export default function FreeCalculatorsSuite({
  initialTab = 'billmaker',
}: {
  initialTab?: FreeToolId;
}) {
  const [tab, setTab] = useState<FreeToolId>(initialTab);
  const [copiedBill, setCopiedBill] = useState(false);

  // 0. Free Shop Bill / Kachha-Pakka Receipt Maker (No GST Needed)
  const [shopName, setShopName] = useState('Sri Balaji Enterprises');
  const [shopPhone, setShopPhone] = useState('');
  const [shopCity, setShopCity] = useState('Bengaluru');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [billGstPct, setBillGstPct] = useState<number>(0);
  const [billItems, setBillItems] = useState<BillLineItem[]>([
    { id: 1, name: 'Service / Product Item 1', qty: '1', rate: '450' },
    { id: 2, name: 'Spare Parts / Material', qty: '2', rate: '175' },
  ]);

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

  // 4. Instant India GST Calculator + Live Fake GSTIN Mod-36 Checker
  const [gstAmount, setGstAmount] = useState('10000');
  const [gstRate, setGstRate] = useState<number>(18);
  const [gstMode, setGstMode] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [gstinInput, setGstinInput] = useState('');

  // 5. India Electricity & AC Power Cost Calculator
  const [elecMode, setElecMode] = useState<'appliance' | 'units'>('appliance');
  const [applianceWatts, setApplianceWatts] = useState('1150');
  const [hoursPerDay, setHoursPerDay] = useState('8');
  const [monthlyUnitsInput, setMonthlyUnitsInput] = useState('350');
  const [unitRateInr, setUnitRateInr] = useState('7.5');

  const billResult = useMemo(() => {
    const rows = billItems.map((it) => {
      const q = Math.max(0, Number(it.qty) || 0);
      const r = Math.max(0, Number(it.rate) || 0);
      return { ...it, q, r, lineTotal: Math.round(q * r * 100) / 100 };
    });
    const subtotal = rows.reduce((sum, row) => sum + row.lineTotal, 0);
    const gstAmt = Math.round(((subtotal * billGstPct) / 100) * 100) / 100;
    const grandTotal = Math.round((subtotal + gstAmt) * 100) / 100;
    const billDate = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    return { rows, subtotal, gstAmt, grandTotal, billDate };
  }, [billItems, billGstPct]);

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
      bike: { basic: [900, 1800], major: [2200, 4200], ac_brake: [1200, 2600] },
      hatchback: { basic: [3200, 5200], major: [6500, 10500], ac_brake: [4000, 7200] },
      sedan: { basic: [4200, 6800], major: [8500, 13500], ac_brake: [5000, 8800] },
      suv: { basic: [5500, 8800], major: [11000, 17500], ac_brake: [6500, 11500] },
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

  const gstinCheck = useMemo(() => {
    const cleaned = gstinInput.trim().toUpperCase();
    if (!cleaned) return null;
    const stateMap: Record<string, string> = {
      '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh',
      '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan',
      '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh',
      '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura',
      '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand',
      '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
      '26': 'Dadra & Nagar Haveli / Daman & Diu', '27': 'Maharashtra', '28': 'Andhra Pradesh',
      '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala',
      '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman & Nicobar', '36': 'Telangana',
      '37': 'Andhra Pradesh', '38': 'Ladakh',
    };
    const res = validateGstinMod36(cleaned);
    const stateCode = cleaned.slice(0, 2);
    const pan = cleaned.length >= 12 ? cleaned.slice(2, 12) : '';
    return {
      ...res,
      stateCode,
      stateName: stateMap[stateCode] || 'India',
      pan,
    };
  }, [gstinInput]);

  const electricityResult = useMemo(() => {
    const rate = Math.max(1, Number(unitRateInr) || 7.5);
    if (elecMode === 'appliance') {
      const watts = Math.max(0, Number(applianceWatts) || 0);
      const hrs = Math.max(0, Number(hoursPerDay) || 0);
      const dailyUnits = (watts * hrs) / 1000;
      const monthlyUnits = dailyUnits * 30;
      const dailyCost = dailyUnits * rate;
      const monthlyCost = monthlyUnits * rate;
      return {
        dailyUnits: Math.round(dailyUnits * 100) / 100,
        monthlyUnits: Math.round(monthlyUnits * 10) / 10,
        dailyCost: Math.round(dailyCost),
        monthlyCost: Math.round(monthlyCost),
        yearlyCost: Math.round(monthlyCost * 12),
      };
    }
    const monthlyUnits = Math.max(0, Number(monthlyUnitsInput) || 0);
    const fixedCharge = monthlyUnits > 200 ? 220 : 110;
    const energyCharge = monthlyUnits * rate;
    const monthlyCost = Math.round(energyCharge + fixedCharge);
    return {
      dailyUnits: Math.round((monthlyUnits / 30) * 100) / 100,
      monthlyUnits: Math.round(monthlyUnits * 10) / 10,
      dailyCost: Math.round(monthlyCost / 30),
      monthlyCost,
      yearlyCost: monthlyCost * 12,
    };
  }, [elecMode, applianceWatts, hoursPerDay, monthlyUnitsInput, unitRateInr]);

  const formattedBillReceipt = useMemo(() => {
    const cleanShop = shopName.trim() || 'Local Shop';
    const lines = [
      `*${cleanShop}*${shopCity.trim() ? ` (${shopCity.trim()})` : ''}`,
      shopPhone.trim() ? `Phone: ${shopPhone.trim()}` : null,
      `Date: ${billResult.billDate} | Customer: ${customerName.trim() || 'Customer'}`,
      `--------------------------`,
      ...billResult.rows
        .filter((r) => r.name.trim() && r.lineTotal > 0)
        .map(
          (r, i) =>
            `${i + 1}. ${r.name.trim()} (${r.q} x ₹${r.r}) = ₹${r.lineTotal.toLocaleString('en-IN')}`
        ),
      `--------------------------`,
      billGstPct > 0 ? `Subtotal: ₹${billResult.subtotal.toLocaleString('en-IN')}` : null,
      billGstPct > 0 ? `GST (${billGstPct}%): ₹${billResult.gstAmt.toLocaleString('en-IN')}` : null,
      `*TOTAL PAYABLE: ₹${billResult.grandTotal.toLocaleString('en-IN')}*`,
      ``,
      `Free Shop Bill Maker (No GST): https://www.nearme-india.org/tools/free-bill-maker?utm_source=whatsapp`,
    ].filter(Boolean);
    return lines.join('\n');
  }, [shopName, shopCity, shopPhone, customerName, billResult, billGstPct]);

  const handleDownloadBillPng = () => {
    const rows = billResult.rows.filter((r) => r.name.trim() && r.lineTotal > 0);
    const width = 760;
    const height = Math.max(580, 390 + rows.length * 46);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#059669';
    ctx.fillRect(0, 0, width, 118);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText((shopName.trim() || 'Local Shop').slice(0, 34), 38, 56);

    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#d1fae5';
    const subLine = [shopCity.trim(), shopPhone.trim() ? `Ph: ${shopPhone.trim()}` : '']
      .filter(Boolean)
      .join('  •  ');
    ctx.fillText(subLine || 'Cash Memo / Customer Receipt', 38, 92);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`Customer: ${customerName.trim() || 'Walk-in Customer'}`, 38, 160);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText(`Date: ${billResult.billDate}`, width - 210, 160);

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(38, 184);
    ctx.lineTo(width - 38, 184);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('ITEM', 38, 214);
    ctx.fillText('QTY', 450, 214);
    ctx.fillText('RATE', 530, 214);
    ctx.fillText('AMOUNT', 630, 214);

    let y = 252;
    ctx.font = '17px sans-serif';
    for (const row of rows) {
      ctx.fillStyle = '#0f172a';
      ctx.fillText(row.name.trim().slice(0, 34), 38, y);
      ctx.fillText(String(row.q), 455, y);
      ctx.fillText(`₹${row.r}`, 530, y);
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(`₹${row.lineTotal.toLocaleString('en-IN')}`, 630, y);
      ctx.font = '17px sans-serif';
      y += 42;
    }

    ctx.strokeStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(38, y + 6);
    ctx.lineTo(width - 38, y + 6);
    ctx.stroke();

    y += 42;
    if (billGstPct > 0) {
      ctx.fillStyle = '#475569';
      ctx.font = '17px sans-serif';
      ctx.fillText(`Subtotal: ₹${billResult.subtotal.toLocaleString('en-IN')}`, 420, y);
      y += 30;
      ctx.fillText(`GST (${billGstPct}%): ₹${billResult.gstAmt.toLocaleString('en-IN')}`, 420, y);
      y += 36;
    }

    ctx.fillStyle = '#059669';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`TOTAL: ₹${billResult.grandTotal.toLocaleString('en-IN')}`, 420, y);

    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, height - 66, width, 66);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Generated Free on nearme-india.org/tools/free-bill-maker (No GST Needed)', 38, height - 28);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `bill-${(shopName.trim() || 'shop').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.click();
  };

  const whatsappShareText = useMemo(() => {
    if (tab === 'billmaker') {
      return formattedBillReceipt;
    }
    if (tab === 'gold') {
      return `I just checked my Gold Jewellery bill (${goldWeightGrams}g at ${makingPct}% making) on NearMe India! Final bill: ₹${goldResult.finalBill.toLocaleString('en-IN')} — Potential savings vs 10% fair making: ₹${goldResult.potentialSavings.toLocaleString('en-IN')}.\n\nCheck your gold bill free here: https://www.nearme-india.org/tools/gold-making-charges-calculator?utm_source=whatsapp`;
    }
    if (tab === 'hospital') {
      return `I checked a ₹${hospitalResult.total.toLocaleString('en-IN')} hospital bill on NearMe India — estimated hidden overcharge/consumables savings: ₹${hospitalResult.estimatedSavings.toLocaleString('en-IN')}!\n\nCheck any Indian hospital bill free here: https://www.nearme-india.org/tools/hospital-bill-checker?utm_source=whatsapp`;
    }
    if (tab === 'garage') {
      return `I checked a ₹${garageResult.quoted.toLocaleString('en-IN')} vehicle service quote on NearMe India — fair Indian market rate is ₹${garageResult.fairMin.toLocaleString('en-IN')}–₹${garageResult.fairMax.toLocaleString('en-IN')}${garageResult.overcharge > 0 ? ` (₹${garageResult.overcharge.toLocaleString('en-IN')} above average!)` : ''}.\n\nCheck your garage bill free: https://www.nearme-india.org/tools/car-service-cost-calculator?utm_source=whatsapp`;
    }
    if (tab === 'electricity') {
      return `Electricity Cost Check on NearMe India: ~${electricityResult.monthlyUnits} units/month = ₹${electricityResult.monthlyCost.toLocaleString('en-IN')}/month (₹${electricityResult.dailyCost}/day at ₹${unitRateInr}/unit).\n\nCheck your AC & Home Power Bill free: https://www.nearme-india.org/tools/electricity-bill-calculator?utm_source=whatsapp`;
    }
    return `Quick India GST Check (${gstRate}%): Base ₹${gstResult.baseAmount.toLocaleString('en-IN')} + GST ₹${gstResult.gstAmount.toLocaleString('en-IN')} = Total ₹${gstResult.totalAmount.toLocaleString('en-IN')}.\n\nFree GST & Fake GSTIN Checker: https://www.nearme-india.org/tools/gst-and-gstin-checker?utm_source=whatsapp`;
  }, [
    tab,
    formattedBillReceipt,
    goldWeightGrams,
    makingPct,
    goldResult,
    hospitalResult,
    garageResult,
    electricityResult,
    unitRateInr,
    gstRate,
    gstResult,
  ]);

  const tabs: Array<{ id: FreeToolId; label: string; icon: React.ReactNode }> = [
    { id: 'billmaker', label: 'Free Shop Bill Maker', icon: <Receipt className="w-4 h-4 text-emerald-300" /> },
    { id: 'gold', label: 'Gold Making Calc', icon: <Gem className="w-4 h-4 text-amber-300" /> },
    { id: 'gst', label: 'GST & Fake GSTIN', icon: <Percent className="w-4 h-4 text-cyan-300" /> },
    { id: 'hospital', label: 'Hospital Bill Check', icon: <Stethoscope className="w-4 h-4 text-rose-300" /> },
    { id: 'garage', label: 'Car/Bike Garage', icon: <Wrench className="w-4 h-4 text-sky-300" /> },
    { id: 'electricity', label: 'Electricity & AC', icon: <Zap className="w-4 h-4 text-violet-300" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`p-3 rounded-2xl border text-left font-extrabold text-xs flex items-center gap-2 transition-all ${
              tab === item.id
                ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-lg'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            {item.icon}
            <span className="leading-tight">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Main Calculator Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-5">
          {tab === 'billmaker' && (
            <>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-emerald-300" /> Free Indian Shop Bill Maker (No GST Needed)
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Create a clean Kachha / Pakka customer receipt on mobile in 15 seconds. Download PNG or send straight on WhatsApp.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Your Shop / Business Name</label>
                  <input
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. Sri Balaji Electricals"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Customer Name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Shop City / Area</label>
                  <input
                    type="text"
                    value={shopCity}
                    onChange={(e) => setShopCity(e.target.value)}
                    placeholder="e.g. Madanapalle / Bengaluru"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Shop Mobile (Optional)</label>
                  <input
                    type="tel"
                    value={shopPhone}
                    onChange={(e) => setShopPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">Bill Items</label>
                  <button
                    type="button"
                    onClick={() =>
                      setBillItems((prev) => [
                        ...prev,
                        { id: Date.now(), name: '', qty: '1', rate: '' },
                      ])
                    }
                    className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Item
                  </button>
                </div>

                {billItems.map((item, idx) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        setBillItems((prev) =>
                          prev.map((row) => (row.id === item.id ? { ...row, name: e.target.value } : row))
                        )
                      }
                      placeholder={`Item ${idx + 1} description`}
                      className="col-span-6 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none"
                    />
                    <input
                      type="number"
                      min="1"
                      value={item.qty}
                      onChange={(e) =>
                        setBillItems((prev) =>
                          prev.map((row) => (row.id === item.id ? { ...row, qty: e.target.value } : row))
                        )
                      }
                      placeholder="Qty"
                      className="col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-white outline-none"
                    />
                    <input
                      type="number"
                      min="0"
                      value={item.rate}
                      onChange={(e) =>
                        setBillItems((prev) =>
                          prev.map((row) => (row.id === item.id ? { ...row, rate: e.target.value } : row))
                        )
                      }
                      placeholder="Rate ₹"
                      className="col-span-3 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs font-mono text-white outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Remove item"
                      disabled={billItems.length <= 1}
                      onClick={() => setBillItems((prev) => prev.filter((row) => row.id !== item.id))}
                      className="col-span-1 flex items-center justify-center text-slate-400 hover:text-rose-400 disabled:opacity-30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Optional GST (Leave 0% for Non-GST / Kachha Bill)
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {[0, 5, 12, 18, 28].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setBillGstPct(pct)}
                      className={`py-2 rounded-xl text-xs font-black border ${
                        billGstPct === pct
                          ? 'bg-emerald-600 border-emerald-400 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      {pct === 0 ? 'No GST' : `${pct}%`}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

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
                  <Wrench className="w-5 h-5 text-sky-300" /> Car &amp; Bike Garage Service Quote Checker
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
                    className="w-full bg-slate-950 border border-slate-800 focus:border-sky-400 rounded-xl px-4 py-3 text-sm text-white outline-none"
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
                    className="w-full bg-slate-950 border border-slate-800 focus:border-sky-400 rounded-xl px-4 py-3 text-sm text-white outline-none"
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
                    className="w-full bg-slate-950 border border-slate-800 focus:border-sky-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {tab === 'gst' && (
            <>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <Percent className="w-5 h-5 text-cyan-300" /> India GST Calculator &amp; Live Fake GSTIN Checker
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Verify CGST/SGST splits AND check whether a supplier&apos;s 15-character GSTIN passes India&apos;s Mod-36 checksum test.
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
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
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

                {/* Live 15-Digit Fake GSTIN Mod-36 Checker */}
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <label className="block text-xs font-bold text-cyan-300">
                    Bonus: Verify Supplier 15-Digit GSTIN (Spot Fake Tax Bills)
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    value={gstinInput}
                    onChange={(e) => setGstinInput(e.target.value.toUpperCase())}
                    placeholder="Enter 15-char GSTIN e.g. 29AABCS1429B1ZQ"
                    className="w-full bg-slate-950 border border-cyan-500/40 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm font-mono uppercase text-white outline-none"
                  />
                  {gstinCheck && (
                    <div
                      className={`rounded-xl p-3 border text-xs ${
                        gstinCheck.checksumValid
                          ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-200'
                          : 'bg-rose-950/50 border-rose-500/50 text-rose-200'
                      }`}
                    >
                      <p className="font-black flex items-center gap-1.5">
                        {gstinCheck.checksumValid ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-rose-400" />
                        )}
                        {gstinCheck.checksumValid
                          ? `Valid Indian GSTIN — State: ${gstinCheck.stateName} (${gstinCheck.stateCode})`
                          : 'Invalid / Possibly Fake GSTIN (Failed Mod-36 Checksum)'}
                      </p>
                      {gstinCheck.checksumValid && (
                        <p className="text-[11px] text-slate-300 mt-1 font-mono">
                          Embedded PAN: {gstinCheck.pan} • Check Digit: Verified
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {tab === 'electricity' && (
            <>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-violet-300" /> India Electricity &amp; AC Power Cost Calculator
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Find out how much your 1.5 Ton AC, geyser, fridge, or total monthly kWh units cost in Rupees.
                </p>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setElecMode('appliance')}
                    className={`py-2.5 rounded-xl text-xs font-bold border ${
                      elecMode === 'appliance'
                        ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    AC / Appliance Cost
                  </button>
                  <button
                    type="button"
                    onClick={() => setElecMode('units')}
                    className={`py-2.5 rounded-xl text-xs font-bold border ${
                      elecMode === 'units'
                        ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Total Meter Units (kWh)
                  </button>
                </div>

                {elecMode === 'appliance' ? (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {APPLIANCE_PRESETS.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => {
                            setApplianceWatts(p.watts);
                            setHoursPerDay(p.hours);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-violet-200"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Power (Watts)</label>
                        <input
                          type="number"
                          min="1"
                          value={applianceWatts}
                          onChange={(e) => setApplianceWatts(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-violet-400 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Hours / Day</label>
                        <input
                          type="number"
                          min="0.5"
                          max="24"
                          step="0.5"
                          value={hoursPerDay}
                          onChange={(e) => setHoursPerDay(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-violet-400 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">State Rate (₹/unit)</label>
                        <input
                          type="number"
                          min="1"
                          step="0.5"
                          value={unitRateInr}
                          onChange={(e) => setUnitRateInr(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 focus:border-violet-400 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Monthly Meter Units (kWh)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={monthlyUnitsInput}
                        onChange={(e) => setMonthlyUnitsInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-violet-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Avg Tariff Rate (₹ / Unit)
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="0.5"
                        value={unitRateInr}
                        onChange={(e) => setUnitRateInr(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-violet-400 rounded-xl px-4 py-3 text-sm font-mono text-white outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        {/* Live Result & Viral WhatsApp Share Panel */}
        <aside className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/50 border border-emerald-500/40 rounded-3xl p-6 space-y-5 tabular-nums">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <Calculator className="w-4 h-4" />{' '}
              {tab === 'billmaker' ? 'Live Receipt Preview' : 'Instant Fair-Price Result'}
            </span>
            <span className="text-[11px] text-slate-400 font-semibold">100% Free</span>
          </div>

          {tab === 'billmaker' && (
            <div className="space-y-3">
              <div className="bg-white text-slate-900 rounded-2xl p-4 space-y-2 text-xs shadow-lg">
                <div className="border-b border-slate-200 pb-2">
                  <p className="text-sm font-black text-emerald-700">
                    {shopName.trim() || 'Local Shop'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {[shopCity.trim(), shopPhone.trim()].filter(Boolean).join(' • ') || 'Cash Memo'} •{' '}
                    {billResult.billDate}
                  </p>
                  <p className="text-[11px] text-slate-700 font-semibold mt-0.5">
                    Bill To: {customerName.trim() || 'Walk-in Customer'}
                  </p>
                </div>
                <div className="space-y-1">
                  {billResult.rows
                    .filter((r) => r.name.trim() && r.lineTotal > 0)
                    .map((r) => (
                      <div key={r.id} className="flex justify-between gap-2">
                        <span className="truncate">
                          {r.name} ({r.q}×₹{r.r})
                        </span>
                        <span className="font-bold shrink-0">
                          ₹{r.lineTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                </div>
                <div className="border-t border-slate-200 pt-2 space-y-0.5">
                  {billGstPct > 0 && (
                    <div className="flex justify-between text-slate-500">
                      <span>GST ({billGstPct}%)</span>
                      <span>₹{billResult.gstAmt.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-black text-emerald-700">
                    <span>TOTAL</span>
                    <span>₹{billResult.grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 text-center pt-1 border-t border-slate-100">
                  Made free on nearme-india.org/tools/free-bill-maker
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadBillPng}
                  className="py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-4 h-4" /> Save Bill PNG
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(formattedBillReceipt);
                      setCopiedBill(true);
                      setTimeout(() => setCopiedBill(false), 2000);
                    } catch {
                      // Clipboard unavailable
                    }
                  }}
                  className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" /> {copiedBill ? 'Copied!' : 'Copy Bill Text'}
                </button>
              </div>
            </div>
          )}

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

          {tab === 'electricity' && (
            <div className="bg-violet-950/35 border border-violet-500/45 rounded-2xl p-4 space-y-2 text-xs">
              <p className="text-violet-200 font-bold">Estimated Monthly Electricity Cost</p>
              <p className="text-3xl font-black text-emerald-300">
                ₹{electricityResult.monthlyCost.toLocaleString('en-IN')}
                <span className="text-xs text-slate-300 font-semibold"> / month</span>
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-violet-500/20 text-[11px] text-slate-300">
                <div>
                  Daily: <strong className="text-white">₹{electricityResult.dailyCost}</strong> ({electricityResult.dailyUnits} u)
                </div>
                <div>
                  Monthly Units: <strong className="text-white">{electricityResult.monthlyUnits} kWh</strong>
                </div>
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
              <MessageCircle className="w-4 h-4" />{' '}
              {tab === 'billmaker' ? 'Send Customer Bill on WhatsApp' : 'Share Result on WhatsApp'}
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
            100% browser-side free tool. Zero login or hidden fees.
          </p>
        </aside>
      </div>
    </div>
  );
}
