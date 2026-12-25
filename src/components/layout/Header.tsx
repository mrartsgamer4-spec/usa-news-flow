'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Wrench, Calculator, Home, FileText, Image as ImageIcon, QrCode, DollarSign, Percent, Landmark, Menu, X, Search } from 'lucide-react';

const NAVIGATION_CONFIG = [
    { label: "Home", href: "/", isHome: true },
    { label: "Politics", href: "/news/category/politics", sub: [
        { label: "Congress", href: "/news/category/politics?sub=congress" },
        { label: "Elections", href: "/news/category/politics?sub=elections" },
        { label: "Policy & Law", href: "/news/category/politics?sub=policy-law" } ] },
    { label: "U.S. News", href: "/news/category/us-news", sub: [
        { label: "Donald Trump", href: "/news/category/us-news?sub=donald-trump" },
        { label: "White House News", href: "/news/category/us-news?sub=white-house-news" },
        { label: "Breaking News", href: "/news/category/us-news?sub=breaking-news" } ] },
    { label: "World", href: "/news/category/world", sub: [
        { label: "Global Affairs", href: "/news/category/world?sub=global-affairs" },
        { label: "Europe", href: "/news/category/world?sub=europe" },
        { label: "Asia-Pacific", href: "/news/category/world?sub=asia-pacific" },
        { label: "Middle East", href: "/news/category/world?sub=middle-east" } ] },
    { label: "Business", href: "/news/category/business", sub: [
        { label: "Economy", href: "/news/category/business?sub=economy" },
        { label: "Markets", href: "/news/category/business?sub=markets" },
        { label: "Finance", href: "/news/category/business?sub=finance" },
        { label: "Real Estate", href: "/news/category/business?sub=real-estate" } ] },
    { label: "Tech", href: "/news/category/tech", sub: [
        { label: "AI News", href: "/news/category/tech?sub=ai-news" },
        { label: "Latest AI News", href: "/news/category/tech?sub=latest-ai-news" },
        { label: "AI Technology", href: "/news/category/tech?sub=ai-technology" } ] },
    { label: "Health", href: "/news/category/health", sub: [
        { label: "Medicine", href: "/news/category/health?sub=medicine" },
        { label: "Wellness", href: "/news/category/health?sub=wellness" },
        { label: "Research", href: "/news/category/health?sub=research" } ] },
    { label: "Sports", href: "/news/category/sports", sub: [
        { label: "NFL & Football", href: "/news/category/sports?sub=nfl-football" },
        { label: "NBA & Basketball", href: "/news/category/sports?sub=nba-basketball" },
        { label: "Cricket", href: "/news/category/sports?sub=cricket" } ] },
    { label: "Entertainment", href: "/news/category/entertainment" },
    { label: "Opinion", href: "/news/category/opinion" },
    { label: "Jobs", href: "/jobs" },
];

const TOOLS_ITEMS = [
    { label: "Image to PDF", href: "/tools/image-to-pdf", icon: ImageIcon },
    { label: "PDF to Image", href: "/tools/pdf-to-image", icon: FileText },
    { label: "QR Code Generator", href: "/tools/qr-code", icon: QrCode },
    { label: "Word to PDF", href: "/tools/word-to-pdf", icon: FileText },
];

const CALCULATOR_ITEMS = [
    { label: "Salary Calculator", href: "/calculators/salary", icon: DollarSign },
    { label: "Tax Calculator", href: "/calculators/tax", icon: Landmark },
    { label: "Mortgage Calculator", href: "/calculators/mortgage", icon: Home },
    { label: "Percentage Calculator", href: "/calculators/percentage", icon: Percent },
];

