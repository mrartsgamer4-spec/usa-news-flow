import { Metadata } from 'next';
import { siteConfig } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: `Corrections Policy | ${siteConfig.name}`,
    description: `Corrections Policy for ${siteConfig.name}: how we fix errors and how readers can report them.`,
    alternates: { canonical: `${siteConfig.url}/corrections-policy` },
};

export default function CorrectionsPolicyPage() {
    return (
        <main className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-gray-800">
            <h1 className="text-3xl font-extrabold text-gray-900 border-b-2 border-red-600 pb-2">Corrections Policy</h1>
            <p className="leading-relaxed"><strong>{siteConfig.name}</strong> is committed to accuracy. When factual errors occur, we correct them promptly, clearly, and transparently.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">How We Handle Corrections</h2>
            <p className="leading-relaxed">Substantive factual corrections in articles include an explicit correction note explaining what was corrected. Minor typos, spelling errors, and formatting issues that do not change meaning are corrected directly. When a headline, photograph, or caption is corrected, the updated version replaces the original and, where the change is significant, a note is added to the article.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Updates to Developing Stories</h2>
            <p className="leading-relaxed">Breaking news changes quickly. As officials release new verified information, we update our reporting. Updates that materially change a story&apos;s facts are noted in the article so readers can see what changed.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">How to Report an Error</h2>
            <p className="leading-relaxed">To report a factual error, email our newsroom at <strong>davidolive888@gmail.com</strong> with the subject line &quot;Correction&quot;, a link to the article, and the correct information with its source where possible. We review every correction request and respond as quickly as we can, normally within two business days.</p>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Our Commitment</h2>
            <p className="leading-relaxed">Correcting the record is part of earning reader trust. We would rather acknowledge a mistake openly than leave inaccurate information online.</p>
        </main>
    );
}
