import { Metadata } from 'next';
import { siteConfig } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: `Advertising Policy | ${siteConfig.name}`,
    description: `Advertising Policy for ${siteConfig.name}: how advertising is separated from our journalism.`,
    alternates: { canonical: `${siteConfig.url}/advertising-policy` },
};

export default function AdvertisingPolicyPage() {
    return (
        <main className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-gray-800">
            <h1 className="text-3xl font-extrabold text-gray-900 border-b-2 border-red-600 pb-2">Advertising Policy</h1>
            <p className="leading-relaxed">To maintain editorial integrity, <strong>{siteConfig.name}</strong> enforces a strict boundary between our journalism and advertising revenue. This policy explains how advertising works on our website.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Editorial Independence</h2>
            <ul className="list-disc pl-6 space-y-2">
                <li>Advertisers have zero influence over editorial choices, story selection, or coverage.</li>
                <li>Our journalists do not write advertising copy, and advertisers do not review articles before publication.</li>
                <li>Sponsored content or advertorials, if ever published, are explicitly labeled as &quot;Sponsored&quot; or &quot;Paid Content&quot;.</li>
            </ul>
            <h2 className="text-xl font-bold text-gray-900 pt-4">How Ads Are Served</h2>
            <p className="leading-relaxed">Advertisements on this site may be served by third-party advertising networks, including Google AdSense. These networks may use cookies to personalize ads, as described in our Privacy Policy. The appearance of an advertisement on {siteConfig.name} is not an endorsement of the advertiser or its products.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Advertising Standards</h2>
            <p className="leading-relaxed">We reserve the right to decline or remove advertisements that contain misleading claims, unlawful material, or content that conflicts with our standards. Readers who see an inappropriate advertisement can report it through our Contact page.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Advertising Inquiries</h2>
            <p className="leading-relaxed">For advertising and partnership inquiries, contact our newsroom through {siteConfig.url}/contact.</p>
        </main>
    );
}
