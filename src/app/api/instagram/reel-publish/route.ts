import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { isAuthorizedOwnerRequest, isOwnerPasswordConfigured } from '@/lib/session';
import { supabaseAdmin } from '@/lib/supabase/server';
import {
  isInstagramGraphConfigured,
  loadInstagramAgentState,
  publishReelToInstagram,
  saveInstagramAgentState,
} from '@/lib/instagramAgent';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const REELS_BUCKET = 'instagram-reels';
const MAX_MP4_BYTES = 8 * 1024 * 1024; // 8 MB safety limit

function isAuthorizedCron(req: Request): boolean {
  const secret = (process.env.CRON_SECRET || '').trim();
  if (!secret) return false;
  const authHeader = req.headers.get('authorization') || '';
  const expected = `Bearer ${secret}`;
  if (authHeader.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(authHeader), Buffer.from(expected));
}

function isValidMp4Buffer(buf: Buffer): boolean {
  if (buf.length < 16 || buf.length > MAX_MP4_BYTES) return false;
  // Standard ISO Base Media (MP4) files contain 'ftyp' at byte offset 4..8
  return buf.subarray(4, 8).toString('ascii') === 'ftyp';
}

export async function POST(req: Request) {
  try {
    const cronOk = isAuthorizedCron(req);
    const ownerOk = isOwnerPasswordConfigured() && isAuthorizedOwnerRequest(req);

    if (!cronOk && !ownerOk) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const rawPostId = String(url.searchParams.get('postId') || '').trim();
    const safePostId = /^[a-zA-Z0-9_-]{3,80}$/.test(rawPostId) ? rawPostId : '';
    const force = url.searchParams.get('force') === '1';

    const state = await loadInstagramAgentState();
    const targetPost = safePostId
      ? state.posts.find((p) => p.id === safePostId)
      : state.posts[0];

    if (!targetPost) {
      return NextResponse.json(
        { error: 'No Instagram campaign post found to attach Reel video.' },
        { status: 404 }
      );
    }

    const nowIst = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const todayIst = nowIst.toISOString().slice(0, 10);

    if (!force && state.lastReelDateIst === todayIst && targetPost.reelStatus === 'published') {
      return NextResponse.json({
        ok: true,
        skipped: true,
        summary: `Daily Video Reel already published for ${todayIst}.`,
      });
    }

    const arrayBuf = await req.arrayBuffer();
    const videoBuf = Buffer.from(arrayBuf);
    if (!isValidMp4Buffer(videoBuf)) {
      return NextResponse.json(
        { error: 'Invalid or oversized MP4 video payload (must be valid MP4 <= 8MB).' },
        { status: 400 }
      );
    }

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
    ) {
      return NextResponse.json(
        { error: 'Supabase Storage is not configured in this environment.' },
        { status: 503 }
      );
    }

    // Ensure public bucket exists (idempotent)
    await supabaseAdmin.storage.createBucket(REELS_BUCKET, {
      public: true,
      fileSizeLimit: MAX_MP4_BYTES,
      allowedMimeTypes: ['video/mp4'],
    });

    const objectPath = `${targetPost.id}.mp4`;
    const { error: uploadErr } = await supabaseAdmin.storage
      .from(REELS_BUCKET)
      .upload(objectPath, videoBuf, {
        contentType: 'video/mp4',
        upsert: true,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: `Failed to store Reel MP4: ${uploadErr.message}` },
        { status: 500 }
      );
    }

    const { data: pubUrlData } = supabaseAdmin.storage
      .from(REELS_BUCKET)
      .getPublicUrl(objectPath);

    const publicVideoUrl = pubUrlData.publicUrl;
    targetPost.reelVideoUrl = publicVideoUrl;
    targetPost.reelStatus = 'ready';
    targetPost.reelError = undefined;

    let publishedLive = false;
    const connected = isInstagramGraphConfigured();

    if (connected) {
      const pub = await publishReelToInstagram(targetPost, publicVideoUrl);
      if (pub.ok) {
        targetPost.reelStatus = 'published';
        targetPost.reelMediaId = pub.mediaId;
        targetPost.reelPermalink = pub.permalink;
        targetPost.reelError = undefined;
        state.totalReelsPublished = Number(state.totalReelsPublished || 0) + 1;
        state.lastReelDateIst = todayIst;
        publishedLive = true;
      } else {
        targetPost.reelStatus = 'error';
        targetPost.reelError = pub.error;
      }
    } else {
      state.lastReelDateIst = todayIst;
    }

    const summary = publishedLive
      ? `Auto-rendered & published 15s Video Reel "${targetPost.slides[0].headline}" live to @nearme_india!`
      : connected
        ? `Rendered 15s Video Reel MP4 (Meta Reel publish warning: ${targetPost.reelError || 'retry pending'}).`
        : `Rendered 15s vertical 1080×1920 Video Reel MP4 for "${targetPost.slides[0].headline}" — ready in Owner Console (connect Meta token for automatic Reel publishing).`;

    state.lastRunAt = new Date().toISOString();
    state.lastStatusSummary = summary;
    await saveInstagramAgentState(state);

    try {
      await supabaseAdmin.from('autopilot_logs').insert({
        agent_name: 'Instagram AI Video Reel Agent (@nearme_india)',
        action_type: publishedLive ? 'instagram_reel_published' : 'instagram_reel_rendered',
        target_city: targetPost.cityFocus || 'All India',
        summary,
        status: targetPost.reelStatus === 'error' ? 'failed' : 'success',
        revenue_generated_inr: 0,
      });
    } catch {
      // Non-blocking log
    }

    return NextResponse.json({
      ok: true,
      connected,
      publishedLive,
      reelVideoUrl: publicVideoUrl,
      summary,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unexpected Reel publish error' },
      { status: 500 }
    );
  }
}
