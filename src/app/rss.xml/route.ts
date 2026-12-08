import { fetchAllSeoGuides } from '@/lib/seoGuides';
import { fetchPublicShops } from '@/lib/shopDirectory';
import { loadNewsroomBulletins } from '@/lib/aiCompanyEngine';

export const dynamic = 'force-dynamic';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const baseUrl = 'https://www.nearme-india.org';
  const [bulletins, guides, shops] = await Promise.all([
    loadNewsroomBulletins(),
    fetchAllSeoGuides(),
    fetchPublicShops(35),
  ]);

  const newsItems = bulletins.slice(0, 15).map((b) => ({
    title: `${b.headline} (${b.cityFocus})`,
    link: `${baseUrl}/news#${encodeURIComponent(b.slug)}`,
    description: `${b.summary} Key tips: ${b.keyTakeaways.join(' • ')}`,
    pubDate: new Date(b.publishedAt).toUTCString(),
    guid: `${baseUrl}/news#${encodeURIComponent(b.slug)}`,
    category: b.category,
  }));

  const guideItems = guides.slice(0, 25).map((g) => ({
    title: g.title,
    link: `${baseUrl}/guides/${g.slug}`,
    description: g.description,
    pubDate: new Date(g.publishedAt).toUTCString(),
    guid: `${baseUrl}/guides/${g.slug}`,
    category: g.category,
  }));

  const shopItems = shops.slice(0, 25).map((s) => ({
    title: `${s.businessName} — ${s.category} in ${s.city}`,
    link: `${baseUrl}/shop/${s.slug}`,
    description: `Verified local business listing on NearMe India (${s.city}). Trust Score ${s.trustScore}%, 15/85 Razorpay Escrow ready, and instant bill-check support.`,
    pubDate: new Date(s.updatedAt).toUTCString(),
    guid: `${baseUrl}/shop/${s.slug}`,
    category: s.category,
  }));

  const allItems = [...newsItems, ...guideItems, ...shopItems];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>NearMe India — Consumer Alerts, Bill-Saving Guides &amp; Verified Local Shops</title>
    <link>${baseUrl}</link>
    <description>2x daily Indian Fair-Price Consumer Alerts, bill-audit checklists, CGHS/NPPA rate guides, 15/85 Razorpay Escrow tips, and newly indexed local businesses across India.</description>
    <language>en-IN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
    <atom:link href="https://pubsubhubbub.appspot.com/" rel="hub" />
    ${allItems
      .map(
        (item) => `<item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="true">${escapeXml(item.guid)}</guid>
      <category>${escapeXml(item.category)}</category>
      <pubDate>${escapeXml(item.pubDate)}</pubDate>
      <description>${escapeXml(item.description)}</description>
    </item>`
      )
      .join('\n    ')}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
    },
  });
}
