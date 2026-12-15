import { MetadataRoute } from 'next';
import { fetchSitemapShopEntries } from '@/lib/shopDirectory';
import { fetchAllSeoGuides } from '@/lib/seoGuides';
import { FREE_TOOLS } from '@/lib/freeToolsRegistry';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.nearme-india.org';
  const stableToday = new Date();
  stableToday.setUTCHours(0, 0, 0, 0);

  const coreRoutes: MetadataRoute.Sitemap = [
    '',
    '/agents',
    '/tools',
    '/news',
    '/feed',
    '/search',
    '/shops',
    '/guides',
    '/card',
    '/claim',
    '/escrow',
    '/pricing',
    '/leaderboard',
    '/edge',
    '/about',
    '/contact',
    '/terms',
    '/privacy',
    '/refund-policy',
    '/shipping-policy',
    '/add-shop',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: stableToday,
    changeFrequency: 'daily' as const,
    priority:
      route === '' || route === '/agents'
        ? 1.0
        : ['/tools', '/news', '/feed', '/search', '/shops', '/guides', '/card', '/claim', '/escrow', '/pricing'].includes(route)
          ? 0.95
          : 0.75,
  }));

  const toolRoutes: MetadataRoute.Sitemap = FREE_TOOLS.map((tool) => ({
    url: `${baseUrl}/tools/${tool.slug}`,
    lastModified: stableToday,
    changeFrequency: 'weekly' as const,
    priority: 0.95,
  }));

  const citiesAndPincodes = [
    'bengaluru',
    'madanapalle',
    'hyderabad',
    'mumbai',
    'delhi',
    'pune',
    'chennai',
    'kolkata',
    'jaipur',
    'indore',
    'ahmedabad',
    'surat',
    'lucknow',
    'kochi',
    'coimbatore',
    'visakhapatnam',
    'nagpur',
    'chandigarh',
    'bhopal',
    'patna',
    'mysuru',
    'mangaluru',
    'madurai',
    'warangal',
    'bhubaneswar',
    'vadodara',
    'vijayawada',
    'tirupati',
    'noida',
    'gurugram',
    '560001',
    '517325',
    '110001',
    '400002',
    '500081',
    '600001',
  ];

  const cityHubRoutes: MetadataRoute.Sitemap = citiesAndPincodes.map((city) => ({
    url: `${baseUrl}/services/${city}`,
    lastModified: stableToday,
    changeFrequency: 'weekly' as const,
    priority: 0.85,
  }));

  const categories = [
    'plumber',
    'electrician',
    'tailor',
    'diagnostic-labs',
    'ac-repair',
    'carpenter',
    'hospital-bill-audit',
    'hospital-bill-overcharge-check',
    'car-garage-bill-check',
    'gold-making-charges-check',
    'wholesale-cement-tmt',
    'pharmacy-jan-aushadhi',
    'gold-bullion-making',
    'agri-drip-irrigation',
    'plumbing-electrical',
    'car-service',
    'bike-repair',
    'solar-panel-installation',
    'pest-control',
    'interior-renovation',
    'packers-movers',
    'mobile-laptop-repair',
  ];

  const programmaticRoutes: MetadataRoute.Sitemap = citiesAndPincodes.flatMap((city) =>
    categories.map((category) => ({
      url: `${baseUrl}/services/${city}/${category}`,
      lastModified: stableToday,
      changeFrequency: 'weekly' as const,
      priority: 0.72,
    }))
  );

  const [guides, shopEntries] = await Promise.all([
    fetchAllSeoGuides(),
    fetchSitemapShopEntries(1000),
  ]);

  const guideRoutes: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}`,
    lastModified: new Date(guide.publishedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.85,
  }));

  const shopRoutes: MetadataRoute.Sitemap = shopEntries.map((shop) => ({
    url: `${baseUrl}/shop/${shop.slug}`,
    lastModified: new Date(shop.updatedAt),
    changeFrequency: 'daily' as const,
    priority: shop.isClaimed ? 0.85 : 0.72,
  }));

  return [
    ...coreRoutes,
    ...toolRoutes,
    ...cityHubRoutes,
    ...guideRoutes,
    ...shopRoutes,
    ...programmaticRoutes,
  ];
}
