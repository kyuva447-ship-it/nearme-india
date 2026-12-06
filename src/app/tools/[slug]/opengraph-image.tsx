import { ImageResponse } from 'next/og';
import { getFreeToolBySlug } from '@/lib/freeToolsRegistry';

export const runtime = 'edge';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function ToolOpenGraphImage({ params }: { params: { slug: string } }) {
  const tool = getFreeToolBySlug(params.slug);
  const title = tool?.headline || 'Free India Bill & Fair-Rate Tools';
  const badge = tool?.ogBadge || '100% FREE INDIA MONEY-SAVING TOOL';
  const accent = tool?.ogAccentHex || '#10b981';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background: 'linear-gradient(135deg, #020617 0%, #0f172a 55%, #064e3b 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: accent,
              letterSpacing: 2,
            }}
          >
            {badge}
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: '#e2e8f0',
            }}
          >
            NearMe India
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div
            style={{
              fontSize: 54,
              fontWeight: 900,
              lineHeight: 1.14,
              color: '#ffffff',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 26,
              color: '#cbd5e1',
              lineHeight: 1.4,
            }}
          >
            100% Free • Instant on Mobile • Zero Login • Share on WhatsApp
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid rgba(148,163,184,0.25)',
            paddingTop: 24,
            fontSize: 24,
            fontWeight: 800,
            color: '#6ee7b7',
          }}
        >
          <span>nearme-india.org/tools/{params.slug}</span>
          <span style={{ color: '#fde68a' }}>TRY FREE NOW →</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