export default function Header() {
    const pathname = usePathname();
    const [nyDate, setNyDate] = useState('');
    const [nyTime, setNyTime] = useState('');
    const [temp, setTemp] = useState<string>('');
    const [mobileOpen, setMobileOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);

    useEffect(() => {
        const updateNyClock = () => {
            const now = new Date();
            setNyDate(now.toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }));
            setNyTime(now.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', hour12: true, timeZoneName: 'short' }));
        };
        updateNyClock();
        const clockTimer = setInterval(updateNyClock, 30000);
        fetch('https://api.open-meteo.com/v1/forecast?latitude=40.7128&longitude=-74.0060&current=temperature_2m,weather_code&temperature_unit=celsius&timezone=America%2FNew_York')
            .then(r => r.json())
            .then(d => {
                const c = d?.current;
                if (!c) return;
                const code = c.weather_code;
                const icon = code === 0 ? '☀️' : code <= 2 ? '🌤️' : code === 3 ? '☁️' : code >= 71 && code <= 77 ? '❄️' : code >= 51 ? '🌧️' : '☁️';
                setTemp(`${icon} ${Math.round(c.temperature_2m)}°C`);
            })
            .catch(() => {});
        return () => clearInterval(clockTimer);
    }, []);

    return (
        <header className="w-full bg-white sticky top-0 z-50 shadow-sm">
            {/* BBC-style top bar: logo left, date + New York weather right */}
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
                <button onClick={() => setMobileOpen(!mobileOpen)} className="xl:hidden p-1.5 text-gray-800 hover:text-[#cc0000]" aria-label="Toggle Menu">
                    {mobileOpen ? <X size={26} /> : <Menu size={26} />}
                </button>
                <Link href="/" prefetch={false} className="flex flex-col items-center lg:items-start">
                    <div className="flex items-center text-2xl sm:text-4xl font-black tracking-tight italic">
                        <span className="bg-[#cc0000] text-white px-2 py-0.5 rounded mr-1.5 uppercase text-lg sm:text-3xl">USA</span>
                        <span className="text-[#cc0000] uppercase">NEWS</span>
                        <span className="text-gray-900 uppercase font-light ml-1.5">FLOW</span>
                    </div>
                    <span className="hidden sm:block text-xs sm:text-sm text-gray-500 font-semibold tracking-wide mt-0.5">Your Daily Flow of U.S. News &amp; Insights</span>
                </Link>
                <div className="hidden md:flex items-center gap-4 text-sm text-gray-600">
                    <span className="font-semibold">{nyDate}{nyTime ? ` · ${nyTime}` : ''}</span>
                    <span className="w-px h-5 bg-gray-300" />
                    <span className="font-semibold">New York {temp}</span>
                    <Search size={20} className="text-gray-700" />
                </div>
                <button className="xl:hidden p-1.5 text-gray-700 hover:text-[#cc0000]" aria-label="Search"><Search size={22} /></button>
            </div>

            {/* Mobile date + weather line */}
            <div className="md:hidden border-t border-gray-100 py-1.5 px-4 text-center text-[11px] font-semibold text-gray-600">
                {nyDate}{nyTime ? ` · ${nyTime}` : ''} · New York {temp}
            </div>

            {/* Red navigation bar */}
            <nav className="hidden xl:block bg-[#cc0000] text-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
                    <div className="flex items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {NAVIGATION_CONFIG.map((item) => {
                            const isActive = item.isHome ? pathname === '/' : pathname.startsWith(item.href);
                            return (
                                <div key={item.label} className="relative group shrink-0">
                                    <Link href={item.href} prefetch={false} className={`px-2.5 py-3 text-[13px] font-extrabold uppercase tracking-wide flex items-center gap-1.5 whitespace-nowrap transition ${isActive ? 'bg-[#990000] text-white' : 'text-white hover:bg-[#b30000]'}`}>
                                        {item.isHome && <Home size={15} />}{item.label}
                                        {item.sub && <ChevronDown size={13} className="group-hover:rotate-180 transition-transform" />}
                                    </Link>
                                    {item.sub && (
                                        <div className="absolute top-full left-0 hidden group-hover:block bg-white text-gray-900 shadow-2xl border-t-2 border-[#990000] py-2 min-w-[210px] z-50">
                                            {item.sub.map((subItem) => (
                                                <Link key={subItem.label} href={subItem.href} prefetch={false} className="block px-4 py-2.5 text-xs font-bold text-gray-800 hover:bg-red-50 hover:text-[#cc0000] border-b border-gray-50 last:border-0">{subItem.label}</Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <div className="flex items-center space-x-1.5 py-2 pl-3 border-l border-red-400 shrink-0">
                        <div className="relative group">
                            <button className="px-3 py-1.5 bg-white text-gray-900 rounded font-bold text-xs uppercase flex items-center gap-1.5 hover:bg-gray-100 shadow-sm"><Wrench size={13} className="text-[#cc0000]" /> Tools <ChevronDown size={12} /></button>
                            <div className="absolute top-full right-0 hidden group-hover:block bg-white text-gray-800 shadow-2xl border border-gray-200 rounded-b-lg w-52 z-50 py-1">
                                {TOOLS_ITEMS.map((tool) => (
                                    <Link key={tool.label} href={tool.href} prefetch={false} className="flex items-center gap-2 px-4 py-2 hover:bg-red-50 hover:text-[#cc0000] text-xs font-semibold"><tool.icon size={14} />{tool.label}</Link>
                                ))}
                            </div>
                        </div>
                        <div className="relative group">
                            <button className="px-3 py-1.5 bg-[#990000] text-white rounded font-bold text-xs uppercase flex items-center gap-1.5 hover:bg-[#800000] shadow-sm"><Calculator size={13} /> Calculators <ChevronDown size={12} /></button>
                            <div className="absolute top-full right-0 hidden group-hover:block bg-white text-gray-800 shadow-2xl border border-gray-200 rounded-b-lg w-52 z-50 py-1">
                                {CALCULATOR_ITEMS.map((calc) => (
                                    <Link key={calc.label} href={calc.href} prefetch={false} className="flex items-center gap-2 px-4 py-2 hover:bg-red-50 hover:text-[#cc0000] text-xs font-semibold"><calc.icon size={14} />{calc.label}</Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className="xl:hidden bg-[#b30000] px-4 py-3 space-y-1 max-h-[80vh] overflow-y-auto shadow-2xl">
                    {NAVIGATION_CONFIG.map((item) => (
                        <div key={item.label}>
                            <div className="flex items-center justify-between border-b border-red-700 py-2">
                                <Link href={item.href} prefetch={false} onClick={() => setMobileOpen(false)} className="text-sm font-extrabold uppercase text-white tracking-wide">{item.label}</Link>
                                {item.sub && <button onClick={() => setOpenDropdown(openDropdown === item.label ? null : item.label)} className="p-1 text-white"><ChevronDown size={16} /></button>}
                            </div>
                            {item.sub && openDropdown === item.label && (
                                <div className="bg-[#990000] rounded my-1 py-1 pl-4">
                                    {item.sub.map((subItem) => (
                                        <Link key={subItem.label} href={subItem.href} prefetch={false} onClick={() => setMobileOpen(false)} className="block py-1.5 text-xs text-white hover:underline">&bull; {subItem.label}</Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                    <div className="flex gap-2 pt-3 pb-1">
                        <Link href="/tools" prefetch={false} onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 bg-white text-gray-900 rounded font-bold text-xs uppercase">Tools</Link>
                        <Link href="/calculators" prefetch={false} onClick={() => setMobileOpen(false)} className="flex-1 text-center px-3 py-2 bg-[#990000] text-white rounded font-bold text-xs uppercase">Calculators</Link>
                    </div>
                </div>
            )}
        </header>
    );
}
