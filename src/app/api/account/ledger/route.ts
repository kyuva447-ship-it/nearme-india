import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { getVerifiedSessionPhone } from '@/lib/session';

export async function GET() {
  const sessionPhone = getVerifiedSessionPhone();
  if (!sessionPhone) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
  ) {
    return NextResponse.json({ entries: [] });
  }

  try {
    const { data } = await supabaseAdmin
      .from('autonomous_treasury_ledger')
      .select('id, gross_inr, status, created_at')
      .eq('user_phone', sessionPhone)
      .order('created_at', { ascending: false })
      .limit(50);

    const entries = (data || []).map((row) => ({
      id: String(row.id),
      amountInr: Number(row.gross_inr || 0),
      status: String(row.status || 'RECORDED'),
      createdAt: row.created_at || new Date().toISOString(),
    }));

    return NextResponse.json({ entries });
  } catch {
    return NextResponse.json({ entries: [] });
  }
}
