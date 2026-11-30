'use client';

import Script from 'next/script';

// Adsterra 728x90 Banner — ad shows where <AdsterraBanner /> is placed
// Mobile fix: the 728px-wide iframe was wider than a phone screen and forced the
// whole page to zoom out (site looked half-width). On phones the ad is scaled to
// half size (364px) so the full ad fits and the page stays device-width.
export function AdsterraBanner() {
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
