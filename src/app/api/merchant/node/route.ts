import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { getVerifiedSessionPhone } from '@/lib/session';

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
  );
}

export async function GET(req: Request) {
  const sessionPhone = getVerifiedSessionPhone();
  if (!sessionPhone) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const orderId = (searchParams.get('orderId') || '').trim();

  if (orderId) {
    if (orderId.length > 120) {
      return NextResponse.json({ error: 'Invalid Order ID' }, { status: 400 });
    }
    if (!hasSupabaseConfig()) {
      return NextResponse.json({ verified: false });
    }
    try {
      const { data } = await supabaseAdmin
        .from('autonomous_treasury_ledger')
        .select('status')
        .eq('razorpay_order_id', orderId)
        .maybeSingle();

      return NextResponse.json({ verified: data?.status === 'PAID' });
    } catch {
      return NextResponse.json({ verified: false });
    }
  }

  if (!hasSupabaseConfig()) {
    return NextResponse.json({
      kycVerified: false,
      pincode: '560001',
      floorMargin: 15,
    });
  }

  try {
    const { data } = await supabaseAdmin
      .from('merchant_autopilot_nodes')
      .select('kyc_verified, pincode, floor_margin_pct')
      .eq('phone', sessionPhone)
      .maybeSingle();

    return NextResponse.json({
      kycVerified: Boolean(data?.kyc_verified),
      pincode: typeof data?.pincode === 'string' && data.pincode ? data.pincode : '560001',
      floorMargin: Number.isFinite(Number(data?.floor_margin_pct)) ? Number(data?.floor_margin_pct) : 15,
    });
  } catch {
    return NextResponse.json({
      kycVerified: false,
      pincode: '560001',
      floorMargin: 15,
    });
  }
}

export async function POST(req: Request) {
  const sessionPhone = getVerifiedSessionPhone();
  if (!sessionPhone) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const pincode = String(body.pincode || '').replace(/\D/g, '').slice(0, 6);
    const rawMargin = Number(body.floorMargin);
    const floorMargin = Number.isFinite(rawMargin)
      ? Math.min(80, Math.max(1, Math.round(rawMargin)))
      : 15;

    if (!/^\d{6}$/.test(pincode)) {
      return NextResponse.json({ error: 'Valid 6-digit Indian pincode required' }, { status: 400 });
    }

    if (hasSupabaseConfig()) {
      const { error } = await supabaseAdmin.from('merchant_autopilot_nodes').upsert({
        phone: sessionPhone,
        pincode,
        floor_margin_pct: floorMargin,
        auto_bid_active: true,
      });
      if (error) {
        return NextResponse.json({ error: 'Could not save node configuration' }, { status: 500 });
      }
    }

    return NextResponse.json({
      ok: true,
      pincode,
      floorMargin,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid configuration payload' }, { status: 400 });
  }
}
