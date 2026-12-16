export const runtime = 'edge';

import Link from 'next/link';
import { getPublishedArticles } from '@/lib/newsService';
import { getArticleUrl, getCategoryUrl } from '@/lib/urls';
import { Clock, ArrowRight, Flame, ChevronDown } from 'lucide-react';

const HOMEPAGE_CATEGORIES = [
    { title: 'U.S. News', slug: 'us-news' },
    { title: 'World', slug: 'world' },
    { title: 'Business', slug: 'business' },
    { title: 'Tech', slug: 'tech' },
    { title: 'Entertainment', slug: 'entertainment' },
    { title: 'Sports', slug: 'sports' },
    { title: 'Politics', slug: 'politics' },
    { title: 'Health', slug: 'health' },
];

function timeAgo(dateString?: string): string {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Recently';
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
    return `${Math.floor(seconds / 2592000)}mo ago`;
}

function getCatName(cat: any): string {
    if (typeof cat === 'string') return cat;
    if (cat && typeof cat === 'object' && 'name' in cat) return cat.name || 'News';
    return 'News';
}

async function getWeatherF(): Promise<{ tempF: number; icon: string } | null> {
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(
            'https://api.open-meteo.com/v1/forecast?latitude=40.7128&longitude=-74.0060&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=America%2FNew_York',
            { next: { revalidate: 1800 }, signal: controller.signal }
        );
        clearTimeout(timeout);
        if (!res.ok) return null;
        const data = await res.json();
        const c = data?.current;
        if (!c) return null;
        const code = c.weather_code;
        const icon = code === 0 ? '☀️' : code <= 2 ? '🌤️' : code === 3 ? '☁️' : code >= 71 && code <= 77 ? '❄️' : code >= 51 ? '🌧️' : '☁️';
        return { tempF: Math.round(c.temperature_2m), icon };
    } catch {
        return null;
    }
}

