import { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: `Free Online Tools | ${siteConfig.name}`,
    description: `Free online tools from ${siteConfig.name}: convert images to PDF, PDF to images, Word to PDF, and generate QR codes in your browser.`,
    alternates: {
        canonical: `${siteConfig.url}/tools`,
    },
};

const tools = [
    { label: 'Image to PDF', href: '/tools/image-to-pdf', desc: 'Convert JPG and PNG images into a single PDF file.' },
    { label: 'PDF to Image', href: '/tools/pdf-to-image', desc: 'Turn PDF pages into downloadable images.' },
    { label: 'Word to PDF', href: '/tools/word-to-pdf', desc: 'Convert Word documents into PDF format.' },
    { label: 'QR Code Generator', href: '/tools/qr-code', desc: 'Create a QR code for any link or text.' },
];

const calculators = [
    { label: 'Salary Calculator', href: '/calculators/salary', desc: 'Estimate take-home pay from your salary.' },
    { label: 'Tax Calculator', href: '/calculators/tax', desc: 'Estimate income tax quickly.' },
    { label: 'Mortgage Calculator', href: '/calculators/mortgage', desc: 'Work out monthly mortgage payments.' },
    { label: 'Percentage Calculator', href: '/calculators/percentage', desc: 'Solve everyday percentage problems.' },
];

export default function ToolsPage() {
    return (
        <main className="max-w-4xl mx-auto px-4 py-12 space-y-8 text-gray-800">
            <h1 className="text-3xl font-extrabold text-gray-900 border-b-2 border-red-600 pb-2">
                Free Online Tools
            </h1>
            <p className="leading-relaxed">
                Alongside our news coverage, {siteConfig.name} offers a small set of free browser-based tools
                and calculators for everyday tasks. No sign-up is required, and files are processed for the
                single conversion you request.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tools.map((tool) => (
                    <Link key={tool.href} prefetch={false} href={tool.href} className="block border border-gray-200 rounded-lg p-5 hover:border-red-600 transition">
                        <h2 className="font-bold text-gray-900">{tool.label}</h2>
                        <p className="text-sm text-gray-600 mt-1">{tool.desc}</p>
                    </Link>
                ))}
            </div>
            <h2 className="text-xl font-bold text-gray-900 pt-4">Calculators</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {calculators.map((tool) => (
                    <Link key={tool.href} prefetch={false} href={tool.href} className="block border border-gray-200 rounded-lg p-5 hover:border-red-600 transition">
                        <h3 className="font-bold text-gray-900">{tool.label}</h3>
                        <p className="text-sm text-gray-600 mt-1">{tool.desc}</p>
                    </Link>
                ))}
            </div>
        </main>
    );
}
