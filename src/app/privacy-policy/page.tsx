import { Metadata } from 'next';
import { siteConfig } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: `Privacy Policy | ${siteConfig.name}`,
    description: `Privacy Policy for ${siteConfig.name}: what data we collect, how cookies and advertising work, and the choices you have.`,
    alternates: {
        canonical: `${siteConfig.url}/privacy-policy`,
    },
};

export default function PrivacyPolicyPage() {
    return (
        <main className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-gray-800">
            <h1 className="text-3xl font-extrabold text-gray-900 border-b-2 border-red-600 pb-2">
                Privacy Policy
            </h1>
            <p className="leading-relaxed">
                At <strong>{siteConfig.name}</strong>, accessible from {siteConfig.url}, the privacy of our
                readers is important to us. This Privacy Policy explains what information we collect, how we
                use it, and the choices you have when you visit our website.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Information We Collect</h2>
            <p className="leading-relaxed">
                Like most websites, we automatically collect basic technical information when you visit, such
                as your browser type, device type, pages visited, referring pages, and the date and time of
                your visit. This information is used in aggregate to understand readership trends, improve
                site performance, and keep the website secure. We do not sell personal reader data to third
                parties.
            </p>
            <p className="leading-relaxed">
                If you contact us by email, we receive the information you choose to share, such as your name,
                email address, and the content of your message. We use this only to respond to your inquiry,
                news tip, or correction request.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Cookies and Web Beacons</h2>
            <p className="leading-relaxed">
                {siteConfig.name} uses cookies to store information about visitors&apos; preferences and to
                record which pages are visited, so we can improve the reading experience. Cookies are small
                text files stored on your device by your browser. You can disable cookies at any time through
                your browser settings, although some parts of the site may not work as intended without them.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Google AdSense and Third-Party Advertising</h2>
            <p className="leading-relaxed">
                We use Google AdSense to display advertising on this website. Google, as a third-party vendor,
                uses cookies to serve ads based on your prior visits to this website and other websites on the
                internet. Google&apos;s use of advertising cookies enables it and its partners to serve ads to
                you based on your visit to our site and other sites.
            </p>
            <p className="leading-relaxed">
                Third-party ad servers or ad networks may also use technologies such as cookies, JavaScript, or
                web beacons in their advertisements and links that appear on {siteConfig.name}. These
                technologies are used to measure the effectiveness of advertising campaigns and to personalize
                the advertising content you see. We do not have access to or control over the cookies used by
                third-party advertisers.
            </p>
            <p className="leading-relaxed">
                You may opt out of personalized advertising by visiting Google&apos;s Ads Settings at
                https://www.google.com/settings/ads. You can also opt out of some third-party vendors&apos; use
                of cookies for personalized advertising by visiting https://www.aboutads.info.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Analytics</h2>
            <p className="leading-relaxed">
                We use standard web analytics tools, including Google Analytics, to understand how readers use
                our website. Analytics data is collected in aggregate and helps us improve our journalism,
                layout, and site speed. It is not used to identify individual readers.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">External Links</h2>
            <p className="leading-relaxed">
                Our articles may contain links to external websites. We are not responsible for the privacy
                practices or content of those websites, and we encourage you to review their privacy policies.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Children&apos;s Privacy</h2>
            <p className="leading-relaxed">
                {siteConfig.name} is a general-audience news website and is not directed at children under the
                age of 13. We do not knowingly collect personal information from children.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Your Choices and Rights</h2>
            <p className="leading-relaxed">
                You can control cookies through your browser settings, opt out of personalized ads as described
                above, and contact us to ask questions about this policy or to request deletion of personal
                information you have shared with us by email.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Changes to This Policy</h2>
            <p className="leading-relaxed">
                We may update this Privacy Policy from time to time. Any changes will be posted on this page,
                and your continued use of the website after changes are posted means you accept the updated
                policy.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Contact Us</h2>
            <p className="leading-relaxed">
                If you have questions about this Privacy Policy, please contact us through our Contact page at{' '}
                {siteConfig.url}/contact.
            </p>
        </main>
    );
}
