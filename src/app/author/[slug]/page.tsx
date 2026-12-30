export const runtime = 'edge';

import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { siteConfig } from '@/lib/siteConfig';
import { Author, Article } from '@/types/article';
import { getArticleUrl, getAuthorUrl } from '@/lib/urls';
import { generateBreadcrumbSchema } from '@/lib/seoSchemas';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';

interface AuthorPageProps {
    params: Promise<{ slug: string }>;
    searchParams?: Promise<{ page?: string }>;
}
const PAGE_SIZE = 4;
const PEN_NAMES: Record<string,{role:string;bio:string}> = {
 'sarah-collins':{role:'Entertainment Editor',bio:'Sarah Collins is the pen name used by the USA News Flow entertainment desk. She covers entertainment, interviews and creator stories for USA News Flow.'},
 'james-carter':{role:'Politics & U.S. News Writer',bio:'James Carter is the pen name used by the USA News Flow politics desk. He covers U.S. politics and national news for USA News Flow.'},
 'emily-bennett':{role:'World News Writer',bio:'Emily Bennett is the pen name used by the USA News Flow world desk. She covers world news and international events for USA News Flow.'},
 'david-miller':{role:'Business & Tech Writer',bio:'David Miller is the pen name used by the USA News Flow business and technology desk. He covers business, finance and technology for USA News Flow.'},
 'rachel-thompson':{role:'Health Writer',bio:'Rachel Thompson is the pen name used by the USA News Flow health desk. She covers health and wellness news for USA News Flow. Health articles are general information, not medical advice.'},
 'michael-reed':{role:'Sports Writer',bio:'Michael Reed is the pen name used by the USA News Flow sports desk. He covers sports news for USA News Flow.'},
 'mubarak-hossain-akash':{role:'Owner & Editor',bio:'Mubarak Hossain Akash is the owner and editor of USA News Flow.'},
};

