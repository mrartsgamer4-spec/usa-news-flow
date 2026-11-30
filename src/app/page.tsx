export const runtime = 'edge';

import Link from 'next/link';
import { getPublishedArticles } from '@/lib/newsService';
import { getArticleUrl, getCategoryUrl } from '@/lib/urls';
import { Clock, TrendingUp, CloudSun, ArrowRight, Flame } from 'lucide-react';
import { AdsterraBanner, AdsterraNative } from '@/components/ads/AdsterraAds';

const HOMEPAGE_CATEGORIES = [
    { title: 'Politics', slug: 'politics' },
    { title: 'U.S. News', slug: 'us-news' },
    { title: 'World', slug: 'world' },
    { title: 'Business', slug: 'business' },
    { title: 'Technology', slug: 'technology' },
    { title: 'Health', slug: 'health' },
    { title: 'Sports', slug: 'sports' },
    { title: 'Entertainment', slug: 'entertainment' },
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

type WeatherData = {
    temperature: number;
    feelsLike: number;
    humidity: number;
    wind: number;
    label: string;
    icon: string;
} | null;

function weatherLabel(code: number): { label: string; icon: string } {
    if (code === 0) return { label: 'Clear', icon: '☀️' };
    if (code === 1) return { label: 'Mostly Clear', icon: '🌤️' };
    if (code === 2) return { label: 'Partly Cloudy', icon: '⛅' };
    if (code === 3) return { label: 'Cloudy', icon: '☁️' };
    if (code === 45 || code === 48) return { label: 'Foggy', icon: '🌫️' };
    if (code >= 51 && code <= 57) return { label: 'Drizzle', icon: '🌦️' };
    if (code >= 61 && code <= 67) return { label: 'Rain', icon: '🌧️' };
    if (code >= 71 && code <= 77) return { label: 'Snow', icon: '❄️' };
    if (code >= 80 && code <= 82) return { label: 'Rain Showers', icon: '🌧️' };
    if (code >= 85 && code <= 86) return { label: 'Snow Showers', icon: '🌨️' };
    if (code >= 95) return { label: 'Thunderstorm', icon: '⛈️' };
    return { label: 'Cloudy', icon: '☁️' };
}

async function getWeather(): Promise<WeatherData> {
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(
            'https://api.open-meteo.com/v1/forecast?latitude=40.7128&longitude=-74.0060&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&temperature_unit=celsius&wind_speed_unit=kmh&timezone=America%2FNew_York',
            { next: { revalidate: 1800 }, signal: controller.signal }
        );
        clearTimeout(timeout);
        if (!res.ok) return null;
        const data = await res.json();
        const c = data?.current;
        if (!c) return null;
        const { label, icon } = weatherLabel(c.weather_code);
        return {
            temperature: Math.round(c.temperature_2m),
            feelsLike: Math.round(c.apparent_temperature),
            humidity: Math.round(c.relative_humidity_2m),
            wind: Math.round(c.wind_speed_10m),
            label,
            icon,
        };
    } catch {
        return null;
    }
}

