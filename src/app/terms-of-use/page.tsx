import { Metadata } from 'next';
import { siteConfig } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: `Terms of Use | ${siteConfig.name}`,
    description: `Terms of Use for ${siteConfig.name}: using our website, intellectual property, and reader responsibilities.`,
    alternates: { canonical: `${siteConfig.url}/terms-of-use` },
};

export default function TermsOfUsePage() {
    return (
        <main className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-gray-800">
            <h1 className="text-3xl font-extrabold text-gray-900 border-b-2 border-red-600 pb-2">Terms of Use</h1>
            <p className="leading-relaxed">By accessing <strong>{siteConfig.name}</strong> at {siteConfig.url}, you agree to these Terms of Use and to all applicable laws and regulations. If you do not agree, please do not use this website.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Using This Website</h2>
            <p className="leading-relaxed">Our articles, interviews, tools, and calculators are provided for general information. News develops quickly, and while we work to keep reporting accurate and current, we cannot guarantee that every detail remains up to date after publication. Health, finance, and legal content is informational only and is not a substitute for advice from a qualified professional.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Intellectual Property</h2>
            <p className="leading-relaxed">All original articles, graphics, and editorial content published on this website are protected by copyright law. You may share links to our articles and quote short excerpts with clear attribution and a link back to the original story. Republishing full articles, scraping our content for another website, or using our name and logo without prior written permission is prohibited. Photographs and other material credited to third parties remain the property of their respective owners.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Reader Conduct</h2>
            <p className="leading-relaxed">You agree not to misuse this website, including attempting to disrupt its operation, access restricted areas without authorization, or submit false or misleading information through our contact channels.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">External Links and Advertising</h2>
            <p className="leading-relaxed">Our articles may link to external websites that we do not control, and advertisements may appear on our pages. We are not responsible for the content, products, or privacy practices of external sites or advertisers. Advertising never influences our editorial decisions, as explained in our Advertising Policy.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Corrections</h2>
            <p className="leading-relaxed">If you believe an article contains an error, please see our Corrections Policy and contact our newsroom. We review correction requests promptly and update stories transparently.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Changes to These Terms</h2>
            <p className="leading-relaxed">We may update these Terms of Use from time to time. Changes take effect when posted on this page, and continued use of the website means you accept the updated terms.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Contact</h2>
            <p className="leading-relaxed">Questions about these terms can be sent through our Contact page at {siteConfig.url}/contact.</p>
        </main>
    );
}
