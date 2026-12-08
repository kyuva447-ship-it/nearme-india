import { ImageResponse } from 'next/og';
import { loadInstagramAgentState, type InstagramSlide } from '@/lib/instagramAgent';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const FALLBACK_SLIDE: InstagramSlide = {
  slideNumber: 1,
  eyebrow: 'NEARME INDIA • FREE MONEY-SAVING TOOLS',
  headline: 'Stop Overpaying on Any Indian Bill',
  highlightStat: '6 Free Tools • Zero Login',
  body: 'Check 22K gold making charges, hospital bill markups, fake GSTINs, garage quotes, or create free WhatsApp shop bills.',
  bullets: [
    '100% Free on Android & iPhone',
    'No GST Needed for Small Shop Listings',
    'Link in @nearme_india Bio -> nearme-india.org/tools',
  ],
  accentHex: '#10b981',
};

export async function GET(
  req: Request,
  context: { params: { id: string } }
) {
  const rawId = String(context.params?.id || '').trim();
  const safeId = /^[a-zA-Z0-9_-]{3,80}$/.test(rawId) ? rawId : '';
  const url = new URL(req.url);
  const slideParam = Number(url.searchParams.get('slide') || '1');
  const slideIdx = slideParam === 2 ? 1 : slideParam === 3 ? 2 : 0;

  let slide: InstagramSlide = FALLBACK_SLIDE;
  let ctaPath = '/tools';

  if (safeId) {
    try {
      const state = await loadInstagramAgentState();
      const post = state.posts.find((p) => p.id === safeId);
      if (post && post.slides[slideIdx]) {
        slide = post.slides[slideIdx];
        ctaPath = post.ctaPath || '/tools';
      }
    } catch {
      // Serve clean fallback graphic
    }
  }

  const accent = /^#[0-9a-fA-F]{6}$/.test(slide.accentHex) ? slide.accentHex : '#10b981';
  const slideNum = slideIdx + 1;

  return new ImageResponse(
    (
      <div
        style={{
          width: '1080px',
          height: '1350px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(155deg, #020617 0%, #0f172a 55%, #064e3b 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Bar: Handle + Slide Counter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '2px solid rgba(148,163,184,0.22)',
            paddingBottom: '28px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '14px',
                background: accent,
                color: '#020617',
                fontSize: '30px',
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              N
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '30px', fontWeight: 900, color: '#ffffff' }}>
                @nearme_india
              </span>
              <span style={{ fontSize: '20px', fontWeight: 600, color: '#94a3b8' }}>
                nearme-india.org
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '12px 24px',
              borderRadius: '999px',
              background: 'rgba(15,23,42,0.85)',
              border: `2px solid ${accent}`,
              fontSize: '22px',
              fontWeight: 800,
              color: accent,
            }}
          >
            {`SLIDE ${slideNum} / 3`}
          </div>
        </div>

        {/* Center Hero Block */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <div
            style={{
              display: 'flex',
              fontSize: '26px',
              fontWeight: 800,
              color: accent,
              letterSpacing: '3px',
            }}
          >
            {slide.eyebrow}
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: '74px',
              fontWeight: 900,
              lineHeight: 1.1,
              color: '#ffffff',
            }}
          >
            {slide.headline}
          </div>

          {/* High-Contrast Highlight Stat Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '28px 36px',
              borderRadius: '26px',
              background: 'rgba(15,23,42,0.9)',
              border: `3px solid ${accent}`,
            }}
          >
            <span style={{ fontSize: '44px', fontWeight: 900, color: accent }}>
              {slide.highlightStat}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: '32px',
              lineHeight: 1.4,
              color: '#e2e8f0',
              fontWeight: 500,
            }}
          >
            {slide.body}
          </div>

          {/* Crisp Bullet List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginTop: '8px' }}>
            {slide.bullets.slice(0, 3).map((b, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '18px',
                  padding: '20px 26px',
                  borderRadius: '18px',
                  background: 'rgba(30,41,59,0.72)',
                  border: '1px solid rgba(148,163,184,0.22)',
                  fontSize: '28px',
                  fontWeight: 700,
                  color: '#f8fafc',
                }}
              >
                <span style={{ color: accent, fontWeight: 900 }}>✓</span>
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Swipe / Link-in-Bio Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid rgba(148,163,184,0.22)',
            paddingTop: '28px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '24px', fontWeight: 800, color: '#6ee7b7' }}>
              LINK IN BIO • 100% FREE
            </span>
            <span style={{ fontSize: '22px', fontWeight: 600, color: '#cbd5e1' }}>
              {`www.nearme-india.org${ctaPath}`}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px 32px',
              borderRadius: '18px',
              background: accent,
              color: '#020617',
              fontSize: '26px',
              fontWeight: 900,
            }}
          >
            {slideNum < 3 ? 'SWIPE NEXT ->' : 'SAVE & SHARE'}
          </div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
    }
  );
}
