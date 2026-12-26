import { Metadata } from 'next';
import { siteConfig } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: `Editorial Policy | ${siteConfig.name}`,
    description: `Editorial Policy for ${siteConfig.name}: sourcing, verification, independence, and how we report the news.`,
    alternates: { canonical: `${siteConfig.url}/editorial-policy` },
};

export default function EditorialPolicyPage() {
    return (
        <main className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-gray-800">
            <h1 className="text-3xl font-extrabold text-gray-900 border-b-2 border-red-600 pb-2">Editorial Policy</h1>
            <p className="leading-relaxed">At <strong>{siteConfig.name}</strong>, editorial independence, objectivity, and truthfulness guide every report we publish. This policy explains how our newsroom works and the standards our readers can hold us to.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Sourcing and Verification</h2>
            <p className="leading-relaxed">We prioritize primary sources: official statements, public records, court and government documents, press conferences, and direct interviews. Where we rely on other reputable media or wire reporting, we attribute it clearly in the article. Anonymous sources are used sparingly and only when naming a source would put an individual at personal or professional risk.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Fact-Checking Standard</h2>
            <p className="leading-relaxed">Before a story is published, its claims, names, dates, quotes, and statistics are checked by our editorial team. Developing stories are updated as new verified information becomes available, and material updates are reflected in the article.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Original Reporting and Interviews</h2>
            <p className="leading-relaxed">Alongside daily news coverage, we publish original interview features based on direct conversations with the people featured. Interview subjects are given the opportunity to review their stories for accuracy before publication. Every article is published under an author byline, and author pages list each writer&apos;s work.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Independence</h2>
            <p className="leading-relaxed">Editorial decisions are made by our newsroom alone. Advertisers, sponsors, and outside organizations have no influence over what we cover or how we cover it. Any sponsored content is clearly labeled, as described in our Advertising Policy.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Images</h2>
            <p className="leading-relaxed">We use photographs and graphics that we have the right to publish, including our own material, material provided by interview subjects with permission, and properly credited sources. Image captions describe the photograph shown.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Corrections and Accountability</h2>
            <p className="leading-relaxed">When we make a mistake, we correct it promptly and transparently under our Corrections Policy. Readers can reach the newsroom through our Contact page at {siteConfig.url}/contact.</p>
        </main>
    );
}
