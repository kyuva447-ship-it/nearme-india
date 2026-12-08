import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const allowList = [
    '/',
    '/services/',
    '/shops',
    '/shop/',
    '/guides',
    '/guides/',
    '/tools',
    '/news',
    '/feed',
    '/instagram-feed.xml',
    '/api/instagram/card/',
    '/card',
    '/claim',
    '/search',
    '/pricing',
    '/escrow',
    '/about',
    '/contact',
    '/llms.txt',
    '/rss.xml',
    '/sitemap.xml',
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: allowList,
        disallow: ['/api/', '/dashboard/', '/owner/'],
      },
      {
        userAgent: 'OAI-SearchBot',
        allow: allowList,
        disallow: ['/api/', '/owner/'],
      },
      {
        userAgent: 'PerplexityBot',
        allow: allowList,
        disallow: ['/api/', '/owner/'],
      },
      {
        userAgent: 'Google-Extended',
        allow: allowList,
        disallow: ['/api/', '/owner/'],
      },
    ],
    sitemap: 'https://www.nearme-india.org/sitemap.xml',
  };
}