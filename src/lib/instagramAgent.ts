import { getGeminiClient, generateGeminiWithFallback } from '@/lib/gemini';
import { supabaseAdmin } from '@/lib/supabase/server';

export const INSTAGRAM_AGENT_STATE_KEY = 'instagram_agent_state_v1';
const IG_GRAPH_BASE = 'https://graph.facebook.com/v21.0';
const SITE_URL = 'https://www.nearme-india.org';

export interface InstagramSlide {
  slideNumber: 1 | 2 | 3;
  eyebrow: string;
  headline: string;
  highlightStat: string;
  body: string;
  bullets: string[];
  accentHex: string;
}

export interface InstagramReelScript {
  title: string;
  hook0to3s: string;
  scenes: string[];
  hinglishVoiceover: string;
  audioVibe: string;
}

export interface InfluencerPitch {
  niche: string;
  dmText: string;
}

export interface InstagramPostRecord {
  id: string;
  pillar: string;
  cityFocus: string;
  createdAt: string;
  publishedAt?: string;
  status: 'published' | 'queued' | 'error';
  igMediaId?: string;
  igPermalink?: string;
  errorMessage?: string;
  ctaPath: string;
  caption: string;
  hashtags: string;
  slides: [InstagramSlide, InstagramSlide, InstagramSlide];
  reelScript: InstagramReelScript;
  influencerPitches: InfluencerPitch[];
  reelVideoUrl?: string;
  reelStatus?: 'published' | 'ready' | 'error';
  reelMediaId?: string;
  reelPermalink?: string;
  reelError?: string;
}

export interface InstagramAgentState {
  enabled: boolean;
  lastPostSlotIst: string | null;
  lastReelDateIst?: string | null;
  lastRunAt: string | null;
  lastStatusSummary: string;
  totalAutoPublished: number;
  totalReelsPublished?: number;
  totalCommentsReplied: number;
  repliedCommentIds: string[];
  posts: InstagramPostRecord[];
}

interface PillarTemplate {
  id: string;
  topic: string;
  ctaPath: string;
  accentHex: string;
  fallbackSlides: [InstagramSlide, InstagramSlide, InstagramSlide];
  fallbackCaption: string;
  fallbackHashtags: string;
  fallbackReel: InstagramReelScript;
}

const INDIAN_CITIES = [
  'Bengaluru', 'Hyderabad', 'Mumbai', 'Delhi NCR', 'Chennai', 'Pune', 'Kolkata',
  'Jaipur', 'Ahmedabad', 'Surat', 'Lucknow', 'Indore', 'Kochi', 'Coimbatore',
  'Vijayawada', 'Visakhapatnam', 'Tirupati', 'Madanapalle', 'Mysuru', 'Nagpur',
];

