import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

const TRAFFIC_STATS_KEY = 'traffic_analytics_v1';

interface TrafficStatsPayload {
  totalVisits: number;
  todayDateIst: string;
  todayVisits: number;
  sources: Record<string, number>;
  topPages: Record<string, number>;
  lastVisitAt: string;
}

function classifySource(referrer: string, refCode: string, utmSource: string): string {
  const utm = utmSource.toLowerCase();
  if (utm.includes('whatsapp') || utm === 'wa') return 'WhatsApp';
  if (utm.includes('telegram') || utm === 'tg') return 'Telegram';
  if (utm.includes('instagram') || utm === 'ig') return 'Instagram';
  if (utm.includes('facebook') || utm === 'fb') return 'Facebook';
  if (utm.includes('youtube') || utm === 'yt') return 'YouTube';
  if (refCode) return 'Shop Referral';
  const r = referrer.toLowerCase();
  if (!r) return 'Direct';
  if (r.includes('google.')) return 'Google Search';
  if (r.includes('bing.') || r.includes('duckduckgo.') || r.includes('yahoo.')) return 'Bing / IndexNow';
  if (r.includes('chatgpt.') || r.includes('perplexity.') || r.includes('claude.')) return 'AI Search';
  if (r.includes('whatsapp') || r.includes('wa.me')) return 'WhatsApp';
  if (r.includes('t.me') || r.includes('telegram.')) return 'Telegram';
  if (r.includes('instagram.')) return 'Instagram';
  if (r.includes('facebook.') || r.includes('fb.com') || r.includes('m.facebook')) return 'Facebook';
  if (r.includes('t.co') || r.includes('linkedin.') || r.includes('youtube.')) {
    return 'Social Media';
  }
  return 'Web Referral';
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawPath = typeof body?.path === 'string' ? body.path.trim() : '/';
    const cleanPath = rawPath.startsWith('/') ? rawPath.slice(0, 80) : '/';
    const referrer = typeof body?.referrer === 'string' ? body.referrer.slice(0, 200) : '';
    const refCode = typeof body?.ref === 'string' ? body.ref.trim().slice(0, 40) : '';
    const utmSource = typeof body?.utmSource === 'string' ? body.utmSource.trim().slice(0, 40) : '';

    // Skip owner/api internal routes from public visitor counts
    if (cleanPath.startsWith('/owner') || cleanPath.startsWith('/api')) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
    ) {
      return NextResponse.json({ ok: true });
    }

    const todayIst = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const source = classifySource(referrer, refCode, utmSource);
    const pageBucket = cleanPath.startsWith('/shop/')
      ? '/shop/[profile]'
      : cleanPath.startsWith('/guides/')
        ? '/guides/[article]'
        : cleanPath.startsWith('/services/')
          ? '/services/[city]'
          : cleanPath;

    const { data: existing } = await supabaseAdmin
      .from('system_controls')
      .select('value_json')
      .eq('key', TRAFFIC_STATS_KEY)
      .single();

    const prev: TrafficStatsPayload = {
      totalVisits: Number(existing?.value_json?.totalVisits || 0),
      todayDateIst: String(existing?.value_json?.todayDateIst || todayIst),
      todayVisits: Number(existing?.value_json?.todayVisits || 0),
      sources:
        existing?.value_json?.sources && typeof existing.value_json.sources === 'object'
          ? { ...existing.value_json.sources }
          : {},
      topPages:
        existing?.value_json?.topPages && typeof existing.value_json.topPages === 'object'
          ? { ...existing.value_json.topPages }
          : {},
      lastVisitAt: new Date().toISOString(),
    };

    const nextTodayVisits = prev.todayDateIst === todayIst ? prev.todayVisits + 1 : 1;
    prev.totalVisits += 1;
    prev.todayDateIst = todayIst;
    prev.todayVisits = nextTodayVisits;
    prev.sources[source] = Number(prev.sources[source] || 0) + 1;
    prev.topPages[pageBucket] = Number(prev.topPages[pageBucket] || 0) + 1;
    prev.lastVisitAt = new Date().toISOString();

    await supabaseAdmin.from('system_controls').upsert({
      key: TRAFFIC_STATS_KEY,
      value_json: prev,
      updated_at: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
