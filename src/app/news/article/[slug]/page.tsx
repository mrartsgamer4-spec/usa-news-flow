export const runtime = 'edge';

import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getRequestContext } from '@cloudflare/next-on-pages';
import { siteConfig } from '@/lib/siteConfig';
import { generateNewsArticleSchema } from '@/lib/seoSchemas';
import { getAuthorUrl, getArticleUrl } from '@/lib/urls';
import JsonLd from '@/components/seo/JsonLd';
import { User, Calendar, Tag } from 'lucide-react';

interface ArticlePageProps {
    params: Promise<{
        category?: string;
        slug: string;
    }>;
}

async function getArticle(slug: string, countView = false) {
    try {
        let db: any = null;
        try {
            const ctx = getRequestContext();
            db = ctx?.env?.DB;
        } catch (e) { }
        if (!db) db = (process.env as any).DB;
        if (!db) return null;

        const rawSlug = (slug || '').trim();
        const decodedSlug = decodeURIComponent(rawSlug).trim();

        // ডিকোড করা স্লাগ এবং কেস-ইনসেনসিটিভ চেক
        const stmt = db.prepare(`
            SELECT * FROM articles
            WHERE slug = ? OR slug = ? OR LOWER(slug) = LOWER(?)
            LIMIT 1
        `);
        const article = await stmt.bind(rawSlug, decodedSlug, decodedSlug).first();
        if (article && countView) {
            // Count this visit: views were never incremented anywhere, so new
            // posts stayed at 0 in the admin dashboard.
            try {
                await db
                    .prepare('UPDATE articles SET views = COALESCE(views, 0) + 1 WHERE id = ?')
                    .bind(article.id)
                    .run();
            } catch (e) { }
        }
        return article || null;
    } catch (e) {
        console.error('Error fetching single article from D1:', e);
        return null;
    }
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
    const resolvedParams = await params;
    const article: any = await getArticle(resolvedParams.slug);

    if (!article) {
        return {
            title: 'Article Not Found',
        };
    }

    const baseUrl = siteConfig.url.replace(/\/+$/, '');
    const canonicalUrl = article.canonical_url || `${baseUrl}/news/article/${article.slug}`;
    const description = article.excerpt || article.title;
    const images = article.featured_image ? [article.featured_image] : [];
    const authorName = article.author_name || article.reporter_name || 'Staff Reporter';

    return {
        title: { absolute: `${article.title} | ${siteConfig.name}` },
        description,
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            title: article.title,
            description,
            url: canonicalUrl,
            type: 'article',
            images,
            authors: [authorName],
            publishedTime: article.published_at || article.created_at,
            modifiedTime: article.updated_at || article.published_at || article.created_at,
        },
        twitter: {
            card: 'summary_large_image',
            title: article.title,
            description,
            images,
        },
    };
}

// Article body: the content stored in D1 is plain text (newlines only, no <p> tags),
// and HTML collapses newlines — so the whole article used to render as ONE wall of
// text. This splits it into proper steps: short heading lines become <h2>, the rest
// becomes spaced paragraphs. If the text has no newlines at all, it is split into
// ~3-sentence paragraphs so it still reads in steps on mobile.
// Images: <img src="..."> tags pasted in the admin panel are kept as image blocks
// (only the src/alt are read, every other tag is still stripped for safety).

// Pull a "Source: ..." / "Sources: ..." line and a "Photo: ..." /
// "Image credit: ..." line out of the stored article text, so they can be
// shown properly (clickable source link, credit under the photo) instead
// of sitting as plain text inside the body. Stored columns
// (source_name/source_url/image_credit/image_caption) are used first when
// present; the text lines are the fallback for existing articles.
function extractCreditLines(content: string) {
    let sourceText = '';
    let sourceUrl = '';
    let photoCredit = '';
    const kept: string[] = [];
    for (const rawLine of (content || '').split(/\r?\n/)) {
        const line = rawLine.trim();
        const sourceMatch = line.match(/^(?:sources?|reporting by)\s*:\s*(.+)$/i);
        const photoMatch = line.match(/^(?:photo|image|picture)(?:\s+credit)?\s*:\s*(.+)$/i);
        if (sourceMatch && !sourceText) {
            const value = sourceMatch[1].trim();
            const urlMatch = value.match(/https?:\/\/[^\s)]+/i);
            if (urlMatch) {
                sourceUrl = urlMatch[0];
                sourceText = value.replace(urlMatch[0], '').replace(/[\s\-–—:|]+$/, '').trim() || urlMatch[0];
            } else {
                sourceText = value;
            }
            continue;
        }
        if (photoMatch && !photoCredit) {
            photoCredit = photoMatch[1].trim();
            continue;
        }
        kept.push(rawLine);
    }
    return { sourceText, sourceUrl, photoCredit, cleanedContent: kept.join('\n') };
}

