import { ImageResponse } from 'next/og';
import { fetchPublicShopBySlug } from '@/lib/shopDirectory';

export const alt = 'Verified Local Shop on NearMe India';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function ShopOGImage({
  params,
}: {
  params: { slug: string };
}) {
  const shop = await fetchPublicShopBySlug(params.slug).catch(() => null);
  const name = (shop?.businessName || 'Verified Local Shop').slice(0, 46);
  const category = (shop?.category || 'Local Services').slice(0, 36);
  const city = (shop?.city || 'India').slice(0, 28);
  const trustScore = shop?.trustScore ?? 90;
  const badgeText = shop?.gstVerified
    ? 'GSTIN + MOBILE VERIFIED'
    : shop?.isClaimed
      ? 'VERIFIED NEARME PARTNER'
      : 'FREE QUOTE • 15/85 ESCROW';

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#020617',
          backgroundImage:
            'radial-gradient(circle at 12% 18%, rgba(16, 185, 129, 0.30) 0%, transparent 45%), radial-gradient(circle at 88% 85%, rgba(6, 182, 212, 0.25) 0%, transparent 45%)',
          padding: '54px 64px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#020617',
                fontSize: '34px',
                fontWeight: 900,
              }}
            >
              N
            </div>
            <span style={{ color: '#e2e8f0', fontSize: '28px', fontWeight: 800 }}>
              NearMe India
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              padding: '10px 22px',
              borderRadius: '12px',
              backgroundColor: 'rgba(16, 185, 129, 0.16)',
              border: '2px solid rgba(52, 211, 153, 0.6)',
              color: '#a7f3d0',
              fontSize: '18px',
              fontWeight: 800,
              letterSpacing: '0.06em',
            }}
          >
            {badgeText}
          </div>
        </div>

        {/* Center: Dynamic Shop Identity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <span
            style={{
              color: '#22d3ee',
              fontSize: '26px',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            {category} • {city}, India
          </span>
          <div
            style={{
              color: '#ffffff',
              fontSize: name.length > 28 ? '54px' : '64px',
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
            }}
          >
            {name}
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            padding: '22px 28px',
            borderRadius: '20px',
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            border: '2px solid rgba(16, 185, 129, 0.4)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: '#94a3b8', fontSize: '16px', fontWeight: 700 }}>
                TRUST SCORE
              </span>
              <span style={{ color: '#34d399', fontSize: '34px', fontWeight: 900 }}>
                {trustScore}%
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: '#94a3b8', fontSize: '16px', fontWeight: 700 }}>
                BUYER PROTECTION
              </span>
              <span style={{ color: '#ffffff', fontSize: '24px', fontWeight: 800 }}>
                Free Quote • 15/85 UPI Escrow
              </span>
            </div>
          </div>

          <span style={{ color: '#67e8f9', fontSize: '22px', fontWeight: 800 }}>
            nearme-india.org
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
