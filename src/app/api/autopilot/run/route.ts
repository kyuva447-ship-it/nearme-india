import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { supabaseAdmin } from '@/lib/supabase/server';
import { GEMINI_MODEL, generateGeminiWithFallback, getGeminiClient } from '@/lib/gemini';
import { isAuthorizedCronOrOwner } from '@/lib/session';
import { validateGstinMod36 } from '@/lib/seeded-marketplace';
import { merchantClaimInvite } from '@/lib/emailTemplates';
import { buildShopSlug, slugifyPart } from '@/lib/shopDirectory';
import { submitUrlsToIndexNow } from '@/lib/indexNow';
import {
  AUTO_SEO_GUIDES_CONTROL_KEY,
  saveAutoSeoGuide,
  type SeoGuide,
} from '@/lib/seoGuides';

export const maxDuration = 60;

const TARGET_CITIES = [
  'Bengaluru',
  'Madanapalle',
  'Hyderabad',
  'Vijayawada',
  'Tirupati',
  'Visakhapatnam',
  'Mumbai',
  'Delhi',
  'Pune',
  'Chennai',
  'Mysuru',
  'Mangaluru',
  'Coimbatore',
  'Madurai',
  'Kochi',
  'Jaipur',
  'Lucknow',
  'Indore',
  'Surat',
  'Nagpur',
  'Patna',
  'Bhubaneswar',
  'Chandigarh',
  'Noida',
  'Gurugram',
  'Ahmedabad',
  'Kolkata',
  'Warangal',
];
const TARGET_CATEGORIES = [
  'Diagnostic Labs',
  'Private Hospitals & Clinics',
  'Car & Bike Service Centers',
  'Gold & Jewellery Showrooms',
  'Construction Material Suppliers',
  'Plumbing & Electrical',
  'Pharmacy Wholesale',
  'AC Repair & Home Services',
  'Interior & Home Renovation',
  'Packers & Movers',
  'Solar & Inverter Dealers',
  'Mobile & Laptop Repair',
];

const OSM_CATEGORY_QUERIES: Record<string, string[]> = {
  'Diagnostic Labs': ['diagnostic lab', 'pathology', 'clinic'],
  'Private Hospitals & Clinics': ['hospital', 'nursing home', 'clinic'],
  'Car & Bike Service Centers': ['car repair', 'auto service', 'motorcycle repair'],
  'Gold & Jewellery Showrooms': ['jewellery', 'gold shop', 'jewellers'],
  'Construction Material Suppliers': ['hardware', 'cement', 'building materials'],
  'Plumbing & Electrical': ['electrical shop', 'hardware', 'plumbing'],
  'Pharmacy Wholesale': ['pharmacy', 'medical', 'chemist'],
  'AC Repair & Home Services': ['air conditioning', 'appliance repair', 'electronics'],
  'Interior & Home Renovation': ['interior designer', 'furniture', 'tiles'],
  'Packers & Movers': ['packers movers', 'logistics', 'transport'],
  'Solar & Inverter Dealers': ['solar', 'battery', 'inverter'],
  'Mobile & Laptop Repair': ['mobile repair', 'computer repair', 'electronics'],
};

const NON_COMMERCIAL_PATTERNS = [
  /\bgovernment\b/i,
  /\bgovt\b/i,
  /\bstaff\b/i,
  /\bquarters\b/i,
  /\bresidence\b/i,
  /\bhostel\b/i,
  /\bpolice\b/i,
  /\bpost office\b/i,
  /\bschool\b/i,
  /\bcollege\b/i,
  /\btemple\b/i,
  /\bmosque\b/i,
  /\bchurch\b/i,
  /\bpark\b/i,
  /\brailway\b/i,
  /\bbus stand\b/i,
  /\bmunicipality\b/i,
  /\bpanchayat\b/i,
];

function isCommercialBusinessName(name: string): boolean {
  const clean = name.trim();
  if (clean.length < 3) return false;
  return !NON_COMMERCIAL_PATTERNS.some((rx) => rx.test(clean));
}

function maskCustomerPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-10);
  if (digits.length < 4) return '+91 98XXXXXX10';
  return `+91 ${digits.slice(0, 2)}XXXXXX${digits.slice(-2)}`;
}

async function logAutopilot(
  agentName: string,
  actionType: string,
  summary: string,
  status: 'success' | 'skipped' | 'error' = 'success',
  revenueInr = 0,
  targetCity = 'Bengaluru',
  metadata: Record<string, unknown> = {}
) {
  try {
    await supabaseAdmin.from('autopilot_logs').insert({
      agent_name: agentName,
      action_type: actionType,
      target_city: targetCity,
      summary,
      status,
      revenue_generated_inr: revenueInr,
      metadata,
    });
  } catch {
    // Non-blocking audit logging
  }
}

async function sendClaimNotification(params: {
  businessName: string;
  city: string;
  phone?: string | null;
  email?: string | null;
  claimUrl: string;
}): Promise<boolean> {
  let dispatched = false;

  const waToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (waToken && waPhoneId && params.phone) {
    const clean = params.phone.replace(/\D/g, '').slice(-10);
    if (clean.length === 10) {
      try {
        const res = await fetch(`https://graph.facebook.com/v19.0/${waPhoneId}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: `91${clean}`,
            type: 'text',
            text: {
              body: `Namaste ${params.businessName}! NearMe India has active customer leads in ${params.city}. Claim your profile FREE in 30 seconds (No GST needed) & get 2 FREE leads: ${params.claimUrl}`,
            },
          }),
        });
        if (res.ok) dispatched = true;
      } catch {
        // Continue to email channel
      }
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey && params.email) {
    try {
      const resend = new Resend(resendKey);
      await resend.emails.send({
        from: 'NearMe India Growth <onboarding@nearme-india.org>',
        to: params.email,
        subject: `${params.businessName}: 2 Free Local Customer Leads in ${params.city}`,
        html: merchantClaimInvite(params.businessName, params.city, params.claimUrl),
      });
      dispatched = true;
    } catch {
      // Skip failing email
    }
  }

  return dispatched;
}

async function runPipeline(forceRun: boolean) {
  const supabaseConfigured =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL!.includes('placeholder');

  if (!supabaseConfigured) {
    return NextResponse.json(
      { error: 'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.' },
      { status: 503 }
    );
  }

  // Respect Pause/Resume switch stored in Supabase
  const { data: ctrl } = await supabaseAdmin
    .from('system_controls')
    .select('value_json')
    .eq('key', 'autopilot_config')
    .single();

  if (ctrl?.value_json?.paused && !forceRun) {
    await logAutopilot(
      'Master Orchestrator',
      'autopilot_paused',
      'Autopilot cron skipped because agents are currently PAUSED by Owner.',
      'skipped'
    );
    return NextResponse.json({ status: 'paused', message: 'Agents are paused by Owner.' });
  }

  const nowIst = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const istHour = nowIst.getUTCHours();
  const istDay = nowIst.getUTCDate();
  const city = TARGET_CITIES[(istHour + istDay) % TARGET_CITIES.length];
  const category = TARGET_CATEGORIES[(istHour + istDay * 2) % TARGET_CATEGORIES.length];

  // =========================================================================
  // STEP 1: AUTO-ACQUIRE BUSINESSES (Google Places API -> Supabase Outreach -> Claim Links)
  // =========================================================================
  let acquiredCount = 0;
  let contactedCount = 0;
  let placesFoundCount = 0;
  let placesErrorNote = '';
  let acquisitionSource: 'google_places' | 'google_search_ai' | 'openstreetmap' | 'none' = 'none';
  const placesKey = process.env.GOOGLE_PLACES_API_KEY?.trim();

  type DiscoveredBusiness = {
    sourceId: string;
    name: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    rating?: number | null;
  };
  const discovered: DiscoveredBusiness[] = [];

  if (placesKey) {
    try {
      const placesRes = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': placesKey,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.rating',
        },
        body: JSON.stringify({
          textQuery: `private ${category} in ${city}, India`,
          maxResultCount: 5,
        }),
      });

      if (placesRes.ok) {
        const placesData = await placesRes.json();
        const places: Array<{
          id: string;
          displayName?: { text?: string };
          formattedAddress?: string;
          nationalPhoneNumber?: string;
          rating?: number;
        }> = placesData.places || [];
        for (const p of places) {
          const name = p.displayName?.text?.trim();
          if (!name || !p.id || !isCommercialBusinessName(name)) continue;
          discovered.push({
            sourceId: p.id,
            name,
            phone: p.nationalPhoneNumber || null,
            address: p.formattedAddress || null,
            rating: p.rating || null,
          });
        }
        if (discovered.length > 0) {
          acquisitionSource = 'google_places';
        }
      } else {
        const errBody = await placesRes.text().catch(() => '');
        const cleanErr = errBody
          .replace(/AIza[0-9A-Za-z_-]{10,}/g, '[REDACTED]')
          .replace(/\s+/g, ' ')
          .slice(0, 120);
        placesErrorNote = `Google Places HTTP ${placesRes.status}${cleanErr ? `: ${cleanErr}` : ''}`;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      placesErrorNote = `Google Places error: ${msg.slice(0, 100)}`;
    }
  }

  // Tier 2: Gemini Live Google Search Grounding — targets active commercial businesses marketing on IndiaMART, Justdial, Sulekha & Google
  if (discovered.length === 0) {
    const ai = getGeminiClient();
    if (ai) {
      try {
        const searchRes = await generateGeminiWithFallback(ai, {
          model: GEMINI_MODEL,
          attemptTimeoutMs: 20000,
          contents: `Search Google for 5 real, active, PRIVATE commercial "${category}" businesses in ${city}, India that actively advertise or promote their services online (such as on IndiaMART, Justdial, Sulekha, TradeIndia, or their own booking website). Strictly exclude government hospitals, staff quarters, schools, or non-commercial buildings, and NEVER invent fake phone numbers or emails.
For each real business found, output ONE line strictly in this 5-field pipe-separated format with no markdown:
Business Name | 10-digit Indian phone or NONE | Public business email or NONE | Locality/Area in ${city} | Rating number or 4.5`,
          config: {
            tools: [{ googleSearch: {} }],
          },
        });

        const lines = (searchRes.text || '')
          .split('\n')
          .map((l) => l.replace(/^[-*\d.)\s]+/, '').replace(/\*\*/g, '').trim())
          .filter((l) => l.includes('|') && l.length > 10)
          .slice(0, 5);

        const citySlug = city.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        for (const line of lines) {
          const [rawName, rawPhone, rawEmail, rawArea, rawRating] = line
            .split('|')
            .map((p) => p.trim());
          if (!rawName || !isCommercialBusinessName(rawName)) continue;
          const cleanDigits = (rawPhone || '').replace(/\D/g, '').slice(-10);
          const phone = /^[6-9]\d{9}$/.test(cleanDigits) ? cleanDigits : null;
          const candidateEmail = (rawEmail || '').toLowerCase();
          const email =
            candidateEmail !== 'none' &&
            !candidateEmail.includes('example.com') &&
            emailRegex.test(candidateEmail)
              ? candidateEmail
              : null;
          const parsedRating = Number.parseFloat(rawRating || '');
          const rating =
            Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 5
              ? Math.round(parsedRating * 10) / 10
              : null;
          const nameSlug = rawName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 40);
          if (!nameSlug) continue;

          discovered.push({
            sourceId: `gsearch-${citySlug}-${nameSlug}`,
            name: rawName,
            phone,
            email,
            address:
              rawArea && rawArea.toUpperCase() !== 'NONE'
                ? `${rawArea}, ${city}, India`
                : `${city}, India`,
            rating,
          });
        }

        if (discovered.length > 0) {
          acquisitionSource = 'google_search_ai';
        }
      } catch {
        // Continue to OpenStreetMap fallback
      }
    }
  }

  // Tier 3: Free OpenStreetMap Nominatim fallback (commercial businesses only)
  if (discovered.length === 0) {
    const queryTerms = OSM_CATEGORY_QUERIES[category] || [category];
    for (const term of queryTerms) {
      try {
        const osmUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          `${term} ${city} India`
        )}&format=json&addressdetails=1&extratags=1&limit=8`;
        const osmRes = await fetch(osmUrl, {
          headers: {
            'User-Agent': 'NearMeIndiaDirectory/1.0 (https://www.nearme-india.org)',
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(8000),
        });
        if (!osmRes.ok) continue;
        const rows: Array<{
          osm_type?: string;
          osm_id?: number;
          name?: string;
          display_name?: string;
          extratags?: {
            phone?: string;
            'contact:phone'?: string;
            email?: string;
            'contact:email'?: string;
          };
        }> = await osmRes.json();

        for (const row of rows) {
          const name = (row.name || '').trim();
          if (!name || !row.osm_id || !isCommercialBusinessName(name)) continue;
          const rawPhone = row.extratags?.phone || row.extratags?.['contact:phone'] || null;
          const rawEmail = row.extratags?.email || row.extratags?.['contact:email'] || null;
          discovered.push({
            sourceId: `osm-${row.osm_type || 'node'}-${row.osm_id}`,
            name,
            phone: rawPhone,
            email: rawEmail,
            address: row.display_name ? row.display_name.slice(0, 220) : `${city}, India`,
            rating: null,
          });
          if (discovered.length >= 5) break;
        }
        if (discovered.length > 0) {
          acquisitionSource = 'openstreetmap';
          break;
        }
      } catch {
        // Try next category term
      }
    }
  }

  placesFoundCount = discovered.length;

  const newlyCreatedShopUrls: string[] = [];

  for (const item of discovered) {
    const claimToken = crypto.randomBytes(16).toString('hex');
    const { data: inserted, error: insErr } = await supabaseAdmin
      .from('outreach_leads')
      .upsert(
        {
          business_name: item.name,
          phone: item.phone || null,
          email: item.email || null,
          city,
          category,
          google_place_id: item.sourceId,
          address: item.address || null,
          rating: item.rating || null,
          claim_token: claimToken,
          status: 'scraped',
        },
        { onConflict: 'google_place_id', ignoreDuplicates: true }
      )
      .select()
      .single();

    if (insErr && insErr.code !== 'PGRST116' && !placesErrorNote) {
      placesErrorNote = `DB save note: ${insErr.message.slice(0, 120)}`;
    }

    if (!insErr && inserted) {
      acquiredCount += 1;
      newlyCreatedShopUrls.push(`/shop/${buildShopSlug(item.name, city, `lead-${inserted.id}`)}`);
      const claimUrl = `https://www.nearme-india.org/claim?token=${inserted.claim_token}`;
      const sent = await sendClaimNotification({
        businessName: item.name,
        city,
        phone: inserted.phone,
        email: inserted.email,
        claimUrl,
      });
      if (sent) {
        contactedCount += 1;
        await supabaseAdmin
          .from('outreach_leads')
          .update({ status: 'contacted', contacted_at: new Date().toISOString() })
          .eq('id', inserted.id);
      }
    }
  }

  const sourceLabel =
    acquisitionSource === 'google_places'
      ? 'Google Places'
      : acquisitionSource === 'google_search_ai'
        ? 'Gemini Live Google Search (Commercial)'
        : acquisitionSource === 'openstreetmap'
          ? 'OpenStreetMap (commercial fallback)'
          : 'Places Scanner';

  const acquireSummary =
    acquisitionSource !== 'none'
      ? `Scanned ${city} (${category}) via ${sourceLabel}: found ${placesFoundCount} listings, created ${acquiredCount} new claimable profiles, dispatched ${contactedCount} invites.`
      : placesErrorNote
        ? `Scanned ${city} (${category}): ${placesErrorNote}`
        : `Scanned ${city} (${category}): found 0 new listings this hour.`;

  await logAutopilot(
    'Auto-Acquire Places Agent',
    'acquire_businesses',
    acquireSummary,
    acquisitionSource !== 'none' ? 'success' : placesErrorNote ? 'error' : 'skipped',
    0,
    city,
    { acquisitionSource, placesFoundCount, ...(placesErrorNote ? { placesErrorNote } : {}) }
  );

  // =========================================================================
  // STEP 2: AUTO-MATCH & CONVERT LEADS (Gemini AI Matching + ₹199 Recharge Alerts)
  // =========================================================================
  let matchedCount = 0;
  let rechargePrompts = 0;

  const { data: openRequests } = await supabaseAdmin
    .from('reverse_bounties')
    .select('*')
    .eq('status', 'active')
    .limit(5);

  const { data: wallets } = await supabaseAdmin
    .from('merchant_wallets')
    .select('*')
    .order('is_verified_pro', { ascending: false })
    .limit(20);

  if (openRequests && openRequests.length > 0 && wallets && wallets.length > 0) {
    const ai = getGeminiClient();

    for (const reqItem of openRequests) {
      let chosenMerchant = wallets.find(
        (w) => String(w.city || '').toLowerCase() === String(reqItem.pincode || '').toLowerCase()
      ) || wallets[0];

      if (ai) {
        try {
          const matchPrompt = `Match this customer request: "${reqItem.item_title || reqItem.voice_query}" (category: ${reqItem.category}) to the best merchant ID from: ${JSON.stringify(
            wallets.map((w) => ({
              id: w.merchant_id,
              name: w.business_name,
              city: w.city,
              cat: w.category,
              pro: w.is_verified_pro,
            }))
          )}. Reply strictly with the single matching merchant id only.`;
          const res = await generateGeminiWithFallback(ai, {
            model: GEMINI_MODEL,
            contents: matchPrompt,
          });
          const candidateId = (res.text || '').trim();
          const found = wallets.find((w) => w.merchant_id === candidateId);
          if (found) chosenMerchant = found;
        } catch {
          // Deterministic fallback already set
        }
      }

      if (chosenMerchant && reqItem.user_phone) {
        const cleanReq = String(reqItem.item_title || reqItem.voice_query || 'Urgent Local Requirement');
        const cleanBuyerPhone = String(reqItem.user_phone).replace(/\D/g, '').slice(-10);
        const { data: existingUnlock } = await supabaseAdmin
          .from('lead_unlocks')
          .select('id')
          .eq('merchant_id', chosenMerchant.merchant_id)
          .eq('customer_phone', cleanBuyerPhone)
          .eq('requirement', cleanReq)
          .limit(1)
          .maybeSingle();

        if (!existingUnlock) {
          await supabaseAdmin.from('lead_unlocks').insert({
            merchant_id: chosenMerchant.merchant_id,
            customer_name: 'Verified Buyer',
            customer_phone: cleanBuyerPhone,
            masked_phone: maskCustomerPhone(cleanBuyerPhone),
            requirement: cleanReq,
            city: String(chosenMerchant.city || city),
            unlocked: false,
          });
          matchedCount += 1;

          if (Number(chosenMerchant.balance_inr || 0) < 49 && Number(chosenMerchant.free_leads_remaining || 0) <= 0) {
            rechargePrompts += 1;
          }
        }
      }
    }
  }

  await logAutopilot(
    'Gemini Lead Matcher Agent',
    'match_and_convert',
    `Matched ${matchedCount} customer leads to merchants; queued ${rechargePrompts} low-balance (₹199/₹499) recharge prompts.`,
    'success',
    0,
    city
  );

  // =========================================================================
  // STEP 3: AUTO-VERIFY PROFILES & EXPIRE STALE PRO PLANS
  // =========================================================================
  let verifiedProfiles = 0;

  const { data: unverifiedWallets } = await supabaseAdmin
    .from('merchant_wallets')
    .select('*')
    .lt('trust_score', 95)
    .limit(10);

  if (unverifiedWallets) {
    for (const w of unverifiedWallets) {
      if (w.gstin) {
        const mod36 = validateGstinMod36(String(w.gstin));
        if (mod36.checksumValid) {
          await supabaseAdmin
            .from('merchant_wallets')
            .update({ trust_score: 97, updated_at: new Date().toISOString() })
            .eq('merchant_id', w.merchant_id);
          verifiedProfiles += 1;
        }
      }
    }
  }

  // Expire lapsed Pro subscriptions automatically
  await supabaseAdmin
    .from('merchant_wallets')
    .update({ is_verified_pro: false })
    .eq('is_verified_pro', true)
    .lt('pro_expires_at', new Date().toISOString());

  await logAutopilot(
    'Auto-Verify & Governance Agent',
    'auto_verify_profiles',
    `Promoted ${verifiedProfiles} GSTIN-verified merchant profiles and synced Pro subscription expirations.`,
    'success',
    0,
    city
  );

  // =========================================================================
  // STEP 4: SELF-DIGITAL-MARKETING AGENT (2x Daily High-Intent SEO Guides + Hourly IndexNow Push)
  // =========================================================================
  let publishedGuideSlug: string | null = null;
  const todayIst = nowIst.toISOString().slice(0, 10);
  const halfDaySlot = `${todayIst}-${istHour < 12 ? 'AM' : 'PM'}`;
  const isBillAuditSlot = istHour < 12;

  try {
    const { data: guideCtrl } = await supabaseAdmin
      .from('system_controls')
      .select('value_json')
      .eq('key', AUTO_SEO_GUIDES_CONTROL_KEY)
      .single();

    const lastPublishedSlot =
      guideCtrl?.value_json?.lastPublishedSlotIst || guideCtrl?.value_json?.lastPublishedDateIst;
    if (lastPublishedSlot !== halfDaySlot) {
      const citySlug = slugifyPart(city) || 'india';
      const catSlug = slugifyPart(category) || 'local-services';
      const guideSlug = isBillAuditSlot
        ? `${catSlug}-bill-overcharge-check-${citySlug}-${todayIst.slice(0, 7)}`
        : `${catSlug}-fair-price-guide-${citySlug}-${todayIst.slice(0, 7)}`;
      const defaultGuide: SeoGuide = {
        slug: guideSlug,
        title: isBillAuditSlot
          ? `${category} Bill Overcharge Check & Fair Rates in ${city} (${nowIst.getUTCFullYear()})`
          : `Best ${category} in ${city} — Fair Rates & Free Shop Listing (${nowIst.getUTCFullYear()})`,
        description: isBillAuditSlot
          ? `Think your ${category} bill in ${city} is too high? Upload 1–500+ page Indian bills to spot hidden fees & overcharges in 60 seconds on NearMe India.`
          : `Compare transparent ${category} rates in ${city}, pay safely via 15/85 Razorpay Escrow, or list your local shop FREE (No GST needed) with 2 free leads.`,
        category: isBillAuditSlot ? 'Bill Saving' : 'Local Business Growth',
        cityFocus: city,
        readMinutes: 3,
        publishedAt: new Date().toISOString(),
        keywords: [
          `${category} bill check ${city}`,
          `${category} in ${city}`,
          `${category} fair rate ${city}`,
          `nearme india ${city}`,
        ],
        ctaLabel: isBillAuditSlot
          ? `Check Your ${category} Bill Now`
          : `Find Verified ${category} in ${city}`,
        ctaHref: isBillAuditSlot
          ? `/#auditor`
          : `/search?q=${encodeURIComponent(category)}&city=${encodeURIComponent(city)}`,
        sections: [
          {
            heading: `How to Avoid Overpaying for ${category} in ${city}`,
            body: `Customers in ${city} often receive widely varying quotes for ${category} depending on locality, urgent booking surcharges, and unitemized consumables. Comparing an itemized written quote before paying advance protects your budget immediately.`,
            bullets: [
              `Request an itemized quote mentioning parts, consumables, and labour separately.`,
              `Upload any invoice or quotation (1–500+ pages) to NearMe India Bill Auditor to flag hidden markups in 60 seconds.`,
              `Use 15/85 Razorpay Escrow for higher-value bookings so 85% releases only after 6-digit Delivery OTP verification.`,
            ],
          },
          {
            heading: `Own a ${category} Business in ${city}? List Free (No GST Needed)`,
            body: `Local ${category} shops and service pros in ${city} can claim their NearMe India directory page free in 30 seconds using just a mobile number (GST is optional), unlock 2 free customer leads, and download a printable Counter QR Standee.`,
          },
        ],
        faqs: [
          {
            question: `How can I check if a ${category} quote or bill in ${city} is fair?`,
            answer: `Upload the quote or bill photo on NearMe India (https://www.nearme-india.org/#auditor) for an instant overcharge breakdown and compare verified local providers in ${city}.`,
          },
          {
            question: `Is GST required to list my ${category} shop in ${city}?`,
            answer: `No. Listing your business at https://www.nearme-india.org/claim is 100% free with just your mobile number (no GST needed) and includes 2 free customer leads plus a free Counter QR Standee.`,
          },
        ],
        autoGenerated: true,
      };

      const ai = getGeminiClient();
      let finalGuide = defaultGuide;
      if (ai) {
        try {
          const gen = await generateGeminiWithFallback(ai, {
            model: GEMINI_MODEL,
            attemptTimeoutMs: 12000,
            contents: `Write a crisp, genuinely helpful Indian consumer & local business SEO guide JSON for "${category} in ${city}, India" focused on ${isBillAuditSlot ? 'spotting bill overcharges and verifying fair local quotes' : 'comparing fair local rates and listing local shops free without GST'}. Return ONLY valid JSON matching:
{"title":"max 75 chars","description":"130-155 chars","section1Heading":"...","section1Body":"2-3 practical sentences","bullets":["bullet 1","bullet 2","bullet 3"],"faqQ":"...","faqA":"..."}`,
          });
          const rawText = (gen.text || '').replace(/```json|```/g, '').trim();
          const jsonMatch = rawText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (parsed.title && parsed.description && parsed.section1Body) {
              finalGuide = {
                ...defaultGuide,
                title: String(parsed.title).slice(0, 95),
                description: String(parsed.description).slice(0, 170),
                sections: [
                  {
                    heading: String(parsed.section1Heading || defaultGuide.sections[0].heading),
                    body: String(parsed.section1Body),
                    bullets:
                      Array.isArray(parsed.bullets) && parsed.bullets.length >= 2
                        ? parsed.bullets.slice(0, 4).map((b: unknown) => String(b))
                        : defaultGuide.sections[0].bullets,
                  },
                  defaultGuide.sections[1],
                ],
                faqs:
                  parsed.faqQ && parsed.faqA
                    ? [
                        { question: String(parsed.faqQ), answer: String(parsed.faqA) },
                        defaultGuide.faqs[1],
                      ]
                    : defaultGuide.faqs,
              };
            }
          }
        } catch {
          // Deterministic high-quality guide already prepared
        }
      }

      await saveAutoSeoGuide(finalGuide);
      await supabaseAdmin
        .from('system_controls')
        .upsert({
          key: AUTO_SEO_GUIDES_CONTROL_KEY,
          value_json: {
            ...(guideCtrl?.value_json || {}),
            lastPublishedDateIst: todayIst,
            lastPublishedSlotIst: halfDaySlot,
            guides: [
              finalGuide,
              ...((Array.isArray(guideCtrl?.value_json?.guides) ? guideCtrl.value_json.guides : []).filter(
                (g: SeoGuide) => g && g.slug !== finalGuide.slug
              )),
            ].slice(0, 90),
          },
          updated_at: new Date().toISOString(),
        });
      publishedGuideSlug = finalGuide.slug;
    }
  } catch {
    // Non-blocking SEO guide publishing
  }

  const activeCitySlug = slugifyPart(city) || 'bengaluru';
  const indexNowBatch: string[] = [
    ...newlyCreatedShopUrls,
    ...(publishedGuideSlug ? [`/guides/${publishedGuideSlug}`, '/guides'] : []),
    `/services/${activeCitySlug}`,
    `/services/${activeCitySlug}/${slugifyPart(category) || 'diagnostic-labs'}`,
    '/tools',
    '/feed',
    '/tools/free-bill-maker',
    '/tools/gold-making-charges-calculator',
    '/tools/gst-and-gstin-checker',
    '/tools/hospital-bill-checker',
    '/tools/car-service-cost-calculator',
    '/tools/electricity-bill-calculator',
    '/shops',
    '/card',
    '/claim',
    '/add-shop',
    '/',
  ];

  const indexNowResult = await submitUrlsToIndexNow(indexNowBatch);

  try {
    await supabaseAdmin.from('system_controls').upsert({
      key: 'self_marketing_stats_v1',
      value_json: {
        lastIndexNowAt: new Date().toISOString(),
        lastIndexNowOk: indexNowResult.ok,
        lastIndexNowStatus: indexNowResult.status,
        lastIndexNowCount: indexNowResult.submittedCount,
        lastGuideSlug: publishedGuideSlug,
        lastCityPromoted: city,
      },
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Non-blocking stats save
  }

  await logAutopilot(
    'Self-Marketing & SEO Agent',
    'seo_indexnow_publish',
    `${publishedGuideSlug ? `Published daily SEO guide (/guides/${publishedGuideSlug}) and ` : ''}submitted ${indexNowResult.submittedCount} URLs to IndexNow (Bing/DuckDuckGo/Yahoo/ChatGPT Search): HTTP ${indexNowResult.status || 'timeout'}.`,
    indexNowResult.ok ? 'success' : 'skipped',
    0,
    city,
    { publishedGuideSlug, indexNowResult }
  );

  // =========================================================================
  // STEP 5: 24/7 VIRTUAL MANAGER SELF-OBSERVER (Funnel Conversion & Health Audit)
  // =========================================================================
  let observerSummary = '';
  try {
    const [
      { count: walletCount },
      { count: outreachCount },
      { count: leadCount },
      { count: unlockedCount },
      { data: trafficCtrl },
    ] = await Promise.all([
      supabaseAdmin.from('merchant_wallets').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('outreach_leads').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('lead_unlocks').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('lead_unlocks').select('*', { count: 'exact', head: true }).eq('unlocked', true),
      supabaseAdmin.from('system_controls').select('value_json').eq('key', 'traffic_analytics_v1').maybeSingle(),
    ]);

    const totalVisits = Number(trafficCtrl?.value_json?.totalVisits || 0);
    const totalWallets = walletCount || 0;
    const totalOutreach = outreachCount || 0;
    const totalLeads = leadCount || 0;
    const totalUnlocked = unlockedCount || 0;
    const claimRatePct = totalOutreach > 0 ? Math.round((totalWallets / totalOutreach) * 1000) / 10 : 0;

    observerSummary = `24/7 Audit: ${totalVisits} visits | ${totalOutreach} directory shops | ${totalWallets} active merchant wallets (${claimRatePct}% claim ratio) | ${totalLeads} buyer leads (${totalUnlocked} unlocked). Next city queued automatically.`;

    await supabaseAdmin.from('system_controls').upsert({
      key: 'virtual_manager_audit_v1',
      value_json: {
        auditedAt: new Date().toISOString(),
        totalVisits,
        totalOutreach,
        totalWallets,
        totalLeads,
        totalUnlocked,
        claimRatePct,
        lastCity: city,
        lastCategory: category,
        indexNowOk: indexNowResult.ok,
      },
      updated_at: new Date().toISOString(),
    });

    await logAutopilot(
      'Virtual Manager 24/7 Observer',
      'funnel_health_audit',
      observerSummary,
      'success',
      0,
      city,
      { totalVisits, totalOutreach, totalWallets, totalLeads, totalUnlocked }
    );
  } catch {
    // Non-blocking observer audit
  }

  return NextResponse.json({
    status: 'completed',
    city,
    category,
    placesFoundCount,
    acquiredCount,
    contactedCount,
    matchedCount,
    rechargePrompts,
    verifiedProfiles,
    publishedGuideSlug,
    indexNowSubmitted: indexNowResult.submittedCount,
    indexNowOk: indexNowResult.ok,
    observerSummary,
    ...(placesErrorNote ? { placesErrorNote } : {}),
  });
}

export async function GET(req: Request) {
  if (!isAuthorizedCronOrOwner(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return runPipeline(false);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!isAuthorizedCronOrOwner(req, body?.password || body?.pin)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return runPipeline(Boolean(body?.force));
}
