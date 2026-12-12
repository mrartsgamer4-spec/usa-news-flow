'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';

// Ads must never load on admin pages (/admin, /admin/login, /admin/dashboard...).
// Every ad component below checks the current path first and renders nothing
// on admin routes, so the login page and dashboard stay clean.
function useIsAdminPage() {
    const pathname = usePathname();
    return pathname?.startsWith('/admin') ?? false;
}

// Google AdSense script — skipped on admin pages so Auto Ads cannot
// appear on the login page or dashboard.
export function AdSenseScript() {
    const isAdmin = useIsAdminPage();
    if (isAdmin) return null;
    return (
        <Script
            async
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9525301204205101"
            crossOrigin="anonymous"
            strategy="afterInteractive"
        />
    );
}

// Adsterra popunder — skipped on admin pages.
export function AdsterraPopunder() {
    const isAdmin = useIsAdminPage();
    if (isAdmin) return null;
    return (
        <Script
            data-cfasync="false"
            src="https://bancadeltempoidea.org/14/5fce3bc70b03806308cc32d93f3339ad"
            strategy="afterInteractive"
        />
    );
}

// Adsterra 728x90 Banner — ad shows where <AdsterraBanner /> is placed
// Mobile fix: the 728px-wide iframe was wider than a phone screen and forced the
// whole page to zoom out (site looked half-width). On phones the ad is scaled to
// half size (364px) so the full ad fits and the page stays device-width.
export function AdsterraBanner() {
    const isAdmin = useIsAdminPage();
    if (isAdmin) return null;
    return (
        <div className="adsterra-banner-728 w-full overflow-hidden py-2 text-left sm:text-center h-[45px] sm:h-auto">
            <style>{`@media (max-width: 767px) { .adsterra-banner-728 iframe { transform: scale(0.5); transform-origin: top left; } }`}</style>
            <Script id="adsterra-banner-728x90-options" strategy="afterInteractive">
                {`atOptions = { 'key': 'c9c92dcbd8a115524e5fbc4817c4e24b', 'format': 'iframe', 'height': 90, 'width': 728, 'params': {} };`}
            </Script>
            <Script
                data-cfasync="false"
                src="https://bancadeltempoidea.org/22/c9c92dcbd8a115524e5fbc4817c4e24b"
                strategy="afterInteractive"
            />
        </div>
    );
}

// Adsterra Native Banner — ad shows where <AdsterraNative /> is placed
export function AdsterraNative() {
    const isAdmin = useIsAdminPage();
    if (isAdmin) return null;
    return (
        <div className="w-full py-2">
            <Script
                data-cfasync="false"
                src="https://bancadeltempoidea.org/21/c3c4a23ccdd3aba522d7528999e859b5"
                strategy="afterInteractive"
            />
            <div id="container-c3c4a23ccdd3aba522d7528999e859b5"></div>
        </div>
    );
}