const VIRAL_PILLARS: PillarTemplate[] = [
  {
    id: 'gold-making',
    topic: '22K Gold Jewellery Making Charges & 3% GST Overcharging in India',
    ctaPath: '/tools/gold-making-charges-calculator',
    accentHex: '#f59e0b',
    fallbackSlides: [
      {
        slideNumber: 1,
        eyebrow: 'GOLD BUYER ALERT • INDIA',
        headline: 'Paying 18%–22% Gold Making Charges?',
        highlightStat: 'Save ₹12,000+ on 20g Gold',
        body: 'Most Indian buyers never check the real making fee + 3% GST math before paying at the jewellery counter.',
        bullets: ['Fair machine-made 22K making: 8%–12%', 'Always check pure gold weight separately'],
        accentHex: '#f59e0b',
      },
      {
        slideNumber: 2,
        eyebrow: '3-STEP COUNTER CHECK',
        headline: 'Check Your Jewellery Bill in 10 Seconds',
        highlightStat: '8%–12% = Fair Benchmark',
        body: 'Before swiping your card or UPI at any jewellery store, verify these 3 numbers on your phone:',
        bullets: [
          '1. Verify today’s 22K gram rate × exact net gold weight',
          '2. Question any making charge above 12% on standard designs',
          '3. Confirm 3% GST is applied cleanly with valid HUID hallmark',
        ],
        accentHex: '#f59e0b',
      },
      {
        slideNumber: 3,
        eyebrow: '100% FREE TOOL • ZERO LOGIN',
        headline: 'Check Your Gold Bill Free Before Paying',
        highlightStat: 'nearme-india.org/tools',
        body: 'Tap the link in @nearme_india bio to open our Free 22K Gold Making & 3% GST Calculator — share with family before wedding shopping!',
        bullets: ['Works on any phone in 10 seconds', 'Save this post & share with friends'],
        accentHex: '#10b981',
      },
    ],
    fallbackCaption:
      'Buying 22K gold this week? Do NOT pay 18%–24% making charges without checking the fair price first!\n\nOn just 20 grams of gold, negotiating making charges from 20% down to 10% can save you ₹12,000+ instantly.\n\nUse our 100% FREE Gold Making + 3% GST Calculator right now (Link in @nearme_india bio -> nearme-india.org/tools/gold-making-charges-calculator).\n\nComment "GOLD" if you want more Indian money-saving checks!',
    fallbackHashtags:
      '#NearMeIndia #GoldRateIndia #22KGold #GoldJewelleryIndia #SmartIndianBuyer #SaveMoneyIndia #IndianFinanceTips #JewelleryShoppingIndia #PersonalFinanceIndia #MiddleClassIndia #ConsumerRightsIndia #WeddingShoppingIndia',
    fallbackReel: {
      title: 'Stop Overpaying on 22K Gold Making Charges',
      hook0to3s: 'Text on screen: "Jeweller charging 18% making? WATCH THIS before you pay!"',
      scenes: [
        '0–3s: Show a gold bill calculation on phone with big red 18% making highlight.',
        '4–10s: Open nearme-india.org/tools/gold-making-charges-calculator and enter 20g gold.',
        '11–16s: Point to the green box showing "Save up to ₹14,000+ at 10% fair making".',
        '17–20s: End card: "100% Free tool — Link in @nearme_india bio! Save & share with family."',
      ],
      hinglishVoiceover:
        'Gold kharidne se pehle yeh 10 second ka check zaroor karein! Aksar jewellers 18% se 22% making charge laga dete hain jabki fair rate 8 se 12% hota hai. NearMe India ke free Gold Calculator par weight daalo aur turant dekho kitna bacha sakte ho. Link bio mein hai!',
      audioVibe: 'Trending crisp Indian finance explainer beat (medium tempo, clean vocals)',
    },
  },
  {
    id: 'free-bill-maker',
    topic: 'Free Indian Shop Bill & WhatsApp Receipt Maker (No GST Needed)',
    ctaPath: '/tools/free-bill-maker',
    accentHex: '#10b981',
    fallbackSlides: [
      {
        slideNumber: 1,
        eyebrow: 'SMALL SHOP OWNERS • INDIA',
        headline: 'Make Clean Customer Bills on Mobile FREE',
        highlightStat: 'No GST • No App • ₹0 Forever',
        body: 'Kirana stores, mechanics, tailors, clinics & electricians — stop paying for expensive billing apps!',
        bullets: ['Create Kachha/Pakka bills in 15 seconds', 'Send directly on WhatsApp or save PNG'],
        accentHex: '#10b981',
      },
      {
        slideNumber: 2,
        eyebrow: 'BUILT FOR INDIAN SHOPS',
        headline: 'Why Customers Trust Clean Digital Bills',
        highlightStat: '15-Second Mobile Receipt',
        body: 'Sending a crisp WhatsApp receipt makes your local shop look 10x more professional and brings repeat customers:',
        bullets: [
          '1. Enter your Shop Name, Customer Name & Items',
          '2. Choose "No GST" (0%) or optional 5% / 12% / 18% GST',
          '3. Tap "Save Bill PNG" or "Send on WhatsApp" in 1 click',
        ],
        accentHex: '#06b6d4',
      },
      {
        slideNumber: 3,
        eyebrow: 'PLUS: 2 FREE CUSTOMER LEADS',
        headline: 'Try Free Shop Bill Maker + Free QR Card',
        highlightStat: 'nearme-india.org/tools',
        body: 'Tap the link in @nearme_india bio for Free Shop Bill Maker + list your shop free (No GST needed) to get 2 free local customer leads!',
        bullets: ['Zero monthly fees', 'Share with a shopkeeper friend today'],
        accentHex: '#10b981',
      },
    ],
    fallbackCaption:
      'Own a local shop, garage, clinic, tailor shop, or small business in India?\n\nStop paying ₹3,000/year for billing software! Create clean customer receipts FREE on your phone in 15 seconds (No GST needed, no login required) and send directly on WhatsApp or download as PNG.\n\nTry free now -> Link in @nearme_india bio (nearme-india.org/tools/free-bill-maker)\n\nTag a local shop owner who needs this!',
    fallbackHashtags:
      '#NearMeIndia #SmallBusinessIndia #IndianShopOwners #KiranaStore #LocalBusinessIndia #VyaparIndia #Dukaan #VocalForLocal #IndianEntrepreneurs #FreeBillMaker #DigitalIndia #MSMEIndia',
    fallbackReel: {
      title: 'Make Free WhatsApp Shop Bills Without GST in 15 Seconds',
      hook0to3s: 'Text on screen: "Shop owners: STOP paying for billing apps! Use this FREE trick."',
      scenes: [
        '0–3s: Hold phone showing a clean white digital shop bill PNG.',
        '4–10s: Open nearme-india.org/tools/free-bill-maker and type 2 items.',
        '11–16s: Tap "Save Bill PNG" and "Send Customer Bill on WhatsApp".',
        '17–20s: CTA: "No GST, No Login, 100% Free — Link in @nearme_india bio!"',
      ],
      hinglishVoiceover:
        'Agar aapki dukaan, garage, salon ya chota business hai, toh ab billing app ke paise mat bharo! NearMe India ke Free Bill Maker par 15 second mein bina GST ke clean bill banao aur seedha customer ko WhatsApp par bhejo. Bilkul free hai, link bio mein hai!',
      audioVibe: 'Upbeat motivational Indian small-business background track',
    },
  },
  {
    id: 'hospital-bill',
    topic: 'Hospital Bill Hidden Consumables & Overcharge Check in India',
    ctaPath: '/tools/hospital-bill-checker',
    accentHex: '#f43f5e',
    fallbackSlides: [
      {
        slideNumber: 1,
        eyebrow: 'PATIENT RIGHTS • INDIA',
        headline: 'Never Pay a Private Hospital Bill Blindly',
        highlightStat: 'Spot 15%–30% Hidden Markups',
        body: 'During discharge, families rarely get time to verify 40-page itemized bills filled with duplicate consumables & over-MRP charges.',
        bullets: ['Always ask for the itemized breakup', 'Check consumables & pharmacy MRP first'],
        accentHex: '#f43f5e',
      },
      {
        slideNumber: 2,
        eyebrow: '3 CHARGES TO ALWAYS CHECK',
        headline: 'Where Indian Hospital Bills Get Inflated',
        highlightStat: 'Know Your IRDAI & NPPA Rights',
        body: 'Before signing final discharge settlement, review these 3 common overcharge zones:',
        bullets: [
          '1. Non-payable kits (gloves, cotton, aprons) billed separately',
          '2. Branded syringes/consumables billed 3x–5x above NPPA caps',
          '3. Duplicate room rent or nursing charges on discharge day',
        ],
        accentHex: '#f43f5e',
      },
      {
        slideNumber: 3,
        eyebrow: 'CHECK ANY 1–500+ PAGE BILL',
        headline: 'Audit Your Hospital Bill in 60 Seconds',
        highlightStat: 'nearme-india.org',
        body: 'Try our free Hospital Bill Estimator or upload your PDF/photos on nearme-india.org (Link in @nearme_india bio). Save this post for emergencies!',
        bullets: ['Works for ICU, Pharmacy & Lab bills', 'Share in your family WhatsApp group'],
        accentHex: '#10b981',
      },
    ],
    fallbackCaption:
      'Save this post — it could save your family ₹25,000 to ₹1,00,000 during a medical emergency!\n\nBefore paying any private hospital discharge bill in India, always ask for the full itemized bill and check consumables, pharmacy MRP, and duplicate day entries.\n\nUse our free Hospital Bill Overcharge Estimator or upload 1–500+ page bill PDFs on NearMe India (Link in @nearme_india bio -> nearme-india.org/tools/hospital-bill-checker).',
    fallbackHashtags:
      '#NearMeIndia #HospitalBillIndia #PatientRightsIndia #HealthInsuranceIndia #IRDAI #SaveMoneyIndia #ConsumerAwarenessIndia #IndianFamilies #MedicalBillsIndia #SmartConsumer #HealthcareIndia',
    fallbackReel: {
      title: '3 Hidden Charges on Private Hospital Bills in India',
      hook0to3s: 'Text on screen: "Hospital bill ₹1.5 Lakh? Check these 3 hidden items BEFORE paying!"',
      scenes: [
        '0–3s: Show bold warning headline over blurred discharge summary paper.',
        '4–11s: List 1) Consumables kits, 2) Over-MRP syringes/implants, 3) Duplicate discharge day room rent.',
        '12–16s: Show nearme-india.org/tools/hospital-bill-checker calculating savings.',
        '17–20s: CTA: "Save this Reel for your family! Free tool link in @nearme_india bio."',
      ],
      hinglishVoiceover:
        'Private hospital ka bill bharne se pehle yeh 3 cheezein zaroor check karein: non-payable gloves aur cotton charges, MRP se zyada medicine rates, aur discharge day ka extra room rent. NearMe India par free estimator se turant check karein. Family ke saath share zaroor karein!',
      audioVibe: 'Serious attention-grabbing news/awareness ambient beat',
    },
  },
  {
    id: 'fake-gstin',
    topic: 'How to Catch a Fake GST Bill & Verify Any 15-Digit GSTIN in 5 Seconds',
    ctaPath: '/tools/gst-and-gstin-checker',
    accentHex: '#06b6d4',
    fallbackSlides: [
      {
        slideNumber: 1,
        eyebrow: 'SCAM PROTECTION • INDIA',
        headline: 'Paid 18% GST on a Fake Bill?',
        highlightStat: 'Verify 15-Digit GSTIN in 5 Sec',
        body: 'Some shops charge extra 18% GST using a fake or mistyped GST number printed on the receipt.',
        bullets: ['Every genuine GSTIN has a Mod-36 check digit', 'Check state code & PAN instantly free'],
        accentHex: '#06b6d4',
      },
      {
        slideNumber: 2,
        eyebrow: 'HOW THE 15 DIGITS WORK',
        headline: 'Spot a Bogus Tax Invoice Immediately',
        highlightStat: 'Digits 1–2 = State • Digit 15 = Math Key',
        body: 'A real Indian GSTIN follows strict government math that scammers often fail:',
        bullets: [
          '1. First 2 digits must match the shop’s state (29=KA, 27=MH, 07=DL)',
          '2. Next 10 characters are the business PAN number',
          '3. The 15th character must pass the official Mod-36 checksum',
        ],
        accentHex: '#06b6d4',
      },
      {
        slideNumber: 3,
        eyebrow: '100% FREE VERIFIER + GST CALC',
        headline: 'Test Any GSTIN + CGST/SGST Free',
        highlightStat: 'nearme-india.org/tools',
        body: 'Open our Free India GST Calculator & Live GSTIN Verifier in @nearme_india bio before paying any big invoice!',
        bullets: ['No login • Instant result on mobile', 'Save this post before your next big purchase'],
        accentHex: '#10b981',
      },
    ],
    fallbackCaption:
      'Ever paid 18% GST at a restaurant, electronics shop, or supplier and wondered if the GST number was even real?\n\nYou can test any 15-digit Indian GSTIN in 5 seconds using the official Mod-36 checksum + State Code verifier — PLUS calculate Add/Remove CGST & SGST completely free!\n\nTry free now -> Link in @nearme_india bio (nearme-india.org/tools/gst-and-gstin-checker)',
    fallbackHashtags:
      '#NearMeIndia #GSTIndia #FakeGSTBill #ConsumerProtection #IndianTax #CGST #SGST #BusinessIndia #SmartBuyerIndia #ScamAlertIndia #FinanceIndia',
    fallbackReel: {
      title: 'How to Catch a Fake GST Bill in 5 Seconds on Your Phone',
      hook0to3s: 'Text on screen: "Paying 18% GST? Check in 5 seconds if the bill is FAKE!"',
      scenes: [
        '0–3s: Zoom in on a GSTIN printed at the top of a receipt.',
        '4–10s: Type the 15-digit GSTIN into nearme-india.org/tools/gst-and-gstin-checker.',
        '11–16s: Show the green Verified State + PAN badge vs red Invalid Fake GSTIN alert.',
        '17–20s: CTA: "Bookmark this free tool in @nearme_india bio!"',
      ],
      hinglishVoiceover:
        'Kya aap 18% GST bhar rahe hain par bill asli hai ya nakli? 5 second mein pata lagao! NearMe India ke free GSTIN checker mein 15-digit number daalo — state code aur math checksum turant bata dega ki bill genuine hai ya fake. Link bio mein hai!',
      audioVibe: 'Crisp tech-tip / life-hack rhythmic background music',
    },
  },
  {
    id: 'garage-check',
    topic: 'Car & Bike Service Center Overcharging Checklist in India',
    ctaPath: '/tools/car-service-cost-calculator',
    accentHex: '#0ea5e9',
    fallbackSlides: [
      {
        slideNumber: 1,
        eyebrow: 'CAR & BIKE OWNERS • INDIA',
        headline: 'Service Center Quoted ₹12,500 for Oil Change?',
        highlightStat: 'Cut 30%–45% Unneeded Add-Ons',
        body: 'Dealership job cards routinely bundle expensive optional sprays & flushes that your car or bike does NOT need.',
        bullets: ['Fair hatchback oil service: ₹3,200–₹5,200', 'Always demand old replaced parts back'],
        accentHex: '#0ea5e9',
      },
      {
        slideNumber: 2,
        eyebrow: 'SAY NO TO THESE 3 ADD-ONS',
        headline: 'How Garages Inflate Routine Service Bills',
        highlightStat: 'Check Fair Price Before Approving',
        body: 'Before signing the workshop estimate sheet, strike off these inflated extras:',
        bullets: [
          '1. Engine flush & fuel-injector additives on healthy vehicles',
          '2. AC gas top-up when only cabin filter cleaning is needed',
          '3. Early brake pad replacement without showing worn pads',
        ],
        accentHex: '#0ea5e9',
      },
      {
        slideNumber: 3,
        eyebrow: 'FREE GARAGE QUOTE CHECKER',
        headline: 'Compare Your Workshop Estimate Free',
        highlightStat: 'nearme-india.org/tools',
        body: 'Check fair Indian prices for Bikes, Hatchbacks, Sedans & SUVs in 10 seconds — Link in @nearme_india bio!',
        bullets: ['Upload full workshop bills for line-by-line audit', 'Share with every car/bike owner'],
        accentHex: '#10b981',
      },
    ],
    fallbackCaption:
      'Every car and bike owner in India has faced a shocking service center bill!\n\nBefore approving your next job card, check the fair Indian workshop range for your Bike, Hatchback, Sedan, or SUV in 10 seconds — completely free.\n\nCheck your quote now -> Link in @nearme_india bio (nearme-india.org/tools/car-service-cost-calculator)',
    fallbackHashtags:
      '#NearMeIndia #CarServiceIndia #BikeServiceIndia #IndianCars #AutoIndia #GarageTips #SaveMoneyIndia #CarMaintenanceIndia #TwoWheelerIndia #SmartDriverIndia',
    fallbackReel: {
      title: 'Stop Paying Double at Car & Bike Service Centers',
      hook0to3s: 'Text on screen: "Car service bill ₹12,000+? Remove these 3 FAKE add-ons!"',
      scenes: [
        '0–3s: Show shocked expression looking at a workshop estimate.',
        '4–10s: Open nearme-india.org/tools/car-service-cost-calculator and pick Hatchback -> Basic Service.',
        '11–16s: Highlight fair ₹3,200–₹5,200 range and warn against unnecessary engine flush.',
        '17–20s: CTA: "Check before approving your job card — Link in @nearme_india bio!"',
      ],
      hinglishVoiceover:
        'Car ya bike service par ₹12,000 ka estimate mila? Sign karne se pehle NearMe India ka free Garage Cost Checker dekho! Engine flush aur extra sprays hata kar aap 40% tak bill bacha sakte ho. Link bio mein hai!',
      audioVibe: 'Energetic automotive reel beat',
    },
  },
  {
    id: 'electricity-ac',
    topic: '1.5 Ton AC Monthly Electricity Cost Calculator in India',
    ctaPath: '/tools/electricity-bill-calculator',
    accentHex: '#8b5cf6',
    fallbackSlides: [
      {
        slideNumber: 1,
        eyebrow: 'HOME & SHOP POWER BILL • INDIA',
        headline: 'How Much Does Your 1.5 Ton AC Really Cost?',
        highlightStat: '₹2,100 vs ₹3,200 / Month',
        body: 'Running your AC 8 hours/night can silently push your home meter into the highest ₹9–₹11/unit tariff slab.',
        bullets: ['Inverter AC (24°C): ~1.0 unit/hour', 'Non-Inverter AC: ~1.65 units/hour'],
        accentHex: '#8b5cf6',
      },
      {
        slideNumber: 2,
        eyebrow: '3 WAYS TO CUT POWER BILL 25%',
        headline: 'Stop Shocking Monthly Electricity Bills',
        highlightStat: 'Keep AC at 24°C–26°C + Fan',
        body: 'Check which appliance is eating your units every month:',
        bullets: [
          '1. Every 1°C higher AC setting saves ~6% electricity',
          '2. Clean AC mesh filters every 2 weeks for faster cooling',
          '3. Turn off geyser & old stabilizers completely when idle',
        ],
        accentHex: '#8b5cf6',
      },
      {
        slideNumber: 3,
        eyebrow: 'FREE ELECTRICITY & AC CALCULATOR',
        headline: 'Calculate Your Exact Monthly ₹ Bill',
        highlightStat: 'nearme-india.org/tools',
        body: 'Test your 1.5 Ton AC, Cooler, Geyser, Fridge, or total Meter Units (kWh) free — Link in @nearme_india bio!',
        bullets: ['1-tap presets for Indian appliances', 'Share with your family & roommates'],
        accentHex: '#10b981',
      },
    ],
    fallbackCaption:
      'Shocked by your monthly home or shop electricity bill?\n\nFind out in 5 seconds exactly how many Rupees your 1.5 Ton AC, geyser, cooler, fridge, or water motor adds to your bill every month!\n\nTry our 100% FREE India Electricity & AC Cost Calculator -> Link in @nearme_india bio (nearme-india.org/tools/electricity-bill-calculator)',
    fallbackHashtags:
      '#NearMeIndia #ElectricityBillIndia #ACBillIndia #SaveElectricity #IndianHomes #SmartLivingIndia #SummerIndia #PersonalFinanceIndia #MiddleClassSavings #PowerSavingTips',
    fallbackReel: {
      title: 'How Much Does a 1.5 Ton AC Cost Per Night in India?',
      hook0to3s: 'Text on screen: "1.5 Ton AC 8 hours chalane ka asli kharcha kitna hai?"',
      scenes: [
        '0–3s: Point camera at AC remote set to 24°C.',
        '4–10s: Open nearme-india.org/tools/electricity-bill-calculator and tap "1.5 Ton Inverter AC".',
        '11–16s: Compare Inverter AC monthly ₹ vs Non-Inverter AC monthly ₹.',
        '17–20s: CTA: "Calculate your exact home bill free — Link in @nearme_india bio!"',
      ],
      hinglishVoiceover:
        'Kya aapko pata hai 1.5 Ton AC roz 8 ghante chalane par mahine ka kitna bill aata hai? NearMe India ke free Electricity Calculator par ek tap mein AC, cooler ya geyser ka exact monthly kharcha dekho. Link bio mein hai!',
      audioVibe: 'Clean informative Indian lifestyle Reel audio',
    },
  },
  {
    id: 'free-shop-qr',
    topic: 'List Your Local Shop Online Free (No GST Needed) + Free Counter QR Standee',
    ctaPath: '/claim',
    accentHex: '#10b981',
    fallbackSlides: [
      {
        slideNumber: 1,
        eyebrow: 'LOCAL BUSINESS GROWTH • INDIA',
        headline: 'Get Free Local Customers Without GST!',
        highlightStat: 'Free Listing + 2 Free Leads',
        body: 'Over 80% of Indian buyers search online before calling a plumber, clinic, garage, tailor, or hardware shop.',
        bullets: ['No GST needed — Mobile number only', 'Live Google-indexed page in 30 seconds'],
        accentHex: '#10b981',
      },
      {
        slideNumber: 2,
        eyebrow: 'WHAT YOU GET FOR ₹0',
        headline: '3 Free Growth Tools for Your Shop',
        highlightStat: 'Zero Upfront Fees or Commission',
        body: 'Join thousands of Indian shops growing directly with local buyers on NearMe India:',
        bullets: [
          '1. Public Google-indexed Shop Page with direct buyer quote box',
          '2. 2 Complimentary Local Customer Leads unlocked free',
          '3. Printable Counter QR Standee & WhatsApp Business Card',
        ],
        accentHex: '#06b6d4',
      },
      {
        slideNumber: 3,
        eyebrow: '30-SECOND SETUP ON MOBILE',
        headline: 'Claim Your Free Shop Page Today',
        highlightStat: 'nearme-india.org/claim',
        body: 'Tap the link in @nearme_india bio -> Claim Free Profile (No GST Needed) and download your printable Counter QR right away!',
        bullets: ['Built in Bengaluru for 19,300+ pincodes', 'Share with a business owner friend'],
        accentHex: '#f59e0b',
      },
    ],
    fallbackCaption:
      'Running a local shop or service business in India with ₹0 ad budget?\n\nList your shop FREE on NearMe India in 30 seconds — NO GST needed (only Shop Name + Mobile Number)!\n\nYou immediately get:\n1. Your own Google-indexed shop page\n2. 2 FREE local customer leads\n3. Free printable Counter QR Standee + Free WhatsApp Bill Maker\n\nClaim free now -> Link in @nearme_india bio (nearme-india.org/claim)',
    fallbackHashtags:
      '#NearMeIndia #GrowYourShop #LocalBusinessIndia #NoGSTNeeded #FreeLeadsIndia #SmallBusinessOwnerIndia #ShopOwnerIndia #BengaluruBusiness #HyderabadBusiness #MumbaiBusiness #DigitalDukaan #VocalForLocal',
    fallbackReel: {
      title: 'Get 2 Free Customer Leads & Free Shop QR Standee (No GST Needed)',
      hook0to3s: 'Text on screen: "Local shop owners: Get online on Google FREE in 30 seconds (No GST!)"',
      scenes: [
        '0–3s: Show a printed Counter QR Standee on a shop desk.',
        '4–10s: Open nearme-india.org/claim and show "No GST Needed — Mobile Number Only".',
        '11–16s: Open nearme-india.org/card and tap "Download Counter QR Standee".',
        '17–20s: CTA: "List free + get 2 free customer leads — Link in @nearme_india bio!"',
      ],
      hinglishVoiceover:
        'Agar aap apni dukaan ya local service ko bina GST ke Google par free list karna chahte ho, toh 30 second mein NearMe India par claim karo! Saath mein 2 free customer leads aur free Counter QR standee bhi milega. Link bio mein hai!',
      audioVibe: 'Confident Indian entrepreneur / startup motivation beat',
    },
  },
];

