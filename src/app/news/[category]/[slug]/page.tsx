export const runtime = 'edge';

import { permanentRedirect } from 'next/navigation';

interface ArticlePageProps {
    params: Promise<{
        category?: string;
        slug: string;
    }>;
}

// Legacy duplicate route: /news/[category]/[slug] used to render the same
// article as /news/article/[slug], creating duplicate pages for search
// engines. Send every legacy URL permanently to the one canonical
// article URL instead of rendering a second copy.
export default async function LegacyArticlePage({ params }: ArticlePageProps) {
    const resolvedParams = await params;
    const slug = encodeURIComponent(decodeURIComponent(resolvedParams.slug || '').trim());
    permanentRedirect(`/news/article/${slug}`);
}
