import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-10);
  if (digits.length < 4) return '+91 98XXXXXX10';
  return `+91 ${digits.slice(0, 2)}XXXXXX${digits.slice(-2)}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const customerName = String(body.customerName || 'Verified Buyer').trim().slice(0, 80);
    const cleanPhone = String(body.phone || '').replace(/\D/g, '').slice(-10);
    const requirement = String(body.requirement || '').trim().slice(0, 300);
    const city = String(body.city || 'Bengaluru').trim().slice(0, 60);
    const category = String(body.category || 'Local Services').trim().slice(0, 80);
    const shopName = String(body.shopName || '').trim().slice(0, 100);
    const merchantId =
      typeof body.merchantId === 'string' && /^m-[6-9]\d{9}$/.test(body.merchantId.trim())
        ? body.merchantId.trim()
        : null;

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }

    if (requirement.length < 4) {
      return NextResponse.json(
        { error: 'Briefly describe what service or quote you need.' },
        { status: 400 }
      );
    }

    const supabaseConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL!.includes('placeholder');

    let routedToMerchant = false;

    if (supabaseConfigured) {
      // 1. If the shop is a claimed merchant wallet, create a masked lead directly in lead_unlocks
      if (merchantId) {
        const { data: existingLead } = await supabaseAdmin
          .from('lead_unlocks')
          .select('id')
          .eq('merchant_id', merchantId)
          .eq('customer_phone', cleanPhone)
          .eq('requirement', requirement)
          .limit(1)
          .maybeSingle();

        if (!existingLead) {
          const { error: leadErr } = await supabaseAdmin.from('lead_unlocks').insert({
            merchant_id: merchantId,
            customer_name: customerName || 'Verified Buyer',
            customer_phone: cleanPhone,
            masked_phone: maskPhone(cleanPhone),
            requirement: shopName ? `[${shopName}] ${requirement}` : requirement,
            city,
            unlocked: false,
          });
          if (!leadErr) routedToMerchant = true;
        } else {
          routedToMerchant = true;
        }
      }

      // 2. Also enqueue as an active reverse bounty so our 24/7 Gemini Lead Matcher routes it to verified local pros
      try {
        await supabaseAdmin.from('reverse_bounties').insert({
          user_phone: cleanPhone,
          pincode: city,
          category,
          item_title: shopName ? `${shopName}: ${requirement}` : requirement,
          voice_query: requirement,
          status: 'active',
        });
      } catch {
        // Optional table — non-blocking
      }

      // 3. Log inbound buyer inquiry in Owner Portal autopilot feed
      try {
        await supabaseAdmin.from('autopilot_logs').insert({
          agent_name: 'Inbound Shop Lead Agent',
          action_type: 'buyer_quote_requested',
          target_city: city,
          summary: `New buyer quote request for ${shopName || category} in ${city}: "${requirement.slice(0, 70)}" (${maskPhone(cleanPhone)}).`,
          status: 'success',
          revenue_generated_inr: 0,
        });
      } catch {
        // Non-blocking audit log
      }
    }

    return NextResponse.json({
      ok: true,
      routedToMerchant,
      maskedPhone: maskPhone(cleanPhone),
      message: 'Quote request sent! Verified local providers will contact you shortly.',
    });
  } catch {
    return NextResponse.json({ error: 'Could not submit quote request. Please retry.' }, { status: 400 });
  }
}