function buildDefaultInfluencerPitches(pillar: PillarTemplate, city: string): InfluencerPitch[] {
  return [
    {
      niche: `Personal Finance / Money-Saving Reels Creator (${city})`,
      dmText: `Hi! Big fan of your money-saving Reels for Indian audiences. We built a 100% free no-login tool at nearme-india.org${pillar.ctaPath} (${pillar.topic}). Would love to collab on a quick 20-sec awareness Reel that genuinely saves your followers thousands — zero spam, 100% free utility for viewers! Interested?`,
    },
    {
      niche: `${city} Local City / Community Page`,
      dmText: `Namaste ${city} team! We are onboarding local ${city} shops on NearMe India completely FREE (No GST needed + 2 free customer leads + Free Shop Bill Maker at nearme-india.org/tools/free-bill-maker). Would love to feature local ${city} businesses together in a collab post!`,
    },
    {
      niche: 'Small Business / Kirana / Vyapar Creator',
      dmText: `Hey! Loved your tips for Indian shop owners. We just launched a 100% free No-GST WhatsApp Shop Bill Maker & Counter QR Standee at nearme-india.org/tools/free-bill-maker. Happy to do a shoutout/collab Reel from @nearme_india if you want to share it with your business followers!`,
    },
  ];
}

export function isInstagramGraphConfigured(): boolean {
  const token = (process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
  const userId = (process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID || '').trim();
  return token.length > 20 && /^\d{5,30}$/.test(userId);
}

export async function loadInstagramAgentState(): Promise<InstagramAgentState> {
  const defaultState: InstagramAgentState = {
    enabled: true,
    lastPostSlotIst: null,
    lastReelDateIst: null,
    lastRunAt: null,
    lastStatusSummary: 'Ready — waiting for first scheduled or manual run.',
    totalAutoPublished: 0,
    totalReelsPublished: 0,
    totalCommentsReplied: 0,
    repliedCommentIds: [],
    posts: [],
  };

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
  ) {
    return defaultState;
  }

  try {
    const { data } = await supabaseAdmin
      .from('system_controls')
      .select('value_json')
      .eq('key', INSTAGRAM_AGENT_STATE_KEY)
      .single();

    if (data?.value_json && typeof data.value_json === 'object') {
      const v = data.value_json as Partial<InstagramAgentState>;
      return {
        enabled: typeof v.enabled === 'boolean' ? v.enabled : true,
        lastPostSlotIst: typeof v.lastPostSlotIst === 'string' ? v.lastPostSlotIst : null,
        lastReelDateIst: typeof v.lastReelDateIst === 'string' ? v.lastReelDateIst : null,
        lastRunAt: typeof v.lastRunAt === 'string' ? v.lastRunAt : null,
        lastStatusSummary:
          typeof v.lastStatusSummary === 'string'
            ? v.lastStatusSummary
            : defaultState.lastStatusSummary,
        totalAutoPublished: Number(v.totalAutoPublished || 0),
        totalReelsPublished: Number(v.totalReelsPublished || 0),
        totalCommentsReplied: Number(v.totalCommentsReplied || 0),
        repliedCommentIds: Array.isArray(v.repliedCommentIds)
          ? v.repliedCommentIds.slice(0, 120).map(String)
          : [],
        posts: Array.isArray(v.posts) ? (v.posts.slice(0, 24) as InstagramPostRecord[]) : [],
      };
    }
  } catch {
    // Return clean default state
  }
  return defaultState;
}

