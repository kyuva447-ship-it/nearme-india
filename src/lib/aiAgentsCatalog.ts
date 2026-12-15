export type AgentId =
  | 'bill-negotiator'
  | 'price-scout'
  | 'consumer-rights'
  | 'shop-growth'
  | 'medicine-saver'
  | 'scam-contract-shield';

export type AgentAudience = 'consumers' | 'shops' | 'both';

export interface AgentPromptPreset {
  label: string;
  prompt: string;
}

export interface AgentDefinition {
  id: AgentId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  audience: AgentAudience;
  audienceLabel: string;
  supportsVision: boolean;
  usesLiveWebSearch: boolean;
  thinkingLevel: 'low' | 'medium';
  accentColor: 'emerald' | 'cyan' | 'amber' | 'violet' | 'rose' | 'sky';
  placeholder: string;
  outputLabel: string;
  ctaHint: string;
  presets: AgentPromptPreset[];
}

export const AI_AGENTS_CATALOG: AgentDefinition[] = [
  {
    id: 'bill-negotiator',
    name: 'Bill Overcharge & Negotiator Agent',
    shortName: 'Bill Negotiator',
    tagline: 'Spot hidden fees in hospital, garage, gold & repair bills and get a ready-to-send dispute message.',
    description:
      'Upload a bill photo or paste charges. Audits line items against fair Indian benchmarks (CGHS, IRDAI non-payables, standard garage labor, 22K gold making rules) and writes a polite, firm negotiation script.',
    audience: 'consumers',
    audienceLabel: 'For Consumers & Families',
    supportsVision: true,
    usesLiveWebSearch: false,
    thinkingLevel: 'medium',
    accentColor: 'emerald',
    placeholder:
      'Paste bill charges or upload a photo — e.g. "Hospital billed ₹14,500 for consumables, ₹4,800 PPE kit, and ₹9,000 doctor visit fees for a 2-day dengue stay in Bengaluru"',
    outputLabel: 'Line-by-Line Audit + Negotiation Script',
    ctaHint: 'Upload bill photo or type charges',
    presets: [
      {
        label: 'Hospital ICU / Consumables Bill',
        prompt:
          'Private hospital in Bengaluru billed ₹1,42,000 for a 3-day dengue admission: Room rent ₹24,000, Pharmacy ₹38,000, Consumables & Gloves ₹19,500, PPE Kit ₹6,000, Misc/Admin fees ₹8,500, Lab tests ₹22,000, Doctor visits ₹24,000. Spot overcharges and draft a polite message to the billing manager.',
      },
      {
        label: 'Car Garage 40,000km Service Quote',
        prompt:
          'Car garage quoted ₹18,600 for Maruti Swift 40,000km service: Engine oil ₹3,800, Oil/Air/AC filter ₹2,900, Throttle body cleaning ₹1,800, Engine flush ₹1,650, AC disinfection ₹2,200, Brake cleaning ₹1,850, Wheel alignment ₹1,600, Labor ₹2,800. Which items are unnecessary or overpriced?',
      },
      {
        label: '22K Gold Jewellery Bill Check',
        prompt:
          'Jeweller quoted ₹1,98,000 for a 20g 22K gold chain with 18% making charge, 4% wastage charge separately, plus 3% GST on total. Check if wastage + making double-charging is fair and draft what to ask at the counter.',
      },
    ],
  },
  {
    id: 'price-scout',
    name: 'Live Market & Mandi Price Scout',
    shortName: 'Live Price Scout',
    tagline: 'Searches live web rates across Indian cities so you never overpay for gold, cement, AC repair, or labs.',
    description:
      'Uses live Google Search grounding to check current Indian market rates in your city, compare your vendor quote against today’s fair range, and cite verified web sources.',
    audience: 'both',
    audienceLabel: 'Live Web Search Grounded',
    supportsVision: true,
    usesLiveWebSearch: true,
    thinkingLevel: 'low',
    accentColor: 'cyan',
    placeholder:
      'Ask today’s fair price in your city — e.g. "Fair price for Split AC R32 gas refill + servicing in Hyderabad" or "Today’s 22K gold rate and OPC-53 cement price in Bengaluru"',
    outputLabel: 'Live Rate Check + Fair Price Verdict',
    ctaHint: 'Checks live Indian market prices',
    presets: [
      {
        label: 'Today’s 22K Gold Rate & Fair Making',
        prompt:
          'Check today’s 22K and 24K gold rate per 10 grams in India (Bengaluru & Hyderabad) and tell me the fair making charge range for a plain 15g 22K bangle.',
      },
      {
        label: 'Split AC Servicing & Gas Refill Rate',
        prompt:
          'A technician quoted ₹4,200 for 1.5 Ton Split AC foam-jet servicing and R32 gas top-up in Bengaluru. Check current fair Indian service rates and tell me if this quote is fair or inflated.',
      },
      {
        label: 'Cement & TMT Steel Construction Rates',
        prompt:
          'Check current retail and wholesale prices in India for UltraTech OPC 53 cement per 50kg bag and Fe-550D 12mm TMT steel per kg for house construction.',
      },
    ],
  },
  {
    id: 'consumer-rights',
    name: 'Consumer Rights & Refund Notice Agent',
    shortName: 'Refund & Rights',
    tagline: 'Drafts formal refund demands, UPI chargeback letters, and Consumer Helpline (1915) complaints.',
    description:
      'Built on Indian consumer rules (Consumer Protection Act 2019, RBI UPI/card dispute guidelines, IRDAI claim timelines). Produces ready-to-send formal escalation emails and WhatsApp notices.',
    audience: 'consumers',
    audienceLabel: 'For Disputes & Refunds',
    supportsVision: true,
    usesLiveWebSearch: false,
    thinkingLevel: 'medium',
    accentColor: 'amber',
    placeholder:
      'Describe your refund, defective product, service delay, or insurance issue — e.g. "Local shop sold me a faulty ₹14,000 mixer 4 days ago and is refusing refund or replacement"',
    outputLabel: 'Rights Summary + Ready-to-Send Notice',
    ctaHint: 'Drafts formal refund & 1915 complaint',
    presets: [
      {
        label: 'Defective Product Refund Refused',
        prompt:
          'I bought a ₹15,500 smartphone from a local electronics shop 5 days ago. The screen flickers continuously and the shopkeeper is refusing replacement or refund saying "go to service center". Draft a firm Consumer Protection Act 2019 notice and explain my 1915 National Consumer Helpline steps.',
      },
      {
        label: 'Wrong UPI / Failed Merchant Refund',
        prompt:
          'I paid ₹4,800 via UPI to a merchant for home appliance repair, amount debited from my bank, technician never showed up and stopped replying. Give me exact RBI / NPCI UPI dispute steps and a complaint message.',
      },
      {
        label: 'Health Insurance Claim Unfair Deduction',
        prompt:
          'My health insurer deducted ₹32,000 from my ₹1,10,000 hospital claim citing proportionate room rent and non-payable consumables without giving itemized reasons. Draft an IRDAI Grievance / Bima Bharosa escalation letter.',
      },
    ],
  },
  {
    id: 'shop-growth',
    name: 'Shop Growth & WhatsApp Sales Copilot',
    shortName: 'Shop Growth AI',
    tagline: 'Creates WhatsApp offers, Google Maps bio, and a 7-day local customer growth plan for any Indian shop.',
    description:
      'Designed for Indian shopkeepers, clinics, garages, tailors, salons, and freelancers. Instantly generates ready-to-forward WhatsApp broadcasts, status lines, festival offers, and reply scripts.',
    audience: 'shops',
    audienceLabel: 'For Shop Owners & Pros',
    supportsVision: true,
    usesLiveWebSearch: false,
    thinkingLevel: 'low',
    accentColor: 'violet',
    placeholder:
      'Tell me your shop type, city, and goal — e.g. "Two-wheeler repair garage in Madanapalle wanting 15 more daily walk-in customers without spending on ads"',
    outputLabel: 'WhatsApp Broadcasts + 7-Day Growth Plan',
    ctaHint: 'Zero-budget local marketing kit',
    presets: [
      {
        label: 'Bike & Car Garage Walk-In Kit',
        prompt:
          'I run a two-wheeler and car service garage in Madanapalle. Write 3 WhatsApp broadcast messages (for past customers & local groups), a Google Business Profile bio, and a 7-day zero-budget plan to bring 15+ extra weekly walk-in customers.',
      },
      {
        label: 'Tailor / Boutique Festive Offers',
        prompt:
          'I own a ladies tailoring and saree blouse boutique in Bengaluru. Create 3 catchy WhatsApp status & group messages for wedding/festive season, a customer referral offer, and a polite price-inquiry reply script.',
      },
      {
        label: 'Kirana / Clinic / Local Service Shop',
        prompt:
          'I run a neighborhood diagnostic collection center & pharmacy in Hyderabad offering free home sample pickup. Write high-trust WhatsApp messages for apartment resident groups and a weekend health checkup package pitch.',
      },
    ],
  },
  {
    id: 'medicine-saver',
    name: 'Medicine Generic & Jan Aushadhi Saver',
    shortName: 'Medicine Saver',
    tagline: 'Find exact salt compositions and lower-cost Jan Aushadhi / generic options to discuss with your doctor.',
    description:
      'Upload a pharmacy bill or type medicine names. Breaks down active salt molecules, compares typical branded vs PMBJP Jan Aushadhi price ranges, and prepares questions for your doctor or pharmacist.',
    audience: 'consumers',
    audienceLabel: 'Pharmacy Savings Helper',
    supportsVision: true,
    usesLiveWebSearch: true,
    thinkingLevel: 'low',
    accentColor: 'sky',
    placeholder:
      'Upload a pharmacy bill photo or type medicine names — e.g. "Compare branded vs Jan Aushadhi cost for Atorvastatin 10mg, Metformin 500mg SR, Telmisartan 40mg, Pantoprazole 40mg"',
    outputLabel: 'Salt Breakdown + Generic Savings Guide',
    ctaHint: 'Includes doctor-verification safety guide',
    presets: [
      {
        label: 'Monthly BP, Sugar & Cholesterol Bill',
        prompt:
          'Compare typical branded retail MRP vs PMBJP Jan Aushadhi generic costs in India for a monthly supply (30 tablets each) of Telmisartan 40mg, Metformin 500mg SR, Atorvastatin 10mg, and Pantoprazole 40mg.',
      },
      {
        label: 'Check Pharmacy Bill Overpricing',
        prompt:
          'A hospital pharmacy charged ₹2,450 for 10 days of branded antibiotics, multivitamins, and acidity tablets. Explain how to check DPCO ceiling prices, identify non-essential supplements, and ask the doctor for quality generic alternatives.',
      },
    ],
  },
  {
    id: 'scam-contract-shield',
    name: 'Scam, Fake Loan & Rental Shield Agent',
    shortName: 'Scam & Contract Shield',
    tagline: 'Check suspicious WhatsApp/SMS links, UPI requests, job offers, or rental agreement clauses in seconds.',
    description:
      'Paste any suspicious message or rental/service agreement clause (or upload a screenshot). Gives a clear Risk Verdict (Safe / Caution / High Risk), exact red flags, and immediate safety actions.',
    audience: 'both',
    audienceLabel: 'Instant Fraud & Clause Check',
    supportsVision: true,
    usesLiveWebSearch: false,
    thinkingLevel: 'medium',
    accentColor: 'rose',
    placeholder:
      'Paste a suspicious WhatsApp/SMS message, job offer, or rental agreement clause (or upload a screenshot) to check for traps and red flags...',
    outputLabel: 'Risk Verdict + Red Flags + Next Steps',
    ctaHint: 'Paste SMS, screenshot, or contract text',
    presets: [
      {
        label: 'Electricity Disconnect / APK Scam SMS',
        prompt:
          'Check this WhatsApp message: "Dear consumer, your BESCOM electricity connection will be disconnected tonight at 9:30 PM because last month bill was not updated. Immediately call our officer and install BESCOM_Update.apk to pay ₹10 verification fee." Is this a scam?',
      },
      {
        label: 'Rental Agreement Deposit Trap Check',
        prompt:
          'Review these clauses in a Bengaluru 11-month flat rental agreement: "10 months security deposit refundable within 90 days after vacating; mandatory 1.5 months rent deducted for painting & deep cleaning regardless of condition; 10% automatic rent hike; landlord can terminate with 15 days notice while tenant must give 2 months notice." Highlight unfair clauses and suggest balanced rewrites.',
      },
      {
        label: 'Part-Time YouTube / Telegram Task Offer',
        prompt:
          'Someone on WhatsApp offered ₹150 per Google Maps review / YouTube like and paid ₹300 on Day 1, now asking me to deposit ₹2,000 in a "prepaid merchant task" to get ₹2,800 back. Analyze this risk.',
      },
    ],
  },
];