function normalizeSlug(slug: string): string {
    return decodeURIComponent(slug || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function formatAuthorName(slug: string): string {
    return normalizeSlug(slug)
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());
}

async function getAuthorData(rawSlug: string, page = 1): Promise<{ author: Author | null; articles: Article[]; hasMore: boolean }> {
    const slug = normalizeSlug(rawSlug);
    const authorName = formatAuthorName(slug);
    let author: Author | null = null;
    let articles: Article[] = []; let hasMore = false; const offset = Math.max(0,(page-1)*PAGE_SIZE);

    try {
        const { getRequestContext } = await import('@cloudflare/next-on-pages');
        const { env } = getRequestContext();
        if (!env?.DB) return { author, articles, hasMore };

        // Articles are stored with a plain author_name text column
        // (e.g. "Sarah Collins"). There is no author_id join in the live
        // schema, so match on author_name directly. The previous query
        // joined a non-existent authors/author_id relation and always
        // returned an empty list.
        const result = await env.DB.prepare(
            `SELECT id, title, slug, excerpt, category, author_name,
                    featured_image, image_alt, published_at, created_at
             FROM articles
             WHERE status = 'published'
               AND LOWER(TRIM(author_name)) = LOWER(?)
             ORDER BY published_at DESC
             LIMIT ? OFFSET ?`
        ).bind(authorName, PAGE_SIZE+1, offset).all<Article>();
        hasMore = (result.results||[]).length > PAGE_SIZE;
        articles = (result.results || []).slice(0, PAGE_SIZE);

        // Fallback: punctuation/spacing differences in the stored name
        // (e.g. extra spaces) — compare slugified names in code.
        if (articles.length === 0) {
            const recent = await env.DB.prepare(
                `SELECT id, title, slug, excerpt, category, author_name,
                        featured_image, image_alt, published_at, created_at
                 FROM articles
                 WHERE status = 'published'
                 ORDER BY published_at DESC
                 LIMIT 100`
            ).all<any>();
            articles = (recent.results || []).filter(
                (a: any) => normalizeSlug(a.author_name || '') === slug
            ).slice(offset, offset+PAGE_SIZE+1); hasMore = articles.length>PAGE_SIZE; articles=articles.slice(0,PAGE_SIZE);
        }

        // Optional author profile record, if an authors table exists.
        // Kept in its own try/catch so a missing table can never
        // break the article list again.
        try {
            author = await env.DB.prepare(
                `SELECT * FROM authors WHERE slug = ? LIMIT 1`
            ).bind(slug).first<Author>();
        } catch (e) {
            author = null;
        }
    } catch (err) {
        console.error('Error loading author page data:', err);
    }

    return { author, articles, hasMore };
}

export async function generateMetadata({ params }: AuthorPageProps): Promise<Metadata> {
    const resolvedParams = await params;
    const authorName = formatAuthorName(resolvedParams.slug);
    const canonicalUrl = getAuthorUrl(resolvedParams.slug);

    return {
        title: { absolute: `${authorName} | ${siteConfig.name}` },
        description: `Read all news articles, reports, and political analysis authored by ${authorName} on ${siteConfig.name}.`,
        alternates: {
            canonical: canonicalUrl,
        },
    };
}

export default async function AuthorPage({ params, searchParams }: AuthorPageProps) {
    const resolvedParams = await params;
    const sp = searchParams ? await searchParams : {};
    const page = Math.max(1, parseInt(sp.page || '1', 10) || 1);
    const { author, articles, hasMore } = await getAuthorData(resolvedParams.slug, page);
    if (!author && articles.length === 0 && page===1 && !PEN_NAMES[normalizeSlug(resolvedParams.slug)]) {
        notFound();
    }
    const authorName = author?.name || (articles[0] as any)?.author_name || formatAuthorName(resolvedParams.slug);
    const authorUrl = getAuthorUrl(resolvedParams.slug);
    const avatarUrl = author?.avatar_url || author?.avatar;

    const breadcrumbItems = [
        { name: 'Home', url: '/' },
        { name: 'Authors', url: '/about-us' },
        { name: authorName, url: authorUrl },
    ];

    const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbItems);
    const personSchema = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: authorName,
        url: `${siteConfig.url.replace(/\/+$/, '')}${authorUrl}`,
        jobTitle: author?.role || PEN_NAMES[normalizeSlug(resolvedParams.slug)]?.role || `Staff Writer at ${siteConfig.name}`,
        worksFor: { '@type': 'NewsMediaOrganization', name: siteConfig.name, url: siteConfig.url },
    };

    return (
        <>
            <JsonLd data={breadcrumbSchema} />
            <JsonLd data={personSchema} />

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Visual Breadcrumb UI */}
                <Breadcrumbs items={breadcrumbItems} />

                {/* Author Profile Header */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    {avatarUrl ? (
                        <div className="relative w-24 h-24 rounded-full overflow-hidden shrink-0 border-2 border-red-600">
                            <Image
                                src={avatarUrl}
                                alt={authorName}
                                fill
                                className="object-cover"
                            />
                        </div>
                    ) : (
                        <div className="w-24 h-24 bg-red-600 text-white rounded-full flex items-center justify-center font-black text-4xl shrink-0 uppercase shadow-md">
                            {authorName[0]}
                        </div>
                    )}

                    <div className="space-y-2 text-center sm:text-left">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">{authorName}</h1>
                        <p className="text-red-600 font-semibold text-sm">
                            {author?.role || PEN_NAMES[normalizeSlug(resolvedParams.slug)]?.role || `Staff Writer at ${siteConfig.name}`}
                        </p>
                        <p className="text-gray-600 text-sm leading-relaxed max-w-2xl">
                            {author?.bio || PEN_NAMES[normalizeSlug(resolvedParams.slug)]?.bio || `${authorName} writes for ${siteConfig.name}.`}
                        </p>
                    </div>
                </div>

                {/* Author's Articles List Section */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-gray-900 border-l-4 border-red-600 pl-3 uppercase">
                        Articles by {authorName}
                    </h2>

                    {articles.length === 0 ? (
                        <div className="py-12 text-center bg-gray-50 rounded-lg border border-dashed border-gray-300">
                            <p className="text-sm text-gray-500">No published articles found under this author yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {articles.map((article) => {
                                const catName = typeof article.category === 'string' ? article.category : article.category?.name || 'News';
                                const pubDate = article.published_at || article.publishedAt;

                                return (
                                    <Link
                                        key={article.id}
                                        prefetch={false}
                                        href={getArticleUrl(catName, article.slug)}
                                        className="group bg-white border border-gray-200 rounded-lg overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
                                    >
                                        {article.featured_image && (
                                            <div className="aspect-video overflow-hidden bg-gray-100">
                                                <img src={article.featured_image} alt={article.image_alt || article.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                            </div>
                                        )}
                                        <div className="p-5 space-y-2">
                                            <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider">
                                                {catName}
                                            </span>
                                            <h3 className="font-bold text-gray-900 group-hover:text-red-600 line-clamp-2 leading-snug">
                                                {article.title}
                                            </h3>
                                            <p className="text-xs text-gray-600 line-clamp-2">
                                                {article.excerpt}
                                            </p>
                                        </div>
                                        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-[11px] text-gray-500 flex justify-between items-center">
                                            {pubDate ? (
                                                <time dateTime={pubDate}>
                                                    {new Date(pubDate).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })}
                                                </time>
                                            ) : (
                                                <span>Recent</span>
                                            )}
                                            <span className="text-red-600 font-semibold group-hover:underline">Read Article →</span>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                    <div className="flex justify-center gap-3 pt-2">
                        {page>1 && <Link prefetch={false} href={`${authorUrl}?page=${page-1}`} className="px-5 py-2.5 border border-gray-300 rounded-full text-sm font-bold hover:bg-gray-50">← Previous</Link>}
                        {hasMore && <Link prefetch={false} href={`${authorUrl}?page=${page+1}`} className="px-5 py-2.5 bg-[#cc0000] text-white rounded-full text-sm font-bold hover:bg-red-800">See More</Link>}
                    </div>
                </div>
            </main>
        </>
    );
}