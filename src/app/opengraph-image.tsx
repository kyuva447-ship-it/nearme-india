import { ImageResponse } from 'next/og';

export const alt =
  'NearMe India — Spot Hidden Bill Overcharges, Free Shop Listing (No GST Needed) & 15/85 UPI Escrow';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OGImage() {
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
            'radial-gradient(circle at 15% 15%, rgba(16, 185, 129, 0.28) 0%, transparent 45%), radial-gradient(circle at 85% 85%, rgba(6, 182, 212, 0.25) 0%, transparent 45%)',
          padding: '54px 64px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Brand + Free Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '18px',
                background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#020617',
                fontSize: '38px',
                fontWeight: 900,
              }}
            >
              N
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span
                style={{
                  color: '#ffffff',
                  fontSize: '36px',
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                }}
              >
                NearMe India
              </span>
              <span
                style={{
                  color: '#34d399',
                  fontSize: '18px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                }}
              >
                WWW.NEARME-INDIA.ORG
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              padding: '12px 24px',
              borderRadius: '14px',
              backgroundColor: 'rgba(16, 185, 129, 0.16)',
              border: '2px solid rgba(52, 211, 153, 0.6)',
              color: '#a7f3d0',
              fontSize: '20px',
              fontWeight: 800,
              letterSpacing: '0.04em',
            }}
          >
            FREE TO START • NO GST NEEDED
          </div>
        </div>

        {/* Main Scroll-Stopping Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              color: '#ffffff',
              fontSize: '58px',
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
            }}
          >
            Stop Overpaying on Any Indian Bill.
          </div>
          <div
            style={{
              color: '#67e8f9',
              fontSize: '34px',
              fontWeight: 700,
              lineHeight: 1.25,
            }}
          >
            Hospital, Car Garage, Gold, Pharmacy &amp; B2B Bills + Free Local Shop Leads
          </div>
        </div>

        {/* 3 Proof Value Blocks */}
        <div style={{ display: 'flex', gap: '20px', width: '100%' }}>
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              padding: '20px 24px',
              borderRadius: '18px',
              backgroundColor: 'rgba(15, 23, 42, 0.92)',
              border: '2px solid rgba(6, 182, 212, 0.45)',
            }}
          >
            <span style={{ color: '#22d3ee', fontSize: '24px', fontWeight: 900 }}>
              1–500+ Page Bill Check
            </span>
            <span style={{ color: '#cbd5e1', fontSize: '18px', fontWeight: 600 }}>
              Spot hidden markups in 60 sec
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              padding: '20px 24px',
              borderRadius: '18px',
              backgroundColor: 'rgba(15, 23, 42, 0.92)',
              border: '2px solid rgba(16, 185, 129, 0.45)',
            }}
          >
            <span style={{ color: '#34d399', fontSize: '24px', fontWeight: 900 }}>
              Free Shop + 2 Leads
            </span>
            <span style={{ color: '#cbd5e1', fontSize: '18px', fontWeight: 600 }}>
              Mobile only + Free Counter QR
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              padding: '20px 24px',
              borderRadius: '18px',
              backgroundColor: 'rgba(15, 23, 42, 0.92)',
              border: '2px solid rgba(251, 191, 36, 0.45)',
            }}
          >
            <span style={{ color: '#fbbf24', fontSize: '24px', fontWeight: 900 }}>
              15/85 UPI Escrow
            </span>
            <span style={{ color: '#cbd5e1', fontSize: '18px', fontWeight: 600 }}>
              Pay 85% only on Delivery OTP
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
