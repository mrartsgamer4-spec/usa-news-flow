import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { siteConfig } from '@/lib/siteConfig';
import '@/app/globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { generateOrganizationSchema, generateWebSiteSchema } from '@/lib/seoSchemas';
import JsonLd from '@/components/seo/JsonLd';
import { AdsterraNative, AdSenseScript } from '@/components/ads/AdsterraAds';

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
};

export const metadata: Metadata = {
    metadataBase: new URL(siteConfig.url),
    title: {
        default: `${siteConfig.name} | Latest Breaking News & Updates`,
        template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.description,
    keywords: ['USA News', 'Breaking News', 'Latest News', 'US Politics', 'Tech News', 'Finance News'],
    authors: [{ name: siteConfig.publisher }],
    creator: siteConfig.publisher,
    publisher: siteConfig.publisher,
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    icons: {
        icon: [
            { url: '/icon.png?v=3', type: 'image/png' },
            { url: '/logo.png?v=3', type: 'image/png' },
        ],
        shortcut: '/icon.png?v=3',
        apple: '/icon.png?v=3',
    },
    openGraph: {
        type: 'website',
        locale: siteConfig.locale || 'en_US',
        url: siteConfig.url,
        title: siteConfig.name,
        description: siteConfig.description,
        siteName: siteConfig.name,
        images: [
            {
                url: `${siteConfig.url}${siteConfig.defaultOgImage || '/og-image.png'}`,
                width: 1200,
                height: 630,
                alt: siteConfig.name,
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: siteConfig.name,
        description: siteConfig.description,
        creator: siteConfig.twitterHandle,
        images: [`${siteConfig.url}${siteConfig.defaultOgImage || '/og-image.png'}`],
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const orgSchema = generateOrganizationSchema();
    const websiteSchema = generateWebSiteSchema();

    return (
        <html lang="en">
            <head>
                {/* সরাসরি ব্রাউজার ট্যাবে লোগো প্রদর্শনের হার্ডলিঙ্ক */}
                <link rel="icon" href="/icon.png?v=3" type="image/png" />
                <link rel="shortcut icon" href="/icon.png?v=3" type="image/png" />
                <link rel="apple-touch-icon" href="/icon.png?v=3" />

                {/* Google AdSense Meta Tag for Instant Verification */}
                <meta name="google-adsense-account" content="ca-pub-9525301204205101" />

                {/* Google AdSense Script — loads via AdSenseScript component in
                    <body> below, which skips admin pages (/admin/*) so Auto Ads
                    never appear on the login page or dashboard. */}

                {/* Adsterra Social Bar REMOVED (2026-11-30): its wide bottom banner
                    (~728px) forced the page wider than a phone screen, so the phone
                    zoomed the site out to half-width. Replaced below by a Native
                    banner, which is responsive and stays static on mobile. */}

                <JsonLd data={[orgSchema, websiteSchema]} />

            </head>
            {/* overflow-x-clip: stops any wide element from making the page wider than the
                phone screen. 'clip' (not 'hidden') keeps the sticky header working. */}
            <body className="bg-gray-100 text-gray-900 min-h-screen flex flex-col antialiased text-base overflow-x-clip">
                {/* AdSense — skips /admin pages. Adsterra popunder REMOVED (2026-12-13): it opened ads in a new tab on click and drove visitors away; native/banner ads remain. */}
                <AdSenseScript />
                {/* Google Analytics (gtag.js) */}
                <Script
                    src="https://www.googletagmanager.com/gtag/js?id=G-MP01NK9328"
                    strategy="afterInteractive"
                />
                <Script id="google-analytics" strategy="afterInteractive">
                    {`
                        window.dataLayer = window.dataLayer || [];
                        function gtag(){dataLayer.push(arguments);}
                        gtag('js', new Date());

                        gtag('config', 'G-MP01NK9328');
                    `}
                </Script>
                <Header />
                <main className="flex-grow w-full">{children}</main>
                <Footer />
                {/* Adsterra Native Banner — bottom of every page, below the footer.
                    Replaces the Social Bar: native ads are responsive, so this slot
                    stays static and never breaks the mobile layout. One native unit
                    = one placement per page, so the per-page natives were removed. */}
                <div className="bg-white border-t border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 py-2">
                        <AdsterraNative />
                    </div>
                </div>

            </body>
        </html>
    );
}
