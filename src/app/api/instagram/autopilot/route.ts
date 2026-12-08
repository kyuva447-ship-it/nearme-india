import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { isAuthorizedOwnerRequest, isOwnerPasswordConfigured } from '@/lib/session';
import {
  isInstagramGraphConfigured,
  loadInstagramAgentState,
  publishCarouselToInstagram,
  runAutonomousInstagramCycle,
  saveInstagramAgentState,
} from '@/lib/instagramAgent';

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
    const result = await runAutonomousInstagramCycle();
    return NextResponse.json({
      ok: true,
      connected: isInstagramGraphConfigured(),
      publishedLive: result.publishedLive,
      commentsReplied: result.commentsReplied,
      summary: result.summary,
      latestPostId: result.createdPost?.id || result.state.posts[0]?.id || null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Instagram autopilot cycle failed' },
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

    const action = typeof body.action === 'string' ? body.action : 'run';

    if (action === 'toggle_enabled') {
      const state = await loadInstagramAgentState();
      state.enabled = Boolean(body.enabled);
      state.lastStatusSummary = state.enabled
        ? 'Instagram AI Agent resumed (24/7 autonomous schedule).'
        : 'Instagram AI Agent paused by owner.';
      await saveInstagramAgentState(state);
      return NextResponse.json({
        ok: true,
        connected: isInstagramGraphConfigured(),
        instagramAgent: state,
      });
    }

    if (action === 'publish_post') {
      const postId = typeof body.postId === 'string' ? body.postId.trim() : '';
      const state = await loadInstagramAgentState();
      const target = state.posts.find((p) => p.id === postId);
      if (!target) {
        return NextResponse.json({ error: 'Post not found in queue' }, { status: 404 });
      }
      const pub = await publishCarouselToInstagram(target);
      if (pub.ok) {
        target.status = 'published';
        target.publishedAt = new Date().toISOString();
        target.igMediaId = pub.mediaId;
        target.igPermalink = pub.permalink;
        target.errorMessage = undefined;
        state.totalAutoPublished += 1;
        state.lastStatusSummary = `Published "${target.slides[0].headline}" live to @nearme_india!`;
      } else {
        target.status = 'error';
        target.errorMessage = pub.error;
        state.lastStatusSummary = `Publish failed: ${pub.error}`;
      }
      state.lastRunAt = new Date().toISOString();
      await saveInstagramAgentState(state);
      return NextResponse.json({
        ok: pub.ok,
        error: pub.error,
        connected: isInstagramGraphConfigured(),
        instagramAgent: state,
      });
    }

    // Default: run autonomous Instagram cycle (with optional forceGenerate from Owner button)
    const result = await runAutonomousInstagramCycle({
      forceGenerate: Boolean(body.forceGenerate),
      forcePublish: Boolean(body.forcePublish),
    });

    return NextResponse.json({
      ok: true,
      connected: isInstagramGraphConfigured(),
      publishedLive: result.publishedLive,
      commentsReplied: result.commentsReplied,
      summary: result.summary,
      instagramAgent: result.state,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Instagram autopilot request failed' },
      { status: 500 }
    );
  }
}