export async function saveInstagramAgentState(state: InstagramAgentState): Promise<void> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
  ) {
    return;
  }
  await supabaseAdmin.from('system_controls').upsert({
    key: INSTAGRAM_AGENT_STATE_KEY,
    value_json: {
      ...state,
      repliedCommentIds: state.repliedCommentIds.slice(0, 120),
      posts: state.posts.slice(0, 24),
    },
    updated_at: new Date().toISOString(),
  });
}

export async function generateAutonomousInstagramPost(
  existingPostsCount: number
): Promise<InstagramPostRecord> {
  const now = new Date();
  const pillar = VIRAL_PILLARS[existingPostsCount % VIRAL_PILLARS.length];
  const city = INDIAN_CITIES[(existingPostsCount + now.getUTCDate()) % INDIAN_CITIES.length];
  const id = `ig_${now.getTime().toString(36)}_${pillar.id.replace(/[^a-z0-9]/g, '').slice(0, 8)}`;

  let slides: [InstagramSlide, InstagramSlide, InstagramSlide] = pillar.fallbackSlides;
  let caption = pillar.fallbackCaption;
  let hashtags = pillar.fallbackHashtags;
  let reelScript = pillar.fallbackReel;
  const influencerPitches = buildDefaultInfluencerPitches(pillar, city);

  const ai = getGeminiClient();
  if (ai) {
    try {
      const response = await generateGeminiWithFallback(ai, {
        model: 'gemini-4-hydrogen',
        attemptTimeoutMs: 14000,
        contents: `You are the autonomous Instagram Growth Director, Viral Content Creator, and Promoter for @nearme_india (https://www.nearme-india.org), India's free bill-auditor, fair-price calculator, and No-GST local shop directory.
Create a fresh, scroll-stopping 3-slide Instagram Carousel + Caption + 20-Second Reel Script for Indian mobile audiences (spotlight city: ${city}) about: "${pillar.topic}".
Target free link: https://www.nearme-india.org${pillar.ctaPath} (mention "Link in @nearme_india bio").
Rules:
- Use punchy, high-contrast, trustworthy Indian consumer/small-business copy (zero fake stats, realistic Indian ₹ numbers).
- Keep slide headlines under 50 characters and highlightStat under 30 characters so they look bold on 1080x1350 graphics.
- Return ONLY valid JSON matching:
{
  "slide1": {"eyebrow":"short uppercase","headline":"...","highlightStat":"...","body":"1-2 short sentences","bullets":["short point 1","short point 2"]},
  "slide2": {"eyebrow":"short uppercase","headline":"...","highlightStat":"...","body":"1 short sentence","bullets":["1. ...","2. ...","3. ..."]},
  "slide3": {"eyebrow":"100% FREE • LINK IN BIO","headline":"...","highlightStat":"nearme-india.org${pillar.ctaPath.startsWith('/tools') ? '/tools' : pillar.ctaPath}","body":"1-2 sentences CTA","bullets":["Zero Login • Mobile Friendly","Save & Share with Family"]},
  "caption": "engaging 4-6 line Instagram caption with hook + value + link in bio CTA + comment trigger",
  "hashtags": "12-15 relevant Indian hashtags starting with #NearMeIndia",
  "reel": {"title":"...","hook0to3s":"...","scenes":["0-3s: ...","4-10s: ...","11-16s: ...","17-20s: ..."],"hinglishVoiceover":"natural 35-45 word Hinglish voiceover script","audioVibe":"..."}
}`,
      });

      const raw = (response.text || '').replace(/```json|```/g, '').trim();
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        if (parsed.slide1?.headline && parsed.slide2?.headline && parsed.slide3?.headline) {
          slides = [
            {
              slideNumber: 1,
              eyebrow: String(parsed.slide1.eyebrow || pillar.fallbackSlides[0].eyebrow).slice(0, 42),
              headline: String(parsed.slide1.headline).slice(0, 68),
              highlightStat: String(
                parsed.slide1.highlightStat || pillar.fallbackSlides[0].highlightStat
              ).slice(0, 40),
              body: String(parsed.slide1.body || pillar.fallbackSlides[0].body).slice(0, 180),
              bullets: Array.isArray(parsed.slide1.bullets)
                ? parsed.slide1.bullets.slice(0, 3).map((b: unknown) => String(b).slice(0, 72))
                : pillar.fallbackSlides[0].bullets,
              accentHex: pillar.accentHex,
            },
            {
              slideNumber: 2,
              eyebrow: String(parsed.slide2.eyebrow || pillar.fallbackSlides[1].eyebrow).slice(0, 42),
              headline: String(parsed.slide2.headline).slice(0, 68),
              highlightStat: String(
                parsed.slide2.highlightStat || pillar.fallbackSlides[1].highlightStat
              ).slice(0, 40),
              body: String(parsed.slide2.body || pillar.fallbackSlides[1].body).slice(0, 160),
              bullets: Array.isArray(parsed.slide2.bullets)
                ? parsed.slide2.bullets.slice(0, 3).map((b: unknown) => String(b).slice(0, 86))
                : pillar.fallbackSlides[1].bullets,
              accentHex: pillar.accentHex,
            },
            {
              slideNumber: 3,
              eyebrow: String(parsed.slide3.eyebrow || pillar.fallbackSlides[2].eyebrow).slice(0, 42),
              headline: String(parsed.slide3.headline).slice(0, 68),
              highlightStat: String(
                parsed.slide3.highlightStat || pillar.fallbackSlides[2].highlightStat
              ).slice(0, 40),
              body: String(parsed.slide3.body || pillar.fallbackSlides[2].body).slice(0, 180),
              bullets: Array.isArray(parsed.slide3.bullets)
                ? parsed.slide3.bullets.slice(0, 2).map((b: unknown) => String(b).slice(0, 72))
                : pillar.fallbackSlides[2].bullets,
              accentHex: '#10b981',
            },
          ];
        }
        if (typeof parsed.caption === 'string' && parsed.caption.length > 30) {
          caption = parsed.caption.slice(0, 1600);
        }
        if (typeof parsed.hashtags === 'string' && parsed.hashtags.includes('#')) {
          hashtags = parsed.hashtags.slice(0, 450);
        }
        if (parsed.reel?.title && Array.isArray(parsed.reel?.scenes)) {
          reelScript = {
            title: String(parsed.reel.title).slice(0, 90),
            hook0to3s: String(parsed.reel.hook0to3s || pillar.fallbackReel.hook0to3s).slice(0, 150),
            scenes: parsed.reel.scenes.slice(0, 4).map((s: unknown) => String(s).slice(0, 140)),
            hinglishVoiceover: String(
              parsed.reel.hinglishVoiceover || pillar.fallbackReel.hinglishVoiceover
            ).slice(0, 450),
            audioVibe: String(parsed.reel.audioVibe || pillar.fallbackReel.audioVibe).slice(0, 110),
          };
        }
      }
    } catch {
      // Deterministic high-converting Indian template stays ready
    }
  }

  return {
    id,
    pillar: pillar.topic,
    cityFocus: city,
    createdAt: now.toISOString(),
    status: 'queued',
    ctaPath: pillar.ctaPath,
    caption,
    hashtags,
    slides,
    reelScript,
    influencerPitches,
  };
}

