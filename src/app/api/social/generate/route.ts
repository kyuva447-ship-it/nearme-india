import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getGeminiClient } from '@/lib/gemini';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 45;

// Sliding-window rate limit (15 requests per minute per IP)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 15;
const ipBuckets = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const recent = (ipBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipBuckets.set(ip, recent);
    return false;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);
  if (ipBuckets.size > 1500) {
    for (const [k, v] of ipBuckets.entries()) {
      if (v.every((ts) => now - ts >= RATE_WINDOW_MS)) ipBuckets.delete(k);
    }
  }
  return true;
}

const requestSchema = z.object({
  topic: z.string().trim().min(3, 'Enter a short topic or offer for your social post.').max(400),
  city: z.string().trim().max(60).optional(),
  language: z.enum(['EN', 'HI', 'TE', 'TA', 'KN', 'MR']).default('EN'),
});

const LANG_LABEL: Record<string, string> = {
  EN: 'clear everyday Indian English',
  HI: 'natural Hindi (Devanagari) with simple Hinglish terms where helpful',
  TE: 'natural Telugu script',
  TA: 'natural Tamil script',
  KN: 'natural Kannada script',
  MR: 'natural Marathi (Devanagari)',
};

const SOCIAL_PACK_SCHEMA = {
  type: 'object',
  properties: {
    campaignTitle: { type: 'string' },
    instagramCaption: { type: 'string' },
    instagramHashtags: { type: 'string' },
    carouselSlides: {
      type: 'array',
      items: { type: 'string' },
    },
    facebookPost: { type: 'string' },
    whatsappBroadcast: { type: 'string' },
    reelScript15s: { type: 'string' },
  },
  required: [
    'campaignTitle',
    'instagramCaption',
    'instagramHashtags',
    'carouselSlides',
    'facebookPost',
    'whatsappBroadcast',
    'reelScript15s',
  ],
};

export async function POST(req: Request) {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  const ip = forwarded.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many generations right now. Please wait 1 minute and retry.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid input.' },
      { status: 400 }
    );
  }

  const ai = getGeminiClient();
  if (!ai) {
    return NextResponse.json(
      { error: 'AI service key (GEMINI_API_KEY) is not configured on the server.' },
      { status: 503 }
    );
  }

  const { topic, city, language } = parsed.data;
  const cityLine = city && city !== 'All India' ? `Target city: ${city}, India.` : 'Target audience: Pan-India.';

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: `You are the Social Media Growth Director for NearMe India (https://www.nearme-india.org, Instagram @nearme_india).
Write in ${LANG_LABEL[language] || LANG_LABEL.EN}.
${cityLine}
Brand context: NearMe India helps Indian families catch overcharges on hospital/garage/gold/pharmacy bills, run 6 free live AI agents at https://www.nearme-india.org/agents, and helps small Indian shopkeepers list free without GST + get free WhatsApp bill maker & QR cards. Right now everything is 100% free during the 1-Month Launch Offer.
Rules:
- Make every post punchy, relatable for Indian middle-class families and local shop owners, with concrete ₹ examples.
- Include https://www.nearme-india.org naturally in Facebook and WhatsApp posts, and "Link in @nearme_india bio (nearme-india.org)" in Instagram.
- carouselSlides must contain exactly 3 short slide headlines (max 14 words each).
- Never invent fake phone numbers or fake testimonials.`,
      input: `Generate a complete multi-platform social media campaign pack (Instagram, Facebook, WhatsApp, and 15-second Reel script) for this topic: ${topic}`,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: SOCIAL_PACK_SCHEMA,
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'The AI did not return a social pack. Please retry.' },
        { status: 502 }
      );
    }

    const pack = JSON.parse(rawText);
    return NextResponse.json({ ok: true, pack }, { status: 200 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(msg)) {
      return NextResponse.json(
        { error: 'Server AI credentials could not be verified. Check GEMINI_API_KEY.' },
        { status: 502 }
      );
    }
    if (/RESOURCE_EXHAUSTED|429/i.test(msg)) {
      return NextResponse.json(
        { error: 'AI service is busy right now. Please retry in 15 seconds.' },
        { status: 429 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to generate social pack. Please retry.' },
      { status: 500 }
    );
  }
}