// A trailing line made only of hashtags ("#News #Health ...") is template
// clutter, not article text — drop it from the rendered body. The Bengal
// to Global Kitchen interview keeps its line, per editorial decision.
function stripHashtagLine(content: string, slug: string): string {
    if ((slug || '').includes('bengal-to-global-kitchen')) return content;
    return (content || '')
        .split(/\r?\n/)
        .filter((line) => {
            const t = line.trim();
            if (!t.startsWith('#')) return true;
            const tokens = t.split(/\s+/);
            const hashTokens = tokens.filter((tok) => tok.startsWith('#')).length;
            return hashTokens < 2 || hashTokens / tokens.length < 0.5;
        })
        .join('\n');
}

async function getRelatedArticles(category: string, currentSlug: string) {
    try {
        let db: any = null;
        try {
            const ctx = getRequestContext();
            db = ctx?.env?.DB;
        } catch (e) { }
        if (!db) db = (process.env as any).DB;
        if (!db || !category) return [];
        const { results } = await db.prepare(
            `SELECT id, title, slug, category, featured_image, image_alt, published_at, created_at
             FROM articles
             WHERE status = 'published' AND category = ? AND slug != ?
             ORDER BY published_at DESC
             LIMIT 3`
        ).bind(category, currentSlug).all();
        return results || [];
    } catch (e) {
        return [];
    }
}

type BodyBlock = { type: 'h2' | 'p' | 'img'; text: string; alt?: string };

