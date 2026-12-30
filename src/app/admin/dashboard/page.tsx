'use client';

export const runtime = 'edge';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    PlusCircle, ExternalLink,
    RefreshCw, CheckCircle, AlertCircle, Eye,
    Edit, Trash2, XCircle, UploadCloud, Loader2, BarChart2, Search
} from 'lucide-react';

const PAGE_SIZE = 10;

export default function AdminDashboard() {
    const [articles, setArticles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [total, setTotal] = useState(0);
    const [totalViews, setTotalViews] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeSearch, setActiveSearch] = useState('');

    // এডিট আইডি স্টেট
    const [editingId, setEditingId] = useState<string | null>(null);

    // ফর্ম স্টেট
    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [category, setCategory] = useState('U.S. News');
    const [subCategory, setSubCategory] = useState('');
    const [reporterName, setReporterName] = useState('');
    const [featuredImage, setFeaturedImage] = useState('');
    const [imageAlt, setImageAlt] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [content, setContent] = useState('');
    const [tags, setTags] = useState('');

    const CATEGORY_LIST = [
        { name: 'Politics', subs: ['Congress', 'Elections', 'Policy & Law'] },
        { name: 'U.S. News', subs: ['Donald Trump', 'White House News', 'Breaking News'] },
        { name: 'World', subs: ['Global Affairs', 'Europe', 'Asia-Pacific', 'Middle East'] },
        { name: 'Business', subs: ['Economy', 'Markets', 'Finance', 'Real Estate'] },
        { name: 'Tech', subs: ['AI News', 'Latest AI News', 'AI Technology'] },
        { name: 'Health', subs: ['Medicine', 'Wellness', 'Research'] },
        { name: 'Sports', subs: ['NFL & Football', 'NBA & Basketball', 'Cricket'] },
        { name: 'Entertainment', subs: [] },
        { name: 'Opinion', subs: [] }
    ];

    // টাইটেল লেখার সাথে সাথে অটো স্লাগ তৈরি
    const handleTitleChange = (val: string) => {
        setTitle(val);
        if (!editingId) {
            const autoSlug = val
                .toLowerCase()
                .trim()
                .replace(/[^\w\s-]/g, '')
                .replace(/[\s_-]+/g, '-')
                .replace(/^-+|-+$/g, '');
            setSlug(autoSlug);
        }
    };

    // সার্ভার থেকে ১০টা করে নিউজ আনা (pagination — CPU/D1 বাঁচাতে)
    const loadArticles = async (startOffset: number, append: boolean, query: string = activeSearch) => {
        if (append) setLoadingMore(true);
        else setLoading(true);
        try {
            const q = query.trim() ? `&q=${encodeURIComponent(query.trim())}` : '';
            const res = await fetch(`/api/news?limit=${PAGE_SIZE}&offset=${startOffset}${q}`);
            const data = await res.json();
            if (data.success) {
                setArticles(append ? [...articles, ...(data.articles || [])] : (data.articles || []));
                if (typeof data.total === 'number') setTotal(data.total);
                if (typeof data.totalViews === 'number') setTotalViews(data.totalViews);
            }
        } catch (e) {
            console.error('Failed to load articles', e);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    // প্রথম ১০টা লোড করা (রিফ্রেশ / ডিলিট / পাবলিশের পরেও এটাই চলে)
    const fetchArticles = async () => {
        await loadArticles(0, false);
    };

    // Load More — পরের ১০টা যোগ করা
    const handleLoadMore = async () => {
        await loadArticles(articles.length, true);
    };

    // পুরনো নিউজ খোঁজা — title, slug বা পুরো article URL দিলেও চলবে
    const handleSearch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        let q = searchQuery.trim();
        const urlMatch = q.match(/\/news\/article\/([^/?#\s]+)/);
        if (urlMatch) q = decodeURIComponent(urlMatch[1]);
        setActiveSearch(q);
        await loadArticles(0, false, q);
    };

    const clearSearch = async () => {
        setSearchQuery('');
        setActiveSearch('');
        await loadArticles(0, false, '');
    };

    useEffect(() => {
        fetchArticles();
    }, []);

    // ImgBB ফাইল আপলোড হ্যান্ডলার (সরাসরি ডিরেক্ট ছবি লিঙ্ক বের করবে)
    const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingImage(true);
        setMessage(null);

        const formData = new FormData();
        formData.append('image', file);

        try {
            const res = await fetch(`https://api.imgbb.com/1/upload?key=36564569009394d92b157100d0372745`, {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (data.success && data.data?.url) {
                // ডিরেক্ট ছবি লিঙ্ক বসানো
                setFeaturedImage(data.data.url);
                setMessage({ type: 'success', text: 'Image uploaded successfully to ImgBB!' });
            } else {
                setMessage({ type: 'error', text: 'Failed to upload image. Please try again.' });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Image upload failed due to network error.' });
        } finally {
            setUploadingImage(false);
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setTitle('');
        setSlug('');
        setReporterName('');
        setFeaturedImage('');
        setImageAlt('');
        setExcerpt('');
        setContent('');
        setTags('');
        setSubCategory('');
        setCategory('U.S. News');
    };

    const handleEdit = (article: any) => {
        setEditingId(article.id);
        setTitle(article.title || '');
        setSlug(article.slug || '');
        setCategory(article.category || 'U.S. News');
        setSubCategory(article.sub_category || article.subcategory || '');
        setReporterName(article.author_name || article.reporter_name || '');
        setFeaturedImage(article.featured_image || '');
        setImageAlt(article.image_alt || '');
        setExcerpt(article.excerpt || '');
        setContent(article.content || '');
        setTags(article.tags || '');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this news article?')) return;

        try {
            const res = await fetch(`/api/news?id=${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
                setMessage({ type: 'success', text: 'Article deleted successfully!' });
                fetchArticles();
            } else {
                setMessage({ type: 'error', text: data.error || 'Failed to delete.' });
            }
        } catch (e) {
            setMessage({ type: 'error', text: 'Server error while deleting.' });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) {
            setMessage({ type: 'error', text: 'Title and content are required!' });
            return;
        }

        setSubmitting(true);
        setMessage(null);

        const payload = {
            id: editingId,
            title,
            slug,
            category,
            sub_category: subCategory,
            subcategory: subCategory,
            reporter_name: reporterName,
            author_name: reporterName,
            featured_image: featuredImage,
            image_alt: imageAlt || title,
            excerpt,
            content,
            tags,
            status: 'published'
        };

        try {
            const res = await fetch('/api/news', {
                method: editingId ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (data.success) {
                setMessage({
                    type: 'success',
                    text: editingId ? 'Article updated successfully!' : 'Article published successfully!'
                });
                resetForm();
                fetchArticles();
            } else {
                setMessage({ type: 'error', text: data.error || 'Failed to save article.' });
            }
        } catch (err: any) {
            setMessage({ type: 'error', text: 'Server error occurred.' });
        } finally {
            setSubmitting(false);
        }
    };

    const currentSubs = CATEGORY_LIST.find(c => c.name.toLowerCase() === category.toLowerCase())?.subs || [];
    const hasMore = total > 0 && articles.length < total;

    return (
        <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Header */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                            <span className="w-3 h-7 bg-[#cc0000] inline-block rounded-sm"></span>
                            USA News Flow Editorial Dashboard
                        </h1>
                        <p className="text-xs text-gray-500 font-semibold mt-1">Publish news, assign reporters, manage SEO and track article views.</p>
                        {/* মোট নিউজ ও মোট ভিউজ */}
                        <div className="flex flex-wrap items-center gap-2 mt-3">
                            <span className="text-xs font-bold text-gray-700 bg-gray-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                                <BarChart2 size={13} className="text-[#cc0000]" /> Total Articles: {total}
                            </span>
                            <span className="text-xs font-bold text-gray-700 bg-blue-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                                <Eye size={13} className="text-blue-600" /> Total Views: {totalViews.toLocaleString()}
                            </span>
                        </div>
                    </div>
                    <Link
                        href="/"
                        target="_blank"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-black transition"
                    >
                        View Live Site <ExternalLink size={14} />
                    </Link>
                </div>

                {/* Publish & Edit News Form */}
                <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-200">
                    <div className="flex items-center justify-between mb-6 border-b pb-3">
                        <h2 className="text-lg font-black text-gray-900 uppercase flex items-center gap-2">
                            {editingId ? <Edit size={20} className="text-[#cc0000]" /> : <PlusCircle size={20} className="text-[#cc0000]" />}
                            {editingId ? 'Edit Article' : 'Publish New Article'}
                        </h2>
                        {editingId && (
                            <button
                                onClick={resetForm}
                                className="text-xs font-bold text-gray-500 hover:text-red-600 flex items-center gap-1"
                            >
                                <XCircle size={15} /> Cancel Edit
                            </button>
                        )}
                    </div>

                    {message && (
                        <div className={`p-4 mb-6 rounded-xl flex items-center gap-2 text-sm font-bold ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                            }`}>
                            {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">Article Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => handleTitleChange(e.target.value)}
                                    placeholder="Enter headline..."
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#cc0000] outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">URL Slug (Auto Generated)</label>
                                <input
                                    type="text"
                                    value={slug}
                                    onChange={(e) => setSlug(e.target.value)}
                                    placeholder="auto-generated-slug"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#cc0000] outline-none font-mono text-gray-600"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">Reporter / Author Name</label>
                                <input
                                    type="text"
                                    value={reporterName}
                                    onChange={(e) => setReporterName(e.target.value)}
                                    placeholder="e.g. John Doe, Staff Reporter"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#cc0000] outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">Main Category</label>
                                <select
                                    value={category}
                                    onChange={(e) => {
                                        setCategory(e.target.value);
                                        setSubCategory('');
                                    }}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold bg-white focus:ring-2 focus:ring-[#cc0000] outline-none"
                                >
                                    {CATEGORY_LIST.map((c) => (
                                        <option key={c.name} value={c.name}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">Sub Category</label>
                                <select
                                    value={subCategory}
                                    onChange={(e) => setSubCategory(e.target.value)}
                                    disabled={currentSubs.length === 0}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold bg-white focus:ring-2 focus:ring-[#cc0000] outline-none disabled:bg-gray-100"
                                >
                                    <option value="">None / Main Only</option>
                                    {currentSubs.map((sub) => (
                                        <option key={sub} value={sub}>{sub}</option>
                                    ))}
                                </select>
                            </div>

                            {/* ইমেজ আপলোড ফিল্ড */}
                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">
                                    Upload Featured Image (Direct ImgBB)
                                </label>
                                <div className="flex items-center gap-2">
                                    <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 border border-dashed border-gray-400 rounded-xl cursor-pointer hover:bg-gray-100 transition text-xs font-bold text-gray-700">
                                        {uploadingImage ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin text-[#cc0000]" />
                                                <span>Uploading Image...</span>
                                            </>
                                        ) : (
                                            <>
                                                <UploadCloud size={16} className="text-[#cc0000]" />
                                                <span>Choose Image File</span>
                                            </>
                                        )}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageFileUpload}
                                            disabled={uploadingImage}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">Featured Image URL</label>
                                <input
                                    type="text"
                                    value={featuredImage}
                                    onChange={(e) => setFeaturedImage(e.target.value)}
                                    placeholder="https://i.ibb.co/..."
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#cc0000] outline-none"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">Image Caption / Source (SEO Alt)</label>
                                <input
                                    type="text"
                                    value={imageAlt}
                                    onChange={(e) => setImageAlt(e.target.value)}
                                    placeholder="e.g. Photo: Reuters / John Smith"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#cc0000] outline-none"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">Short Excerpt (SEO Meta Description)</label>
                                <textarea
                                    rows={2}
                                    value={excerpt}
                                    onChange={(e) => setExcerpt(e.target.value)}
                                    placeholder="Brief 1-2 sentence synopsis for SEO..."
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#cc0000] outline-none"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">Article Content (HTML / Text) *</label>
                                <textarea
                                    rows={8}
                                    required
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    placeholder="Write or paste full article body here..."
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#cc0000] outline-none"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold uppercase text-gray-700 mb-1.5">Tags (Comma-separated for SEO)</label>
                                <input
                                    type="text"
                                    value={tags}
                                    onChange={(e) => setTags(e.target.value)}
                                    placeholder="e.g. trump, whitehouse, economy, breaking"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#cc0000] outline-none"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full py-3.5 bg-[#cc0000] text-white font-extrabold uppercase rounded-xl hover:bg-[#b30000] transition shadow-md disabled:bg-gray-400"
                        >
                            {submitting ? 'Processing...' : (editingId ? 'Update Article' : 'Publish News')}
                        </button>
                    </form>
                </div>

                {/* Published Articles List with Live View Counts */}
                <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-200">
                    <div className="flex items-center justify-between mb-6 border-b pb-3">
                        <h2 className="text-lg font-black text-gray-900 uppercase">
                            Published Articles ({total || articles.length})
                        </h2>
                        <button
                            onClick={fetchArticles}
                            className="p-2 text-gray-500 hover:text-gray-900 transition"
                            title="Refresh List"
                        >
                            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                        </button>
                    </div>

                    <form onSubmit={handleSearch} className="flex flex-wrap gap-2 mb-5">
                        <div className="relative flex-1 min-w-[240px]">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search old news by title, slug or article URL..."
                                className="w-full border border-gray-300 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#cc0000]"
                            />
                        </div>
                        <button type="submit" className="bg-[#cc0000] text-white px-5 py-2.5 rounded-xl font-bold text-sm uppercase hover:bg-[#990000] transition">
                            Search
                        </button>
                        {activeSearch && (
                            <button type="button" onClick={clearSearch} className="border border-gray-300 text-gray-700 px-4 py-2.5 rounded-xl font-bold text-sm uppercase hover:bg-gray-50 transition">
                                Clear
                            </button>
                        )}
                    </form>
                    {activeSearch && !loading && (
                        <p className="text-xs text-gray-500 mb-3">Search result for “{activeSearch}”: {total} article{total === 1 ? '' : 's'} found. Edit or delete from the list below.</p>
                    )}

                    {loading ? (
                        <div className="text-center py-10 text-gray-400 font-semibold text-sm">Loading articles...</div>
                    ) : articles.length === 0 ? (
                        <div className="text-center py-10 text-gray-400 font-semibold text-sm">{activeSearch ? 'No article found for this search.' : 'No articles published yet.'}</div>
                    ) : (
                        <>
                            <div className="divide-y divide-gray-100">
                                {articles.map((item) => (
                                    <div key={item.id} className="py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-gray-50 px-3 rounded-xl transition">
                                        <div className="flex-1 min-w-[280px]">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-[10px] font-black text-[#cc0000] uppercase bg-red-50 px-2 py-0.5 rounded">
                                                    {item.category}
                                                </span>
                                                {(item.sub_category || item.subcategory) && (
                                                    <span className="text-[10px] font-black text-gray-600 uppercase bg-gray-100 px-2 py-0.5 rounded">
                                                        {item.sub_category || item.subcategory}
                                                    </span>
                                                )}
                                                {/* লাইভ ভিউ কাউন্ট ব্যাজ */}
                                                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded flex items-center gap-1">
                                                    <BarChart2 size={11} /> {item.views || 0} Views
                                                </span>
                                            </div>
                                            <h3 className="font-bold text-sm sm:text-base text-gray-900 leading-snug">
                                                {item.title}
                                            </h3>
                                            <div className="text-xs text-gray-400 mt-1 flex flex-wrap gap-4">
                                                <span>Author: <strong className="text-gray-700">{item.author_name || item.reporter_name || 'N/A'}</strong></span>
                                                <span>Date: {new Date(item.created_at || Date.now()).toLocaleDateString()}</span>
                                                {item.slug && <span>Slug: <em>{item.slug}</em></span>}
                                                {item.tags && <span>Tags: <em>{item.tags}</em></span>}
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex items-center gap-2">
                                            <Link
                                                href={`/news/article/${item.slug}`}
                                                target="_blank"
                                                className="p-2 text-blue-600 hover:text-blue-800 border border-blue-100 rounded-lg hover:bg-blue-50 transition"
                                                title="View Post"
                                            >
                                                <Eye size={16} />
                                            </Link>

                                            <button
                                                onClick={() => handleEdit(item.id ? item : item)}
                                                className="p-2 text-emerald-600 hover:text-emerald-800 border border-emerald-100 rounded-lg hover:bg-emerald-50 transition"
                                                title="Edit News"
                                            >
                                                <Edit size={16} />
                                            </button>

                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="p-2 text-red-600 hover:text-red-800 border border-red-100 rounded-lg hover:bg-red-50 transition"
                                                title="Delete News"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Load More — পরের ১০টা নিউজ */}
                            {hasMore && (
                                <div className="flex flex-col items-center pt-6 gap-2">
                                    <button
                                        onClick={handleLoadMore}
                                        disabled={loadingMore}
                                        className="bg-[#cc0000] text-white px-8 py-2.5 rounded-lg font-bold text-sm uppercase tracking-wide hover:bg-[#990000] transition shadow-sm disabled:bg-gray-400"
                                    >
                                        {loadingMore ? 'Loading...' : 'Load More'}
                                    </button>
                                    <span className="text-xs text-gray-400 font-medium">
                                        Showing {articles.length} of {total} articles
                                    </span>
                                </div>
                            )}
                        </>
                    )}
                </div>

            </div>
        </div>
    );
}