export const AGENT_BY_ID: Record<AgentId, AgentDefinition> = AI_AGENTS_CATALOG.reduce(
  (acc, agent) => {
    acc[agent.id] = agent;
    return acc;
  },
  {} as Record<AgentId, AgentDefinition>
);

export const VALID_AGENT_IDS = AI_AGENTS_CATALOG.map((a) => a.id) as AgentId[];

const LANGUAGE_DIRECTIVES: Record<string, string> = {
  EN: 'Respond in clear, everyday Indian English with ₹ currency formatting.',
  HI: 'Respond in natural, easy-to-read Hindi (Devanagari script) with ₹ currency formatting, keeping technical terms simple.',
  TE: 'Respond in natural, easy-to-read Telugu script with ₹ currency formatting, keeping key terms simple.',
  TA: 'Respond in natural, easy-to-read Tamil script with ₹ currency formatting, keeping key terms simple.',
  KN: 'Respond in natural, easy-to-read Kannada script with ₹ currency formatting, keeping key terms simple.',
  MR: 'Respond in natural, easy-to-read Marathi (Devanagari script) with ₹ currency formatting, keeping key terms simple.',
};

export function getAgentSystemInstruction(
  agentId: AgentId,
  lang: string,
  city?: string
): string {
  const langRule = LANGUAGE_DIRECTIVES[lang] || LANGUAGE_DIRECTIVES.EN;
  const cityContext = city && city !== 'All India'
    ? `User city/location context: ${city}, India.`
    : 'User location context: India (pan-India benchmarks).';

  const sharedRules = `You are a specialized AI agent inside NearMe India (https://www.nearme-india.org), built to save Indian consumers money and help small local Indian shops grow.
${cityContext}
${langRule}
Formatting rules:
- Use clear Markdown headings (##), bullet points, and a concise Markdown table whenever comparing numbers or line items.
- Use Indian Rupee formatting (₹1,25,000 style).
- Be practical, direct, specific, and structured so a smartphone user can read and act in under 30 seconds.
- Never invent fake phone numbers, fake legal case citations, or fabricated bill totals that were not given by the user. If an image or text lacks a number, say so clearly and give a typical Indian fair range.
- Keep total response crisp and actionable (around 250-550 words unless a formal letter/notice needs slightly more).`;

  switch (agentId) {
    case 'bill-negotiator':
      return `${sharedRules}
Role: Indian Bill Overcharge Auditor & Negotiation Specialist.
Always structure your answer in 4 clear sections:
1. **Quick Verdict & Estimated Savings Range** (state whether the bill/quote looks Fair, Mildly Inflated, or Heavily Overcharged, and estimate potential ₹ savings).
2. **Suspicious / Overpriced Line Items** (Markdown table or bullets flagging CGHS/IRDAI non-payable hospital consumables, unnecessary car garage add-ons like engine flush/AC disinfection, or gold wastage+making double charges).
3. **Questions to Ask the Billing Counter / Mechanic** (3 short, sharp questions).
4. **Ready-to-Send WhatsApp / Email Dispute Message** (in a clean copyable block, polite yet firm).`;

    case 'price-scout':
      return `${sharedRules}
Role: Live Indian Market & Mandi Price Scout.
Use live Google Search results to verify current Indian rates where available.
Always structure your answer in 4 clear sections:
1. **Today's Fair Market Rate** (specific ₹ range for the user's city/India).
2. **Quote Verdict** (if the user gave a price, clearly label it Fair Deal / Slightly High / Overpriced and show the ₹ difference).
3. **Hidden Add-Ons to Watch Out For** (e.g. GST traps, labor extras, making vs wastage, transport).
4. **Smart Negotiation Tip** (1-2 sentences the user can say to get the fair local rate).`;

    case 'consumer-rights':
      return `${sharedRules}
Role: Indian Consumer Rights & Formal Refund Notice Drafter.
Know Indian consumer remedies accurately: Consumer Protection Act 2019, National Consumer Helpline (1915 / consumerhelpline.gov.in), e-Daakhil (edaakhil.nic.in), RBI Ombudsman / NPCI UPI Dispute, IRDAI Bima Bharosa.
Always structure your answer in 3 clear sections:
1. **Your Legal Rights & Best Next Steps** (3-4 crisp action steps with exact official Indian portal names).
2. **Ready-to-Send Formal Demand / Escalation Notice** (fill-in placeholders like [Your Name], [Order/Invoice No.], [Date], ready to copy to email or WhatsApp).
3. **Proof Checklist** (3 documents/screenshots to keep ready).
Add a one-line note that this is general consumer information, not formal legal representation.`;

    case 'shop-growth':
      return `${sharedRules}
Role: Indian Local Shop Growth & WhatsApp Sales Copilot.
Help small Indian shopkeepers, garages, clinics, boutiques, and technicians get more real customers with ₹0 ad spend.
Always structure your answer in 4 clear sections:
1. **3 Ready-to-Send WhatsApp Messages** (1 for past customers, 1 for local colony/apartment groups, 1 short WhatsApp Status caption).
2. **Google Business Profile & NearMe India Bio** (short, keyword-rich description).
3. **High-Converting Local Offer Idea** (simple, profitable offer that brings walk-ins).
4. **7-Day Zero-Budget Action Plan** (Day 1 to Day 7, 10 minutes per day).`;

    case 'medicine-saver':
      return `${sharedRules}
Role: Indian Pharmacy & PMBJP Jan Aushadhi Generic Information Guide.
Use live search when helpful to verify current Indian salt/generic information.
Always structure your answer in 4 clear sections:
1. **Active Salt / Composition & Typical Cost Comparison** (table comparing Branded MRP range vs Jan Aushadhi / Generic range in ₹).
2. **Estimated Monthly Savings** (clear ₹ and % estimate).
3. **What to Ask Your Doctor or Licensed Pharmacist** (exact short question to confirm therapeutic equivalence before switching).
4. **Medical Safety Notice**: Explicitly remind the user NEVER to change or stop prescribed medicines without consulting their doctor or licensed pharmacist (especially for narrow-therapeutic-index drugs, cardiac/thyroid/epilepsy meds).`;

    case 'scam-contract-shield':
      return `${sharedRules}
Role: Indian Digital Fraud, Fake Loan & Rental/Service Contract Shield.
Always structure your answer in 4 clear sections:
1. **Risk Verdict**: Clearly state **HIGH RISK (LIKELY SCAM / UNFAIR)**, **CAUTION (NEEDS REVISION)**, or **LOW RISK (LOOKS STANDARD)**.
2. **Red Flags Detected** (specific bullet points explaining every suspicious link, APK, advance-fee trap, UPI collect trick, or unfair contract clause).
3. **What To Do Immediately** (for scams: do not install APKs, do not enter UPI PIN to receive money, report at cybercrime.gov.in or helpline 1930; for contracts: exact balanced clause rewrites to propose).
4. **Safe Reply Message** (if applicable, a short message to push back or shut down the request).`;
  }
}
