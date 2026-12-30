import { Metadata } from 'next';
import { siteConfig } from '@/lib/siteConfig';

export const metadata: Metadata = {
    title: 'About Us',
    description: `Learn more about ${siteConfig.name}, our editorial standards, mission, and newsroom team.`,
    alternates: {
        canonical: `${siteConfig.url}/about-us`,
    },
};

export default function AboutPage() {
    return (
        <main className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-gray-800">
            <h1 className="text-3xl font-extrabold text-gray-900 border-b-2 border-red-600 pb-2">
                About {siteConfig.name}
            </h1>
            <p className="text-lg leading-relaxed">
                Welcome to <strong>{siteConfig.name}</strong>, an independent digital news publication covering
                breaking news, politics, business, technology, health, sports, and entertainment across the
                United States and around the world. We publish original reporting, interviews, explainers, and
                analysis for readers who want clear, timely, and trustworthy information.
            </p>
            <p className="leading-relaxed">
                Alongside daily news coverage, our team produces original interview features with creators,
                founders, and community voices, as well as practical tools and guides for everyday readers.
                Every article on this site is written and edited by our editorial team and published under an
                author byline.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Our Editorial Mission</h2>
            <p className="leading-relaxed">
                Our mission is simple: to deliver factual, objective, and timely journalism to our readers. We
                verify facts from primary sources before publication, attribute information clearly, and
                maintain independence from political, commercial, and other external influences. Advertising on
                this site is clearly separated from editorial content and never influences our reporting.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">How We Work</h2>
            <p className="leading-relaxed">
                Our editors monitor official statements, public records, press conferences, and reputable wire
                and media sources throughout the day. Stories are written in our own words, checked for
                accuracy, and updated when new verified information becomes available. Interview features are
                based on direct conversations with the people featured, who review their stories before
                publication.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Newsroom Standards</h2>
            <ul className="list-disc pl-6 space-y-2">
                <li><strong>Accuracy First:</strong> Every story is checked for truthfulness and context before publication.</li>
                <li><strong>Transparency:</strong> We clearly attribute sources and distinguish between news reporting, analysis, and opinion.</li>
                <li><strong>Accountability:</strong> When we make mistakes, we correct them swiftly and transparently under our Corrections Policy.</li>
                <li><strong>Independence:</strong> Editorial decisions are made by our newsroom alone, free from advertiser or political pressure.</li>
            </ul>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Our Team</h2>
            <p className="leading-relaxed">
                {siteConfig.name} is owned and published by <strong>Mubarak Hossain Akash</strong>, who also
                serves as the site&apos;s editor and oversees every desk. Coverage is organised by
                professional editorial desks, and every story is published under the byline of the desk
                that reported it. Author pages on this site list each writer&apos;s published work, so
                readers can see who reported every story.
            </p>
            <ul className="list-disc pl-6 space-y-2">
                <li><strong>Mubarak Hossain Akash</strong> — Owner &amp; Editor, responsible for editorial standards across the newsroom.</li>
                <li><strong>Sarah Collins</strong> — Entertainment Desk Editor, leading entertainment coverage and original creator interviews.</li>
                <li><strong>Emily Bennett</strong> — World Desk, covering international affairs and global developments for our readers.</li>
                <li><strong>Rachel Thompson</strong> — Health Desk, covering public health, wellness, and medical research news with careful sourcing.</li>
            </ul>
            <p className="leading-relaxed">
                Together, our desks cover US news, world affairs, business, technology, health, sports,
                and entertainment, following the same verification and corrections standards on every story.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">Contact the Newsroom</h2>
            <p className="leading-relaxed">
                Have a news tip, a correction, or a story idea? Visit our Contact page at {siteConfig.url}
                /contact to reach the editorial team. We read every message and respond to correction requests
                as quickly as possible.
            </p>
        </main>
    );
}