async function graphPost(
  path: string,
  params: Record<string, string>
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  const token = (process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
  const body = new URLSearchParams({ ...params, access_token: token });
  const res = await fetch(`${IG_GRAPH_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    signal: AbortSignal.timeout(15000),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, data };
}

async function graphGet(
  path: string,
  params: Record<string, string>
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  const token = (process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
  const qs = new URLSearchParams({ ...params, access_token: token }).toString();
  const res = await fetch(`${IG_GRAPH_BASE}${path}?${qs}`, {
    method: 'GET',
    signal: AbortSignal.timeout(15000),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, data };
}

export async function publishCarouselToInstagram(post: InstagramPostRecord): Promise<{
  ok: boolean;
  mediaId?: string;
  permalink?: string;
  error?: string;
}> {
  if (!isInstagramGraphConfigured()) {
    return {
      ok: false,
      error:
        'Instagram Graph API env vars (INSTAGRAM_ACCESS_TOKEN & INSTAGRAM_BUSINESS_ACCOUNT_ID) are not configured in Vercel yet.',
    };
  }

  const igUserId = (process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID || '').trim();
  const fullCaption = `${post.caption}\n\n${post.hashtags}`.slice(0, 2150);

  try {
    // Step 1: Create 3 child containers for the 3-slide 1080x1350 carousel
    const childIds: string[] = [];
    for (const slideNum of [1, 2, 3]) {
      const imageUrl = `${SITE_URL}/api/instagram/card/${encodeURIComponent(post.id)}?slide=${slideNum}`;
      const childRes = await graphPost(`/${igUserId}/media`, {
        image_url: imageUrl,
        is_carousel_item: 'true',
      });
      if (!childRes.ok || typeof childRes.data.id !== 'string') {
        const errObj = childRes.data.error as { message?: string } | undefined;
        return {
          ok: false,
          error: errObj?.message || `Meta child slide ${slideNum} failed (HTTP ${childRes.status})`,
        };
      }
      childIds.push(childRes.data.id);
    }

    // Step 2: Create parent CAROUSEL container
    const carouselRes = await graphPost(`/${igUserId}/media`, {
      media_type: 'CAROUSEL',
      children: childIds.join(','),
      caption: fullCaption,
    });
    if (!carouselRes.ok || typeof carouselRes.data.id !== 'string') {
      const errObj = carouselRes.data.error as { message?: string } | undefined;
      return {
        ok: false,
        error: errObj?.message || `Meta carousel container failed (HTTP ${carouselRes.status})`,
      };
    }

    const creationId = carouselRes.data.id;

    // Brief wait so Meta finishes processing the 3 child PNGs
    await new Promise((r) => setTimeout(r, 2500));

    // Step 3: Publish live to @nearme_india
    const publishRes = await graphPost(`/${igUserId}/media_publish`, {
      creation_id: creationId,
    });
    if (!publishRes.ok || typeof publishRes.data.id !== 'string') {
      const errObj = publishRes.data.error as { message?: string } | undefined;
      return {
        ok: false,
        error: errObj?.message || `Meta media_publish failed (HTTP ${publishRes.status})`,
      };
    }

    const mediaId = publishRes.data.id;
    let permalink: string | undefined;
    const metaInfo = await graphGet(`/${mediaId}`, { fields: 'permalink' });
    if (
      metaInfo.ok &&
      typeof metaInfo.data.permalink === 'string' &&
      /^https:\/\/(www\.)?instagram\.com\//i.test(metaInfo.data.permalink)
    ) {
      permalink = metaInfo.data.permalink;
    }

    return { ok: true, mediaId, permalink };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected Meta Graph API network error',
    };
  }
}

export async function publishReelToInstagram(
  post: InstagramPostRecord,
  videoUrl: string
): Promise<{
  ok: boolean;
  mediaId?: string;
  permalink?: string;
  error?: string;
}> {
  if (!isInstagramGraphConfigured()) {
    return {
      ok: false,
      error:
        'Instagram Graph API env vars (INSTAGRAM_ACCESS_TOKEN & INSTAGRAM_BUSINESS_ACCOUNT_ID) are not configured in Vercel yet.',
    };
  }

  if (!/^https:\/\//i.test(videoUrl)) {
    return { ok: false, error: 'Reel video URL must be a valid HTTPS URL.' };
  }

  const igUserId = (process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID || '').trim();
  const fullCaption = `${post.caption}\n\n${post.hashtags}`.slice(0, 2150);

  try {
    // Step 1: Create REELS media container
    const createRes = await graphPost(`/${igUserId}/media`, {
      media_type: 'REELS',
      video_url: videoUrl,
      caption: fullCaption,
      share_to_feed: 'true',
    });
    if (!createRes.ok || typeof createRes.data.id !== 'string') {
      const errObj = createRes.data.error as { message?: string } | undefined;
      return {
        ok: false,
        error: errObj?.message || `Meta Reel container failed (HTTP ${createRes.status})`,
      };
    }

    const creationId = createRes.data.id;

    // Step 2: Poll Meta processing status up to ~35 seconds
    let ready = false;
    for (let attempt = 0; attempt < 7; attempt++) {
      await new Promise((r) => setTimeout(r, 5000));
      const statusRes = await graphGet(`/${creationId}`, { fields: 'status_code,status' });
      const code = String(statusRes.data.status_code || '').toUpperCase();
      if (code === 'FINISHED') {
        ready = true;
        break;
      }
      if (code === 'ERROR' || code === 'EXPIRED') {
        return {
          ok: false,
          error: `Meta video processing returned ${code}: ${String(statusRes.data.status || '')}`,
        };
      }
    }

    if (!ready) {
      return {
        ok: false,
        error: 'Meta is still processing the Reel video — retry publish from Owner Portal.',
      };
    }

    // Step 3: Publish Reel live to @nearme_india
    const publishRes = await graphPost(`/${igUserId}/media_publish`, {
      creation_id: creationId,
    });
    if (!publishRes.ok || typeof publishRes.data.id !== 'string') {
      const errObj = publishRes.data.error as { message?: string } | undefined;
      return {
        ok: false,
        error: errObj?.message || `Meta Reel publish failed (HTTP ${publishRes.status})`,
      };
    }

    const mediaId = publishRes.data.id;
    let permalink: string | undefined;
    const metaInfo = await graphGet(`/${mediaId}`, { fields: 'permalink' });
    if (
      metaInfo.ok &&
      typeof metaInfo.data.permalink === 'string' &&
      /^https:\/\/(www\.)?instagram\.com\//i.test(metaInfo.data.permalink)
    ) {
      permalink = metaInfo.data.permalink;
    }

    return { ok: true, mediaId, permalink };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected Meta Reel Graph API error',
    };
  }
}

export async function autoReplyToInstagramComments(
  repliedCommentIds: string[]
): Promise<{ repliedCount: number; newlyRepliedIds: string[] }> {
  if (!isInstagramGraphConfigured()) {
    return { repliedCount: 0, newlyRepliedIds: [] };
  }

  const igUserId = (process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID || '').trim();
  const seen = new Set(repliedCommentIds);
  const newlyRepliedIds: string[] = [];

  try {
    const mediaRes = await graphGet(`/${igUserId}/media`, {
      fields: 'id,caption',
      limit: '5',
    });
    const mediaList = Array.isArray(mediaRes.data.data)
      ? (mediaRes.data.data as Array<{ id?: string; caption?: string }>)
      : [];

    const ai = getGeminiClient();

    for (const item of mediaList) {
      if (!item.id) continue;
      const commentsRes = await graphGet(`/${item.id}/comments`, {
        fields: 'id,text,username',
        limit: '10',
      });
      const comments = Array.isArray(commentsRes.data.data)
        ? (commentsRes.data.data as Array<{ id?: string; text?: string; username?: string }>)
        : [];

      for (const c of comments) {
        if (!c.id || !c.text || seen.has(c.id)) continue;
        if (c.username?.toLowerCase() === 'nearme_india') continue;
        if (newlyRepliedIds.length >= 5) break; // Safe rate limit per hourly cycle

        let replyText =
          'Thank you for commenting! Tap the link in our @nearme_india bio (nearme-india.org/tools) to try all 6 free Indian bill & shop tools — zero login needed!';

        if (ai) {
          try {
            const gen = await generateGeminiWithFallback(ai, {
              model: 'gemini-4-hydrogen',
              attemptTimeoutMs: 7000,
              contents: `You are the friendly social media manager of @nearme_india (nearme-india.org).
Write a helpful 1-2 sentence Instagram comment reply (max 180 characters, match user's English or Hinglish tone, warm and trustworthy) to this comment: "${c.text.slice(0, 200)}".
Always mention they can try it 100% free via the link in @nearme_india bio (nearme-india.org/tools or /claim for shop owners). Output ONLY the plain reply text.`,
            });
            const candidate = (gen.text || '').replace(/^["']|["']$/g, '').trim();
            if (candidate.length >= 15 && candidate.length <= 240) {
              replyText = candidate;
            }
          } catch {
            // Use helpful default reply
          }
        }

        const rep = await graphPost(`/${c.id}/replies`, { message: replyText });
        if (rep.ok) {
          seen.add(c.id);
          newlyRepliedIds.push(c.id);
        }
      }
      if (newlyRepliedIds.length >= 5) break;
    }
  } catch {
    // Non-blocking engagement check
  }

  return { repliedCount: newlyRepliedIds.length, newlyRepliedIds };
}

export async function runAutonomousInstagramCycle(options?: {
  forceGenerate?: boolean;
  forcePublish?: boolean;
}): Promise<{
  state: InstagramAgentState;
  createdPost?: InstagramPostRecord;
  publishedLive: boolean;
  commentsReplied: number;
  summary: string;
}> {
  const state = await loadInstagramAgentState();
  const connected = isInstagramGraphConfigured();

  if (!state.enabled && !options?.forceGenerate && !options?.forcePublish) {
    return {
      state,
      publishedLive: false,
      commentsReplied: 0,
      summary: 'Instagram AI Agent is paused by owner.',
    };
  }

  // Indian Standard Time (UTC+5:30)
  const nowIst = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const istHour = nowIst.getUTCHours();
  const todayIst = nowIst.toISOString().slice(0, 10);
  const slot = `${todayIst}-${istHour < 15 ? 'AM' : 'PM'}`;
  const isPeakPostHour = (istHour >= 9 && istHour <= 13) || (istHour >= 18 && istHour <= 22);

  const shouldCreateNewPost =
    Boolean(options?.forceGenerate) ||
    state.posts.length === 0 ||
    (isPeakPostHour && state.lastPostSlotIst !== slot);

  let createdPost: InstagramPostRecord | undefined;
  let publishedLive = false;

  if (shouldCreateNewPost) {
    createdPost = await generateAutonomousInstagramPost(state.posts.length);
    // Save post BEFORE calling Meta Graph API so /api/instagram/card/[id] can serve the 3 PNG slides immediately!
    state.posts = [createdPost, ...state.posts].slice(0, 24);
    state.lastPostSlotIst = slot;
    state.lastRunAt = new Date().toISOString();
    await saveInstagramAgentState(state);

    if (connected) {
      const pub = await publishCarouselToInstagram(createdPost);
      if (pub.ok) {
        createdPost.status = 'published';
        createdPost.publishedAt = new Date().toISOString();
        createdPost.igMediaId = pub.mediaId;
        createdPost.igPermalink = pub.permalink;
        state.totalAutoPublished += 1;
        publishedLive = true;
      } else {
        createdPost.status = 'error';
        createdPost.errorMessage = pub.error;
      }
      state.posts = [createdPost, ...state.posts.filter((p) => p.id !== createdPost!.id)].slice(0, 24);
    }
  } else if (connected && options?.forcePublish && state.posts[0] && state.posts[0].status !== 'published') {
    const target = state.posts[0];
    const pub = await publishCarouselToInstagram(target);
    if (pub.ok) {
      target.status = 'published';
      target.publishedAt = new Date().toISOString();
      target.igMediaId = pub.mediaId;
      target.igPermalink = pub.permalink;
      target.errorMessage = undefined;
      state.totalAutoPublished += 1;
      publishedLive = true;
    } else {
      target.status = 'error';
      target.errorMessage = pub.error;
    }
  }

  // Always check & auto-reply to new Instagram comments when connected
  const replyResult = await autoReplyToInstagramComments(state.repliedCommentIds);
  if (replyResult.repliedCount > 0) {
    state.totalCommentsReplied += replyResult.repliedCount;
    state.repliedCommentIds = [...replyResult.newlyRepliedIds, ...state.repliedCommentIds].slice(
      0,
      120
    );
  }

  const summaryParts: string[] = [];
  if (createdPost) {
    summaryParts.push(
      publishedLive
        ? `Auto-published 3-slide Carousel "${createdPost.slides[0].headline}" live to @nearme_india!`
        : connected
          ? `Created 3-slide Carousel "${createdPost.slides[0].headline}" (Meta publish warning: ${createdPost.errorMessage || 'retry pending'}).`
          : `Created 3-slide Carousel + 20s Reel Script + 3 Influencer Pitches for "${createdPost.slides[0].headline}" (Connect Meta token in Vercel for 100% hands-free auto-posting).`
    );
  } else {
    summaryParts.push(
      `Checked schedule (${slot} IST already covered; next auto-post at peak Indian hour).`
    );
  }
  if (replyResult.repliedCount > 0) {
    summaryParts.push(`Auto-replied to ${replyResult.repliedCount} @nearme_india comment(s).`);
  }

  state.lastRunAt = new Date().toISOString();
  state.lastStatusSummary = summaryParts.join(' ');
  await saveInstagramAgentState(state);

  // Log activity to autopilot_logs
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
  ) {
    try {
      await supabaseAdmin.from('autopilot_logs').insert({
        agent_name: 'Instagram AI Creator & Promoter (@nearme_india)',
        action_type: publishedLive
          ? 'instagram_auto_publish'
          : createdPost
            ? 'instagram_content_created'
            : 'instagram_comment_watchdog',
        target_city: createdPost?.cityFocus || 'All India',
        summary: state.lastStatusSummary,
        status: createdPost?.status === 'error' ? 'failed' : 'success',
        revenue_generated_inr: 0,
      });
    } catch {
      // Non-blocking audit log
    }
  }

  return {
    state,
    createdPost,
    publishedLive,
    commentsReplied: replyResult.repliedCount,
    summary: state.lastStatusSummary,
  };
}

let selfRefreshInFlight: Promise<InstagramAgentState> | null = null;
const SELF_REFRESH_INTERVAL_MS = 12 * 60 * 60 * 1000; // Auto-generate a fresh social campaign every 12 hours with zero external secrets

export async function ensureFreshSocialCampaigns(): Promise<InstagramAgentState> {
  if (selfRefreshInFlight) {
    return selfRefreshInFlight;
  }

  selfRefreshInFlight = (async () => {
    const state = await loadInstagramAgentState();
    if (!state.enabled && state.posts.length > 0) {
      return state;
    }

    const newestCreatedMs = state.posts[0]?.createdAt ? Date.parse(state.posts[0].createdAt) : 0;
    const isStale =
      state.posts.length === 0 ||
      !Number.isFinite(newestCreatedMs) ||
      Date.now() - newestCreatedMs >= SELF_REFRESH_INTERVAL_MS;

    if (!isStale) {
      return state;
    }

    try {
      const freshPost = await generateAutonomousInstagramPost(state.posts.length);
      const nowIso = new Date().toISOString();
      state.posts = [freshPost, ...state.posts].slice(0, 24);
      state.lastRunAt = nowIso;
      state.lastStatusSummary = `Self-generated fresh campaign "${freshPost.slides[0].headline}" automatically (Zero-Key 12h Autopilot).`;
      await saveInstagramAgentState(state);
    } catch {
      // Preserve existing posts safely if generation fails
    }

    return state;
  })();

  try {
    return await selfRefreshInFlight;
  } finally {
    selfRefreshInFlight = null;
  }
}

