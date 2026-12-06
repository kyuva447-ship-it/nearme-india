export type FreeToolId = 'gold' | 'hospital' | 'garage' | 'gst' | 'electricity' | 'billmaker';

export interface FreeToolDefinition {
  id: FreeToolId;
  slug: string;
  shortLabel: string;
  badge: string;
  title: string;
  seoTitle: string;
  description: string;
  headline: string;
  subheadline: string;
  keywords: string[];
  accentColor: string;
  ogAccentHex: string;
  ogBadge: string;
  faqs: Array<{ question: string; answer: string }>;
}

export const FREE_TOOLS: FreeToolDefinition[] = [
  {
    id: 'billmaker',
    slug: 'free-bill-maker',
    shortLabel: 'Free Shop Bill Maker',
    badge: 'No GST Needed',
    title: 'Free Shop Bill & WhatsApp Receipt Maker',
    seoTitle: 'Free Indian Shop Bill Maker Online (No GST Needed — WhatsApp & PDF Receipt)',
    description:
      'Create a clean Indian shop bill or Kachha/Pakka cash receipt in 15 seconds on your phone — no GST or login required. Share directly on WhatsApp or print PDF free.',
    headline: 'Free Indian Shop Bill & Receipt Maker (No GST Needed)',
    subheadline:
      'Make a clean itemized bill for your customer in 15 seconds on mobile. Send directly on WhatsApp or print/save PDF — 100% free forever.',
    keywords: [
      'free bill maker online India',
      'kachha bill maker WhatsApp',
      'shop bill format without GST India',
      'free cash memo generator India',
      'mobile invoice maker for small shop',
    ],
    accentColor: 'emerald',
    ogAccentHex: '#10b981',
    ogBadge: 'FREE SHOP BILL MAKER • NO GST NEEDED',
    faqs: [
      {
        question: 'Can small Indian shops without GST create bills using this tool?',
        answer:
          'Yes. Any kirana shop, tailor, mechanic, electrician, clinic, salon, or freelancer can generate a clean itemized Cash Memo / Bill without a GSTIN and send it directly to the customer on WhatsApp.',
      },
      {
        question: 'Is this online shop bill maker really 100% free with no login?',
        answer:
          'Yes. Everything runs instantly inside your browser on Android, iPhone, or PC with zero login, zero watermark fee, and unlimited bills.',
      },
    ],
  },
  {
    id: 'gold',
    slug: 'gold-making-charges-calculator',
    shortLabel: 'Gold Making Checker',
    badge: '22K / 18K + 3% GST',
    title: 'Gold Making Charges & 3% GST Calculator',
    seoTitle: '22K Gold Making Charges & 3% GST Calculator India — Spot Jewellery Overcharges',
    description:
      'Free Indian gold jewellery bill calculator. Check 22K/18K gold price, making charges %, wastage, and 3% GST in seconds to see if your jeweller is overcharging you.',
    headline: '22K / 18K Gold Making Charges & 3% GST Calculator (India)',
    subheadline:
      'Enter gold weight, today’s gram rate, and jeweller making % to see your exact final bill and how much you can negotiate off.',
    keywords: [
      'gold making charges calculator India',
      '22k gold jewellery bill calculator with 3% GST',
      'how to calculate gold making charges in India',
      'fair gold making charges percentage India',
      'jewellery wastage and making charge checker',
    ],
    accentColor: 'amber',
    ogAccentHex: '#f59e0b',
    ogBadge: '22K GOLD MAKING + 3% GST CHECKER',
    faqs: [
      {
        question: 'What is a fair gold making charge percentage in India?',
        answer:
          'For standard machine-made 22K gold chains, bangles, and rings in India, fair making charges range between 8% and 12%. Charges of 16%–24% can usually be negotiated down significantly.',
      },
      {
        question: 'How is 3% GST calculated on gold jewellery bills in India?',
        answer:
          'In India, 3% GST applies to the sum of pure gold value plus making charges (and stone/hallmark charges if bundled).',
      },
    ],
  },
  {
    id: 'gst',
    slug: 'gst-and-gstin-checker',
    shortLabel: 'GST & Fake GSTIN Check',
    badge: 'Live Mod-36 Check',
    title: 'India GST Calculator + Fake GSTIN Checker',
    seoTitle: 'India GST Calculator (CGST/SGST) & Free Fake GSTIN Number Checker Online',
    description:
      'Calculate 3%, 5%, 12%, 18%, or 28% CGST/SGST (Add or Remove GST) AND verify any 15-digit Indian GSTIN using live Mod-36 checksum & State Code validation free.',
    headline: 'India GST Calculator (CGST/SGST) & Live GSTIN Number Verifier',
    subheadline:
      'Check Add/Remove GST slabs instantly and test any 15-digit supplier GSTIN to catch fake or mistyped tax invoices before paying.',
    keywords: [
      'GST calculator India CGST SGST',
      'reverse GST calculator India',
      'check fake GSTIN number online free',
      'verify 15 digit GST number India',
      'GSTIN state code and checksum verifier',
    ],
    accentColor: 'cyan',
    ogAccentHex: '#06b6d4',
    ogBadge: 'INDIA GST + FAKE GSTIN CHECKER',
    faqs: [
      {
        question: 'How can I catch a fake GSTIN number on an Indian shop bill?',
        answer:
          'Every genuine 15-character Indian GSTIN encodes the 2-digit State Code, 10-character PAN, entity number, Z, and a mathematical Mod-36 check digit at position 15. If the checksum fails, the GSTIN is invalid or fabricated.',
      },
      {
        question: 'How do I remove GST from an inclusive invoice amount?',
        answer:
          'Select "Remove GST (Inclusive Bill)" above, enter the final total, and choose the slab (3%, 5%, 12%, 18%, or 28%) to see exact Base Value, CGST, and SGST.',
      },
    ],
  },
  {
    id: 'hospital',
    slug: 'hospital-bill-checker',
    shortLabel: 'Hospital Bill Checker',
    badge: 'CGHS & NPPA Check',
    title: 'Hospital Bill Overcharge Estimator (India)',
    seoTitle: 'Hospital Bill Overcharge Calculator India — Estimate Hidden Markups & CGHS Savings',
    description:
      'Check if your Indian private hospital or ICU bill has inflated consumables, pharmacy markups, or duplicate room charges. Estimate negotiable savings free in 10 seconds.',
    headline: 'Indian Hospital Bill Overcharge & Consumables Estimator',
    subheadline:
      'Estimate how much of your private hospital discharge bill may be negotiable consumables, pharmacy markups, or duplicate ward charges.',
    keywords: [
      'hospital bill overcharge calculator India',
      'check hospital bill online India',
      'CGHS rate hospital bill comparison',
      'private hospital bill negotiation India',
      'ICU bill audit free India',
    ],
    accentColor: 'rose',
    ogAccentHex: '#f43f5e',
    ogBadge: 'HOSPITAL BILL OVERCHARGE ESTIMATOR',
    faqs: [
      {
        question: 'Can patients question an Indian private hospital bill before paying?',
        answer:
          'Yes. Under Indian patient rights guidelines and IRDAI rules, families can ask for a full itemized bill and dispute duplicate billing, non-payable consumables, or over-MRP stents and syringes before final settlement.',
      },
      {
        question: 'How do I audit a full 10 to 500-page discharge PDF line by line?',
        answer:
          'After checking your quick estimate here, upload your PDF or bill photos on nearme-india.org/#auditor to flag specific overcharged line items and generate a polite billing desk query sheet.',
      },
    ],
  },
  {
    id: 'garage',
    slug: 'car-service-cost-calculator',
    shortLabel: 'Car & Bike Service Check',
    badge: 'Beat Garage Overcharge',
    title: 'Car & Bike Service Cost Estimator (India)',
    seoTitle: 'Car & Bike Service Cost Calculator India — Check Fair Garage & Dealer Quotes',
    description:
      'Check fair Indian service prices for Bikes, Hatchbacks, Sedans & SUVs before approving a dealership or workshop job card. Spot unnecessary garage add-ons instantly.',
    headline: 'Car & Bike Service Cost Estimator — Beat Garage Overcharging',
    subheadline:
      'Compare any workshop or authorized dealer quote against fair Indian multi-brand garage benchmarks before approving the job card.',
    keywords: [
      'car service cost calculator India',
      'bike service charges fair price India',
      'garage overcharging checklist India',
      'car AC gas refill cost India',
      'hatchback SUV periodic service cost India',
    ],
    accentColor: 'sky',
    ogAccentHex: '#0ea5e9',
    ogBadge: 'CAR & BIKE FAIR SERVICE CHECKER',
    faqs: [
      {
        question: 'Why are authorized service center quotes 40%–70% higher than fair rates?',
        answer:
          'Dealership job cards often bundle optional add-ons like engine flush, interior sanitizing, throttle body sprays, or early brake pad replacements that are not required in routine periodic servicing.',
      },
      {
        question: 'What is a fair periodic oil + filter service cost for a hatchback in India?',
        answer:
          'For popular Indian hatchbacks (Swift, Baleno, i20, Tiago), a genuine engine oil + oil/air filter periodic service typically costs ₹3,200 to ₹5,200.',
      },
    ],
  },
  {
    id: 'electricity',
    slug: 'electricity-bill-calculator',
    shortLabel: 'Electricity & AC Bill Calc',
    badge: 'Units to ₹ Estimate',
    title: 'India Electricity Bill & AC Power Cost Calculator',
    seoTitle: 'India Electricity Bill & AC Power Cost Calculator — Units (kWh) to Monthly Rupees',
    description:
      'Calculate your monthly Indian home or shop electricity bill from units consumed OR check how much a 1.5 Ton AC, geyser, fridge, or motor costs per month in Rupees.',
    headline: 'India Electricity Bill & AC Power Cost Calculator (Units to ₹)',
    subheadline:
      'Check how much your 1.5 Ton AC, cooler, geyser, or shop appliances add to your monthly electricity bill — and catch faulty meter spikes.',
    keywords: [
      'electricity bill calculator India',
      '1.5 ton AC electricity cost per hour India',
      'kWh units to rupees calculator India',
      'home power bill estimator India',
      'check high electricity bill India',
    ],
    accentColor: 'violet',
    ogAccentHex: '#8b5cf6',
    ogBadge: 'INDIA ELECTRICITY & AC COST CALC',
    faqs: [
      {
        question: 'How many units does a 1.5 Ton Inverter AC consume in 8 hours?',
        answer:
          'A modern 3-star or 5-star 1.5 Ton Inverter AC set at 24°C–26°C typically averages 0.9 to 1.3 units (kWh) per hour — about 7.5 to 10.5 units for an 8-hour night.',
      },
      {
        question: 'Why did my home or shop electricity bill suddenly jump this month?',
        answer:
          'Common causes include higher summer AC runtime pushing you into a steeper state tariff slab (₹8–₹11/unit), leaky geyser thermostats, old fridge compressors, or meter reading errors.',
      },
    ],
  },
];

export function getFreeToolBySlug(slug: string): FreeToolDefinition | undefined {
  return FREE_TOOLS.find((t) => t.slug === slug);
}
