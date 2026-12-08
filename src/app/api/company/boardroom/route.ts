import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { isAuthorizedOwnerRequest, isOwnerPasswordConfigured } from '@/lib/session';
import { runAICompanyBoardroomCycle } from '@/lib/aiCompanyEngine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function isAuthorizedCron(req: Request): boolean {
  const secret = (process.env.CRON_SECRET || '').trim();
  if (!secret) return false;
  const authHeader = req.headers.get('authorization') || '';
  const expected = `Bearer ${secret}`;
  if (authHeader.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(authHeader), Buffer.from(expected));
}

export async function GET(req: Request) {
  const cronOk = isAuthorizedCron(req);
  const ownerOk = isOwnerPasswordConfigured() && isAuthorizedOwnerRequest(req);

  if (!cronOk && !ownerOk) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const boardroom = await runAICompanyBoardroomCycle();
    return NextResponse.json({
      ok: true,
      boardroom,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'AI Company cycle failed' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const cronOk = isAuthorizedCron(req);
    const ownerOk =
      isOwnerPasswordConfigured() &&
      isAuthorizedOwnerRequest(req, typeof body.password === 'string' ? body.password : undefined);

    if (!cronOk && !ownerOk) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const boardroom = await runAICompanyBoardroomCycle({
      forceBulletin: Boolean(body.forceBulletin),
    });

    return NextResponse.json({
      ok: true,
      boardroom,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'AI Company boardroom request failed' },
      { status: 500 }
    );
  }
}
