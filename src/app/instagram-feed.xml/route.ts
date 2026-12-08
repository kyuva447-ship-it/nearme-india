import { NextResponse } from 'next/server';
import {
  generateAutonomousInstagramPost,
  loadInstagramAgentState,
  saveInstagramAgentState,
} from '@/lib/instagramAgent';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SITE_URL = 'https://www.nearme-india.org';

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const state = await loadInstagramAgentState();
  let posts = state.posts;

  // Ensure the feed always has at least 1 rich AI campaign ready on Day 1
  if (posts.length === 0) {
    try {
      const firstPost = await generateAutonomousInstagramPost(0);
      state.posts = [firstPost];
      state.lastRunAt = new Date().toISOString();
      state.lastStatusSummary = `Auto-generated first campaign "${firstPost.slides[0].headline}" for live RSS & visual feed.`;
      await saveInstagramAgentState(state);
      posts = state.posts;
    } catch {
      posts = [];
    }
  }

  const itemsXml = posts
    .slice(0, 20)
    .map((post) => {
      const slide1Url = `${SITE_URL}/api/instagram/card/${encodeURIComponent(post.id)}?slide=1`;
      const slide2Url = `${SITE_URL}/api/instagram/card/${encodeURIComponent(post.id)}?slide=2`;
      const slide3Url = `${SITE_URL}/api/instagram/card/${encodeURIComponent(post.id)}?slide=3`;
      const fullCaption = `${post.caption}\n\n${post.hashtags}`;
      const pubDate = new Date(post.createdAt || Date.now()).toUTCString();
      const postUrl = `${SITE_URL}/feed#${encodeURIComponent(post.id)}`;

      const mediaEntries = [
        `<media:content url="${escapeXml(slide1Url)}" medium="image" type="image/png" width="1080" height="1350" />`,
        `<media:content url="${escapeXml(slide2Url)}" medium="image" type="image/png" width="1080" height="1350" />`,
        `<media:content url="${escapeXml(slide3Url)}" medium="image" type="image/png" width="1080" height="1350" />`,
        post.reelVideoUrl
          ? `<media:content url="${escapeXml(post.reelVideoUrl)}" medium="video" type="video/mp4" width="1080" height="1920" />`
          : '',
      ]
        .filter(Boolean)
        .join('\n      ');

      return `    <item>
      <title>${escapeXml(post.slides[0]?.headline || post.pillar)}</title>
      <link>${escapeXml(postUrl)}</link>
      <guid isPermaLink="false">${escapeXml(post.id)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <description>${escapeXml(fullCaption)}</description>
      <enclosure url="${escapeXml(slide1Url)}" length="120000" type="image/png" />
      ${mediaEntries}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>NearMe India (@nearme_india) — Automated Daily Instagram &amp; Social Feed</title>
    <link>${SITE_URL}/feed</link>
    <atom:link href="${SITE_URL}/instagram-feed.xml" rel="self" type="application/rss+xml" />
    <description>Daily AI-generated Indian bill-saving carousels, 1080x1350 graphics, captions, hashtags &amp; vertical Reels for @nearme_india.</description>
    <language>en-in</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
