import type { Metadata, Viewport } from 'next';
import './globals.css';
import Script from 'next/script';
import { ToastProvider } from '@/components/Toast';
import AgenticConcierge from '@/components/AgenticConcierge';
import TelemetryBar from '@/components/TelemetryBar';
import VisitTracker from '@/components/VisitTracker';

const siteUrl = 'https://www.nearme-india.org';
const siteTitle =
  'NearMe India — Audit Any Indian Bill, Verified Local Shops & 15/85 UPI Escrow';
const siteDescription =
  'Audit ANY Indian bill (hospital, garage, pharmacy, gold, construction & B2B — 1 to 500+ pages) in seconds, find verified local shops across India, protect payments via 15/85 UPI Escrow, or list your shop free + 2 customer leads.';

export const viewport: Viewport = {
  themeColor: '#059669',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: '%s | NearMe India',
  },
  description: siteDescription,
  keywords: [
    'NearMe India',
    'nearme-india.org',
    'audit Indian bills online',
    'hospital bill audit India',
    'car garage bill check India',
    'gold jewellery bill verification',
    'local services near me India',
    'verified local shops India',
    'free shop listing India',
    'diagnostic labs India',
    '15/85 UPI escrow',
  ],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'NearMe India',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
  alternates: {
    types: {
      'application/rss+xml': `${siteUrl}/rss.xml`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'NearMe India',
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
  },
};

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: 'NearMe India',
    alternateName: 'NearMe India Marketplace',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${siteUrl}/#localbusiness`,
    name: 'NearMe India',
    url: siteUrl,
    telephone: '+91-8247831885',
    description: siteDescription,
    priceRange: '₹49 - ₹999',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bengaluru',
      addressRegion: 'KA',
      postalCode: '560001',
      addressCountry: 'IN',
    },
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
    sameAs: [siteUrl, 'https://www.instagram.com/nearme_india/'],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'NearMe India Key Services',
    itemListElement: [
      {
        '@type': 'SiteNavigationElement',
        position: 1,
        name: 'Search Services',
        description: 'Find verified plumbers, electricians, garages, diagnostic labs, and local shops.',
        url: `${siteUrl}/search`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 2,
        name: 'Register Business (Free)',
        description: 'Claim your local business profile free and get 2 complimentary customer leads.',
        url: `${siteUrl}/claim`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 3,
        name: 'Bill-Saving & Business Guides',
        description: 'Free Indian guides on hospital bill audits, car service quotes, GSTIN checks, and safe UPI escrow.',
        url: `${siteUrl}/guides`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 4,
        name: 'Free Shop QR Standee',
        description: 'Generate a printable verified Counter QR Standee & WhatsApp digital business card free.',
        url: `${siteUrl}/card`,
      },
      {
        '@type': 'SiteNavigationElement',
        position: 5,
        name: 'Live Shops Directory',
        description: 'Browse verified and newly discovered Indian local shops across 19,300+ pincodes.',
        url: `${siteUrl}/shops`,
      },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'NearMe India',
    url: siteUrl,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'All',
    description: siteDescription,
    offers: {
      '@type': 'Offer',
      price: '49',
      priceCurrency: 'INR',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Unlimited-Page Indian Bill Auditor (1 to 500+ Pages)',
    description:
      'Audits 1 to 500+ page Indian hospital, garage, pharmacy, gold, construction, retail, and B2B bills for hidden fees, duplicate charges, and fair local rates.',
    brand: {
      '@type': 'Brand',
      name: 'NearMe India',
    },
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: '49',
      highPrice: '299',
      priceCurrency: 'INR',
      offerCount: '3',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How many pages can the NearMe India Bill Auditor check?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The client-side File.slice() streaming indexer supports 1 to 500+ page PDFs, Excel/CSV ledgers, and multi-photo bills across hospitals, car/bike garages, pharmacies, gold, construction, and B2B invoices without payload crashes.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does the 15/85 UPI Escrow and 48-Hour Refund Guarantee work?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '15% is held as platform audit escrow and 85% settles to verified merchants on 6-digit Delivery OTP confirmation, backed by an automated 48-hour refund guarantee.',
        },
      },
    ],
  },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap"
        />
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="beforeInteractive" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="antialiased bg-slate-950 text-white min-h-screen flex flex-col">
        <ToastProvider>
          <VisitTracker />
          <TelemetryBar />
          <div className="flex-1">{children}</div>
          <AgenticConcierge />
        </ToastProvider>
      </body>
    </html>
  );
}
