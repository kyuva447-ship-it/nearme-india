/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: '(?<subdomain>.*)\\.vercel\\.app',
          },
        ],
        destination: 'https://www.nearme-india.org/:path*',
        permanent: true,
      },
      { source: '/shop', destination: '/shops', permanent: true },
      { source: '/services', destination: '/search', permanent: true },
      { source: '/merchant', destination: '/dashboard', permanent: true },
      { source: '/merchant-claim', destination: '/claim', permanent: true },
      { source: '/live', destination: '/shops', permanent: true },
      { source: '/blog', destination: '/guides', permanent: true },
      { source: '/blog/:slug*', destination: '/guides', permanent: true },
      { source: '/auditor', destination: '/#auditor', permanent: true },
      { source: '/bill-auditor', destination: '/#auditor', permanent: true },
      { source: '/calculator', destination: '/tools', permanent: true },
      { source: '/calculators', destination: '/tools', permanent: true },
      { source: '/register', destination: '/claim', permanent: true },
      { source: '/signup', destination: '/claim', permanent: true },
      { source: '/b2b', destination: '/escrow', permanent: true },
      { source: '/faq', destination: '/about', permanent: true },
      { source: '/apple-touch-icon-precomposed.png', destination: '/apple-touch-icon.png', permanent: true },
      { source: '/favicon.png', destination: '/icon-192.png', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(self), geolocation=(self)',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