function Card({ item }: { item: any }) {
    return (
        <Link href={getArticleUrl(getCatName(item.category), item.slug)} className="group block">
            <div className="aspect-square sm:aspect-video overflow-hidden bg-gray-100">
                <img src={item.featured_image || 'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=600&q=80'} alt={item.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
            </div>
            <span className="text-[11px] font-black text-[#cc0000] uppercase tracking-wider block mt-2.5">{getCatName(item.category)}</span>
            <h3 className="text-[15px] font-bold text-gray-900 group-hover:underline line-clamp-3 leading-snug mt-0.5">{item.title}</h3>
            <span className="text-[11px] text-gray-500 mt-1.5 flex items-center gap-1"><Clock size={11} /> {timeAgo(item.published_at || item.created_at)}</span>
        </Link>
    );
}

export default async function Home() {
    const articles = (await getPublishedArticles()) || [];
    const weather = await getWeatherF();
    const mainFeature = articles[0];
    const latestNews = articles.slice(1, 5);
    const breakingNews = articles.slice(0, 4);
    const topStories = articles.slice(0, 8);
    const nyDate = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    return (
        <main className="bg-white overflow-x-clip">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-10">
                {/* Date + New York temperature strip */}
                <div className="flex items-center justify-between text-xs sm:text-sm text-gray-600 border-b border-gray-200 pb-2.5">
                    <span className="font-semibold">{nyDate}</span>
                    <span className="font-semibold">New York {weather ? `${weather.icon} ${weather.tempF}°F` : ''}</span>
                </div>

                {/* Breaking ticker — latest 4 only */}
                <div className="bg-gray-900 text-white overflow-hidden flex items-stretch">
                    <span className="bg-[#cc0000] px-4 py-2.5 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shrink-0"><Flame size={14} /> Breaking</span>
                    <div className="overflow-hidden flex-1 flex items-center">
                        <style>{`@keyframes news-ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }`}</style>
                        <div className="flex whitespace-nowrap hover:[animation-play-state:paused]" style={{ animation: 'news-ticker 40s linear infinite' }}>
                            {[0, 1].map((dup) => (
                                <span key={dup} className="flex" aria-hidden={dup === 1}>
                                    {breakingNews.map((item: any) => (
                                        <Link key={`${dup}-${item.id}`} href={getArticleUrl(getCatName(item.category), item.slug)} className="mx-5 text-sm font-semibold text-gray-100 hover:text-white flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#cc0000] inline-block shrink-0" />{item.title}
                                        </Link>
                                    ))}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Hero + Latest News (BBC style) */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {mainFeature && (
                        <article className="lg:col-span-8">
                            <Link href={getArticleUrl(getCatName(mainFeature.category), mainFeature.slug)} className="group block">
                                <div className="overflow-hidden bg-gray-100">
                                    <img src={mainFeature.featured_image || 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=1200&q=80'} alt={mainFeature.title} className="w-full aspect-video object-cover group-hover:scale-[1.02] transition duration-500" />
                                </div>
                                <span className="inline-block bg-[#cc0000] text-white text-[11px] font-black uppercase tracking-wider px-2.5 py-1 mt-4">{getCatName(mainFeature.category)}</span>
                                <h1 className="text-2xl sm:text-4xl font-black text-gray-900 leading-tight tracking-tight group-hover:underline mt-2.5">{mainFeature.title}</h1>
                                {mainFeature.excerpt && <p className="text-gray-600 text-base sm:text-lg mt-3 leading-relaxed line-clamp-3">{mainFeature.excerpt}</p>}
                                <span className="text-xs text-gray-500 mt-3 flex items-center gap-1"><Clock size={12} /> {timeAgo(mainFeature.published_at || mainFeature.created_at)}</span>
                            </Link>
                        </article>
                    )}
                    <aside className="lg:col-span-4">
                        <div className="flex items-center justify-between border-b-2 border-[#cc0000] pb-2 mb-1">
                            <h2 className="text-lg font-black text-gray-900">Latest News</h2>
                            <span className="text-[11px] font-black text-[#cc0000] uppercase flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#cc0000] animate-pulse inline-block" /> Live</span>
                        </div>
                        {latestNews.map((item: any) => (
                            <Link key={item.id} href={getArticleUrl(getCatName(item.category), item.slug)} className="group flex gap-3 py-3.5 border-b border-gray-200 last:border-0">
                                <div className="w-24 h-[68px] overflow-hidden bg-gray-100 shrink-0">
                                    <img src={item.featured_image || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&q=80'} alt={item.title} loading="lazy" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <span className="text-[10px] font-black text-[#cc0000] uppercase tracking-wider block">{getCatName(item.category)}</span>
                                    <h3 className="text-sm font-bold text-gray-900 group-hover:underline line-clamp-2 leading-snug">{item.title}</h3>
                                    <span className="text-[11px] text-gray-500 mt-1 block">{timeAgo(item.published_at || item.created_at)}</span>
                                </div>
                            </Link>
                        ))}
                    </aside>
                </section>

                {/* Top Stories — 8 only, CPU-safe */}
                <section>
                    <h2 className="text-2xl font-black text-gray-900 border-b-2 border-[#cc0000] pb-2 mb-6">Top Stories</h2>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                        {topStories.map((item: any) => <Card key={item.id} item={item} />)}
                    </div>
                </section>

                {/* See More reveals category sections, 4 news each */}
                <details className="group/details">
                    <summary className="list-none cursor-pointer text-center [&::-webkit-details-marker]:hidden">
                        <span className="inline-flex items-center gap-2 border-2 border-[#cc0000] text-[#cc0000] font-bold text-sm px-8 py-2.5 rounded-full hover:bg-[#cc0000] hover:text-white transition">
                            See More News <ChevronDown size={16} className="group-open/details:rotate-180 transition" />
                        </span>
                    </summary>
                    <div className="space-y-12 mt-10">
                        {HOMEPAGE_CATEGORIES.map((cat) => {
                            const catArticles = articles.filter((a: any) => {
                                const rawCat = (getCatName(a.category) || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                                const target = cat.slug.toLowerCase().replace(/[^a-z0-9]/g, '');
                                const alt = cat.title.toLowerCase().replace(/[^a-z0-9]/g, '');
                                return rawCat.includes(target) || target.includes(rawCat) || rawCat.includes(alt) || alt.includes(rawCat);
                            }).slice(0, 4);
                            if (catArticles.length === 0) return null;
                            return (
                                <section key={cat.slug}>
                                    <div className="flex items-center justify-between border-b-2 border-[#cc0000] pb-2 mb-6">
                                        <h2 className="text-xl sm:text-2xl font-black text-gray-900">{cat.title}</h2>
                                        <Link href={getCategoryUrl(cat.slug)} className="text-xs sm:text-sm font-bold text-[#cc0000] hover:underline flex items-center gap-1">View All <ArrowRight size={14} /></Link>
                                    </div>
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                                        {catArticles.map((article: any) => <Card key={article.id} item={article} />)}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                </details>
            </div>
        </main>
    );
}