function renderArticleBody(content: string): BodyBlock[] | null {
    if (!content) return null;

    // Pull <img> tags out first and mark their position, so the tag-stripping
    // below does not delete them. Only http(s) image URLs are kept.
    const images: { src: string; alt: string }[] = [];
    const withMarkers = content.replace(/<img\b[^>]*>/gi, (tag) => {
        const srcMatch = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
        const altMatch = tag.match(/\balt\s*=\s*["']([^"']*)["']/i);
        const src = srcMatch ? srcMatch[1].trim() : '';
        if (!/^https?:\/\//i.test(src)) return '\n';
        images.push({ src, alt: altMatch ? altMatch[1].trim() : '' });
        return `\n[[IMG_${images.length - 1}]]\n`;
    });

    const text = withMarkers
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n\n')
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/g, "'");
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return null;

    const blocks: BodyBlock[] = [];
    let current: string[] = [];
    const flush = () => {
        if (current.length) {
            blocks.push({ type: 'p', text: current.join(' ') });
            current = [];
        }
    };
    lines.forEach((line, i) => {
        const imgMatch = line.match(/^\[\[IMG_(\d+)\]\]$/);
        if (imgMatch) {
            flush();
            const img = images[Number(imgMatch[1])];
            if (img) blocks.push({ type: 'img', text: img.src, alt: img.alt });
            return;
        }
        const next = lines[i + 1];
        // Subheading: short line, no ending punctuation, followed by a long line
        const isHeading =
            line.length <= 55 &&
            !/[.!?:]$/.test(line) &&
            !!next && next.length > 100;
        if (isHeading) {
            flush();
            blocks.push({ type: 'h2', text: line });
        } else {
            current.push(line);
        }
    });
    flush();

    // No newlines in the stored text at all → one giant paragraph: split into steps
    if (blocks.length === 1 && blocks[0].type === 'p' && blocks[0].text.length > 1200) {
        const sentences = blocks[0].text.match(/[^.!?]+[.!?]+["']?\s*/g) || [blocks[0].text];
        const chunks: BodyBlock[] = [];
        for (let i = 0; i < sentences.length; i += 3) {
            chunks.push({ type: 'p', text: sentences.slice(i, i + 3).join(' ').trim() });
        }
        return chunks;
    }
    return blocks;
}

export default async function SingleArticlePage({ params }: ArticlePageProps) {
    const resolvedParams = await params;
    const article: any = await getArticle(resolvedParams.slug, true);

    if (!article) {
        notFound();
    }

    const credits = extractCreditLines(article.content || '');
    const bodyBlocks = renderArticleBody(stripHashtagLine(credits.cleanedContent, article.slug || ''));
    const sourceName = article.source_name || credits.sourceText;
    const sourceUrl = article.source_url || credits.sourceUrl;
    const photoCredit = article.image_credit || article.image_caption || credits.photoCredit;
    const relatedArticles: any[] = await getRelatedArticles(article.category, article.slug);
    const authorName = article.author_name || article.reporter_name || 'Staff Reporter';
    const authorUrl = getAuthorUrl(authorName);
    const newsArticleSchema = {
        ...generateNewsArticleSchema({ ...article, author: authorName }),
        author: {
            '@type': 'Person',
            name: authorName,
            url: `${siteConfig.url.replace(/\/+$/, '')}${authorUrl}`,
        },
    };

    const shareUrl = encodeURIComponent(`${siteConfig.url.replace(/\/+$/,'')}/news/article/${article.slug}`);
    const shareTitle = encodeURIComponent(article.title || '');
    const isHealth = /health/i.test(article.category || '');
    return (
        <>
            <JsonLd data={newsArticleSchema} />
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 overflow-x-clip">
            <div className="space-y-3">
                <span className="inline-block px-3 py-1 bg-red-100 text-[#cc0000] text-xs font-black uppercase rounded-full tracking-wider">
                    {article.category}
                </span>
                <h1 className="text-2xl sm:text-4xl font-black text-gray-900 leading-tight">
                    {article.title}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-500 pt-2 border-b border-gray-200 pb-4">
                    <Link prefetch={false} rel="author" href={authorUrl} className="flex items-center gap-1.5 text-gray-800 font-bold hover:text-[#cc0000]">
                        <User size={14} className="text-[#cc0000]" />
                        {authorName}
                    </Link>
                    <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        <time dateTime={article.published_at || article.created_at}>
                            {new Date(article.published_at || article.created_at).toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric'
                            })}
                        </time>
                    </span>
                    <span className="flex items-center gap-2 ml-auto">
                        <a href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 bg-[#1877f2] text-white rounded text-[11px] font-bold">Facebook</a>
                        <a href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 bg-black text-white rounded text-[11px] font-bold">X</a>
                        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 bg-[#0a66c2] text-white rounded text-[11px] font-bold">LinkedIn</a>
                        <a href={`https://www.facebook.com/dialog/send?link=${shareUrl}&app_id=&redirect_uri=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 bg-purple-600 text-white rounded text-[11px] font-bold">Messenger</a>
                    </span>
                </div>
            </div>

            {article.featured_image && (
                <figure className="w-full rounded-2xl overflow-hidden shadow-sm bg-gray-100 border border-gray-200">
                    <img
                        src={article.featured_image}
                        alt={article.image_alt || article.title}
                        className="w-full max-h-[480px] object-cover"
                    />
                    {(photoCredit || article.image_alt) && (
                        <figcaption className="p-2.5 text-xs text-gray-500 italic bg-gray-50 border-t border-gray-100 text-center">
                            {photoCredit ? `Photo: ${photoCredit}` : article.image_alt}
                        </figcaption>
                    )}
                </figure>
            )}

            {article.excerpt && (
                <p className="text-base sm:text-lg font-semibold text-gray-700 leading-relaxed italic border-l-4 border-[#cc0000] pl-4">
                    {article.excerpt}
                </p>
            )}

            {/* Article body in steps: spaced paragraphs + real subheadings + inline images */}
            <div className="pt-2">
                {bodyBlocks?.map((block, i) =>
                    block.type === 'h2' ? (
                        <h2 key={i} className="text-xl sm:text-2xl font-black text-gray-900 mt-8 mb-4 leading-snug">
                            {block.text}
                        </h2>
                    ) : block.type === 'img' ? (
                        <figure key={i} className="my-6">
                            <img
                                src={block.text}
                                alt={block.alt || article.title}
                                loading="lazy"
                                className="w-full rounded-2xl border border-gray-200"
                            />
                            {block.alt && (
                                <figcaption className="p-2.5 text-xs text-gray-500 italic text-center">
                                    {block.alt}
                                </figcaption>
                            )}
                        </figure>
                    ) : (
                        <p key={i} className="text-gray-800 text-[17px] sm:text-lg leading-[1.9] mb-6">
                            {block.text}
                        </p>
                    )
                )}
            </div>

            {isHealth && (<p className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900"><strong>Medical disclaimer:</strong> This article is for general information only and is not medical advice. Please consult a qualified healthcare professional for diagnosis or treatment.</p>)}
            {(sourceName || sourceUrl) && (
                <p className="pt-6 border-t border-gray-200 text-sm text-gray-600">
                    <span className="font-bold text-gray-800">Source: </span>
                    {sourceUrl ? (
                        <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[#cc0000] font-semibold hover:underline">
                            {sourceName || sourceUrl}
                        </a>
                    ) : (
                        <span>{sourceName}</span>
                    )}
                </p>
            )}

            {relatedArticles.length > 0 && (
                <section className="pt-8 border-t border-gray-200">
                    <h2 className="text-xl font-black text-gray-900 border-l-4 border-[#cc0000] pl-3 uppercase mb-5">Related News</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        {relatedArticles.map((rel: any) => (
                            <Link prefetch={false} key={rel.id} href={getArticleUrl(rel.category, rel.slug)} className="group block">
                                {rel.featured_image && (
                                    <div className="aspect-video overflow-hidden rounded-xl bg-gray-100">
                                        <img src={rel.featured_image} alt={rel.image_alt || rel.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                    </div>
                                )}
                                <span className="text-[11px] font-black text-[#cc0000] uppercase tracking-wider block mt-2.5">{rel.category}</span>
                                <h3 className="text-[15px] font-bold text-gray-900 group-hover:underline line-clamp-3 leading-snug mt-0.5">{rel.title}</h3>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {article.tags && (
                <div className="pt-6 border-t border-gray-200 flex flex-wrap items-center gap-2">
                    <Tag size={14} className="text-gray-400" />
                    {article.tags.split(',').map((tag: string, idx: number) => (
                        <span key={idx} className="bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-md font-semibold">
                            {tag.trim().replace(/^#+/, '')}
                        </span>
                    ))}
                </div>
            )}
            </main>
        </>
    );
}