export default async function Home() {
    const rawArticles = (await getPublishedArticles()) || [];
    const weather = await getWeather();

    const dummyArticles = [
        {
            id: '1',
            title: 'U.S. House Passes Major Infrastructure Bill in Bipartisan Vote',
            slug: 'us-house-passes-major-infrastructure-bill',
            category: 'Politics',
            excerpt: 'The $1.2 trillion bill aims to modernize roads, bridges, public transportation across the country.',
            featured_image: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=1000&q=80',
            published_at: new Date().toISOString()
        },
        {
            id: '2',
            title: 'Stock Markets Rally After Positive Inflation Report',
            slug: 'stock-markets-rally-positive-inflation',
            category: 'Business',
            featured_image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=500&q=80',
            published_at: new Date().toISOString()
        },
        {
            id: '3',
            title: 'Lakers Win Thriller Game 7, Advance to Conference Finals',
            slug: 'lakers-win-thriller-game-7',
            category: 'Sports',
            featured_image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&q=80',
            published_at: new Date().toISOString()
        },
        {
            id: '4',
            title: 'Apple Unveils New iPhone 16 Series with Advanced AI Features',
            slug: 'apple-unveils-iphone-16-ai-features',
            category: 'Technology',
            featured_image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80',
            published_at: new Date().toISOString()
        },
        {
            id: '5',
            title: 'CDC Reports Significant Decline in Seasonal Flu Cases Across the U.S.',
            slug: 'cdc-reports-decline-flu-cases',
            category: 'Health',
            featured_image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=500&q=80',
            published_at: new Date().toISOString()
        }
    ];

    const articles = rawArticles.length > 0 ? rawArticles : dummyArticles;
    const mainFeature = articles[0];
    const latestNews = articles.slice(1, 6);
    // Breaking ticker: ONLY the latest 4 news — nothing else loops in
    const breakingNews = articles.slice(0, 4);
    const topStories = articles.slice(0, 4);

    return (
        <main className="bg-white overflow-x-clip">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">

                {/* Breaking ticker — latest 4 news only, scrolling */}
                <div className="bg-gray-900 text-white rounded-lg overflow-hidden flex items-stretch">
                    <span className="bg-[#cc0000] px-4 py-2.5 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shrink-0">
                        <Flame size={14} /> Breaking
                    </span>
                    <div className="overflow-hidden flex-1 flex items-center">
                        <style>{`@keyframes news-ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }`}</style>
                        <div
                            className="flex whitespace-nowrap hover:[animation-play-state:paused]"
                            style={{ animation: 'news-ticker 40s linear infinite' }}
                        >
                            {[0, 1].map((dup) => (
                                <span key={dup} className="flex" aria-hidden={dup === 1}>
                                    {breakingNews.map((item: any) => (
                                        <Link
                                            key={`${dup}-${item.id}`}
                                            href={getArticleUrl(getCatName(item.category), item.slug)}
                                            className="mx-5 text-sm font-semibold text-gray-100 hover:text-white flex items-center gap-2"
                                        >
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#cc0000] inline-block shrink-0" />
                                            {item.title}
                                        </Link>
                                    ))}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Hero — wide 16:9 feature + Latest sidebar */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {mainFeature && (
                        <article className="lg:col-span-8">
                            <Link
                                href={getArticleUrl(getCatName(mainFeature.category), mainFeature.slug)}
                                className="group block"
                            >
                                <div className="rounded-2xl overflow-hidden bg-gray-100">
                                    <img
                                        src={mainFeature.featured_image || 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=1200&q=80'}
                                        alt={mainFeature.title}
                                        className="w-full aspect-video object-cover group-hover:scale-[1.02] transition duration-500"
                                    />
                                </div>
                                <div className="pt-5">
                                    <div className="flex items-center gap-3 mb-2.5">
                                        <span className="bg-[#cc0000] text-white text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded">
                                            {getCatName(mainFeature.category)}
                                        </span>
                                        <span className="text-xs text-gray-400 flex items-center gap-1 font-medium">
                                            <Clock size={12} /> {timeAgo(mainFeature.published_at)}
                                        </span>
                                    </div>
                                    <h1 className="text-2xl sm:text-4xl font-black text-gray-900 leading-tight tracking-tight group-hover:text-[#cc0000] transition-colors">
                                        {mainFeature.title}
                                    </h1>
                                    {mainFeature.excerpt && (
                                        <p className="text-gray-600 text-base sm:text-lg mt-3 leading-relaxed line-clamp-3">
                                            {mainFeature.excerpt}
                                        </p>
                                    )}
                                    <span className="inline-flex items-center gap-1.5 mt-4 text-sm font-bold text-[#cc0000]">
                                        Read Full Story <ArrowRight size={16} />
                                    </span>
                                </div>
                            </Link>
                        </article>
                    )}

                    {/* Latest news + weather */}
                    <aside className="lg:col-span-4 space-y-6">
                        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-1">
                                <h2 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-[#cc0000] inline-block animate-pulse" />
                                    Latest News
                                </h2>
                                <Link
                                    href="/news/category/us-news?sub=breaking-news"
                                    className="text-xs font-bold text-[#cc0000] hover:underline"
                                >
                                    View All
                                </Link>
                            </div>
                            <div>
                                {latestNews.map((item: any) => (
                                    <Link
                                        key={item.id}
                                        href={getArticleUrl(getCatName(item.category), item.slug)}
                                        className="group flex gap-3 py-3.5 border-b border-gray-100 last:border-0"
                                    >
                                        <div className="w-20 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                                            <img
                                                src={item.featured_image || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&q=80'}
                                                alt={item.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <span className="text-[10px] font-black text-[#cc0000] uppercase tracking-wider block mb-0.5">
                                                {getCatName(item.category)}
                                            </span>
                                            <h3 className="text-sm font-bold text-gray-900 group-hover:text-[#cc0000] line-clamp-2 leading-snug">
                                                {item.title}
                                            </h3>
                                            <span className="text-[11px] text-gray-400 mt-1 flex items-center gap-1">
                                                <Clock size={11} /> {timeAgo(item.published_at)}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5">
                            <span className="text-xs font-black text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                <CloudSun size={16} className="text-[#cc0000]" /> Weather – New York
                            </span>
                            {weather ? (
                                <div className="flex items-center justify-between mt-3">
                                    <div className="flex items-center gap-3">
                                        <span className="text-4xl">{weather.icon}</span>
                                        <div>
                                            <span className="text-3xl font-black text-gray-900">{weather.temperature}°C</span>
                                            <span className="text-xs font-semibold text-gray-500 block">{weather.label}</span>
                                        </div>
                                    </div>
                                    <div className="text-xs font-medium text-gray-600 space-y-1 text-right">
                                        <p>Humidity: <span className="font-bold text-gray-900">{weather.humidity}%</span></p>
                                        <p>Wind: <span className="font-bold text-gray-900">{weather.wind} kmh</span></p>
                                        <p>Feels like: <span className="font-bold text-gray-900">{weather.feelsLike}°C</span></p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-gray-500 font-medium mt-3">Weather unavailable right now.</p>
                            )}
                        </div>
                    </aside>
                </section>

                {/* Adsterra 728x90 Banner — home page, below hero */}
                <AdsterraBanner />

                {/* Top Stories */}
                <section className="pt-8 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-black text-gray-900 uppercase tracking-wide flex items-center gap-2">
                            <TrendingUp size={20} className="text-[#cc0000]" /> Top Stories
                        </h2>
                        <Link
                            href="/news/category/us-news"
                            className="text-sm font-bold text-[#cc0000] hover:underline flex items-center gap-1"
                        >
                            View All <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {topStories.map((item: any) => (
                            <Link
                                key={item.id}
                                href={getArticleUrl(getCatName(item.category), item.slug)}
                                className="group flex flex-col bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition"
                            >
                                <div className="aspect-video bg-gray-100 overflow-hidden">
                                    <img
                                        src={item.featured_image || 'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=600&q=80'}
                                        alt={item.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                    />
                                </div>
                                <div className="p-4 flex flex-col flex-grow">
                                    <span className="text-[10px] font-black text-[#cc0000] uppercase tracking-wider mb-1.5">
                                        {getCatName(item.category)}
                                    </span>
                                    <h3 className="text-[15px] font-bold text-gray-900 group-hover:text-[#cc0000] line-clamp-2 leading-snug">
                                        {item.title}
                                    </h3>
                                    <span className="text-[11px] text-gray-400 mt-auto pt-3 flex items-center gap-1">
                                        <Clock size={11} /> {timeAgo(item.published_at)}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Adsterra Native Banner — home page, below Top Stories */}
                <AdsterraNative />

                {/* Category sections */}
                <div className="space-y-12 pt-8 border-t border-gray-100">
                    {HOMEPAGE_CATEGORIES.map((cat) => {
                        const catArticles = articles.filter((a: any) => {
                            const rawCat = (getCatName(a.category) || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                            const target = cat.slug.toLowerCase().replace(/[^a-z0-9]/g, '');
                            return rawCat.includes(target) || target.includes(rawCat);
                        }).slice(0, 4);

                        // ক্যাটাগরিতে খবর না থাকলে তা ব্ল্যাঙ্ক রাখবে, অন্য খবরের সাথে মেশাবে না
                        if (catArticles.length === 0) return null;

                        return (
                            <section key={cat.slug} className="space-y-5">
                                <div className="flex items-center justify-between border-b-2 border-gray-900 pb-2">
                                    <h2 className="text-xl sm:text-2xl font-black text-gray-900 uppercase tracking-wide flex items-center gap-2">
                                        <span className="w-2.5 h-6 bg-[#cc0000] inline-block rounded-sm"></span>
                                        {cat.title}
                                    </h2>
                                    <Link
                                        href={getCategoryUrl(cat.slug)}
                                        className="text-xs sm:text-sm font-bold text-[#cc0000] hover:underline flex items-center gap-1"
                                    >
                                        View All {cat.title} <ArrowRight size={14} />
                                    </Link>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                                    {catArticles.map((article: any) => (
                                        <Link
                                            key={article.id}
                                            href={getArticleUrl(getCatName(article.category), article.slug)}
                                            className="group bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col"
                                        >
                                            {article.featured_image && (
                                                <div className="aspect-video w-full overflow-hidden bg-gray-100">
                                                    <img
                                                        src={article.featured_image}
                                                        alt={article.title}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                                    />
                                                </div>
                                            )}
                                            <div className="p-4 flex flex-col flex-1">
                                                <h3 className="text-[15px] font-bold text-gray-900 group-hover:text-[#cc0000] line-clamp-2 leading-snug">
                                                    {article.title}
                                                </h3>
                                                <div className="mt-auto pt-3 text-[11px] text-gray-400 flex items-center gap-1">
                                                    <Clock size={11} />
                                                    <span>{timeAgo(article.published_at || article.created_at)}</span>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>

            </div>
        </main>
    );
}
