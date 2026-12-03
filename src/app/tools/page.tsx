import type { Metadata } from 'next';
import Link from 'next/link';
import { Calculator, ArrowRight, ShieldCheck } from 'lucide-react';
import FreeCalculatorsSuite from '@/components/FreeCalculatorsSuite';
import ViralShareBar from '@/components/ViralShareBar';

const canonical = 'https://www.nearme-india.org/tools';

export const metadata: Metadata = {
  title: 'Free India Bill Checkers — Gold Making, Hospital, Garage & GST Calculator',
  description:
    'Free instant Indian calculators to check gold jewellery making charges, estimate hospital bill overcharges, compare car/bike garage quotes, and calculate CGST/SGST before paying.',
  alternates: { canonical },
  openGraph: {
    title: 'Free India Bill & Fair-Rate Calculators | NearMe India',
    description:
      'Spot gold making overcharges, hospital bill markups, garage quote inflation, and GST errors in seconds — 100% free with no login.',
    url: canonical,
    siteName: 'NearMe India',
    type: 'website',
  },
};

export default function FreeToolsPage() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'NearMe India Free Bill & Fair-Rate Calculators',
      url: canonical,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
      description:
        'Free Indian utility suite to check gold jewellery making charges, hospital bill overcharges, car/bike garage service estimates, and CGST/SGST.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is a fair gold making charge percentage in India?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'For standard machine-made 22K gold jewellery in India, fair making charges range between 8% and 12%. Charges above 14%–20% can usually be negotiated down significantly.',
          },
        },
        {
          '@type': 'Question',
          name: 'How can I check if my Indian hospital or car garage bill is overcharged?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Use our free calculators on nearme-india.org/tools for an instant estimate, or upload your actual 1–500+ page bill PDF or photos on nearme-india.org/#auditor for a line-by-line overcharge audit.',
          },
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white py-10 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="max-w-6xl mx-auto space-y-8">
        <section className="text-center max-w-3xl mx-auto space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-400 flex items-center justify-center gap-1.5">
            <Calculator className="w-4 h-4" /> 100% Free Indian Money-Saving Tools
          </p>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Check Fair Prices Before You Pay Any Indian Bill
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Instantly check Gold Jewellery making charges, Hospital bill overcharges, Car/Bike garage estimates, and CGST/SGST splits — zero login required.
          </p>
        </section>

        <FreeCalculatorsSuite />

        <ViralShareBar
          title="Free India Bill & Fair-Rate Calculators (Gold, Hospital, Garage & GST) — NearMe India"
          url={canonical}
          summary="Check if you are being overcharged on gold making charges, hospital bills, car service quotes, or GST in 10 seconds — 100% free."
          heading="Help Friends & Family Save Money — Share This Free Tool"
        />

        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Have an actual PDF or photo of your bill?
            </p>
            <h2 className="text-base sm:text-lg font-black text-white">
              Audit 1–500+ Page Hospital, Garage, Pharmacy or B2B Bills Line-by-Line
            </h2>
          </div>
          <Link
            href="/#auditor"
            className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black whitespace-nowrap flex items-center justify-center gap-2 transition-colors"
          >
            Open Full Bill Auditor <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}
