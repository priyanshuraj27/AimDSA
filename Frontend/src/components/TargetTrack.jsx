import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import api from '../services/api';
import Loading from './Loading';
import AppHeader from './AppHeader';

const TargetTrack = () => {
    const navigate = useNavigate();
    const { planName } = useParams();
    const { companies: allCompanySlugs, getCompanies, loading: dataLoading } = useData();

    // UI States: 'options', 'create', 'view'
    const [view, setView] = useState('options');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [plans, setPlans] = useState([]);
    const [activePlan, setActivePlan] = useState(null);

    // Form States
    const [selectedCompanies, setSelectedCompanies] = useState([]);
    const [title, setTitle] = useState('');
    const [questionCount, setQuestionCount] = useState(10);
    const [searchTerm, setSearchTerm] = useState('');

    // Question Status State
    const [completedQuestions, setCompletedQuestions] = useState(new Set());
    const [hideSolved, setHideSolved] = useState(false);
    const [hideTags, setHideTags] = useState(false);

    // Premade Sheets
    const [sheets, setSheets] = useState([]);
    const [showAllPopular, setShowAllPopular] = useState(false);

    const POPULAR_COMPANIES = ['google', 'amazon', 'facebook', 'microsoft', 'apple', 'netflix', 'uber', 'airbnb'];

    useEffect(() => {
        getCompanies();
        fetchPlans();
        fetchSheets();
    }, [getCompanies]);

    useEffect(() => {
        if (activePlan && activePlan.companies) {
            fetchQuestionStatuses(activePlan.companies);
        }
    }, [activePlan]);

    useEffect(() => {
        if (planName) {
            if (!activePlan || activePlan.slug !== planName) {
                handleViewPlan(planName);
            }
        } else {
            if (view !== 'create') {
                setView('options');
            }
            setActivePlan(null);
        }
    }, [planName]);

    useEffect(() => {
        setError(null);
    }, [view]);

    const fetchPlans = async () => {
        try {
            const res = await api.getAllPlans();
            setPlans(res.data);
        } catch (err) {
            console.error("Failed to fetch plans:", err);
        }
    };

    const fetchSheets = async () => {
        try {
            const res = await api.getAllSheets();
            setSheets(res.data || []);
        } catch (err) {
            console.error("Failed to fetch sheets:", err);
        }
    };

    const fetchQuestionStatuses = async (companies) => {
        try {
            const promises = companies.map(c => api.getUserQuestionStatuses(c));
            const results = await Promise.all(promises);
            const mergedStatus = new Set();
            results.forEach(res => {
                const statusMap = res.data;
                Object.keys(statusMap).forEach(qId => mergedStatus.add(qId));
            });
            setCompletedQuestions(mergedStatus);
        } catch (err) {
            console.error("Failed to fetch question statuses:", err);
        }
    };

    const toggleQuestionStatus = async (questionId, companies) => {
        try {
            const company = companies[0];
            await api.toggleQuestionStatus(questionId, company);
            setCompletedQuestions(prev => {
                const newSet = new Set(prev);
                if (newSet.has(questionId)) newSet.delete(questionId);
                else newSet.add(questionId);
                return newSet;
            });
        } catch (error) {
            console.error('Error toggling status:', error);
        }
    };

    const handleCreatePlan = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await api.createPlan({ title, companies: selectedCompanies, totalQuestions: questionCount });
            const createdPlan = res.data.plan;
            navigate(`/plan/${createdPlan.slug}`);
            fetchPlans();
        } catch (err) {
            setError(err.message || "Failed to create plan");
            setLoading(false);
        }
    };

    const handleDeletePlan = async () => {
        if (!activePlan || !window.confirm("Are you sure you want to delete this plan? This action cannot be undone.")) return;
        setLoading(true);
        try {
            await api.deletePlan(activePlan._id);
            await fetchPlans();
            navigate('/target-track');
            setLoading(false);
        } catch (err) {
            console.error("Failed to delete plan:", err);
            setError("Failed to delete plan");
            setLoading(false);
        }
    };

    const toggleCompany = (slug) => {
        if (selectedCompanies.includes(slug)) {
            setSelectedCompanies(selectedCompanies.filter(s => s !== slug));
        } else {
            setSelectedCompanies([...selectedCompanies, slug]);
        }
    };

    const handleViewPlan = async (slugOrId) => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.getPlanById(slugOrId);
            setActivePlan(res.data);
            setView('view');
            if (res.data.slug && planName !== res.data.slug) {
                navigate(`/plan/${res.data.slug}`, { replace: true });
            }
        } catch (err) {
            console.error("Failed to load plan:", err);
            setError(err.message || "Failed to load plan details. This plan may be corrupted or deleted.");
            setPlans(prevPlans => prevPlans.filter(p => p.slug !== slugOrId && p._id !== slugOrId));
            setTimeout(() => { navigate('/target-track'); }, 2000);
        } finally {
            setLoading(false);
        }
    };

    const filteredCompanies = allCompanySlugs.filter(slug =>
        slug.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if ((dataLoading && view === 'options') || (loading && !activePlan)) return <Loading fullScreen message="Loading TargetTrack..." />;

    // ─────────────────────────────────────────────────────────────────────────
    // OPTIONS VIEW — standalone layout, pixel-perfect match to the mockup
    // ─────────────────────────────────────────────────────────────────────────
    if (view === 'options') {
        const SHEET_GRADIENTS = [
            'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            'linear-gradient(135deg, #312e81 0%, #1e1b4b 100%)',
            'linear-gradient(135deg, #064e3b 0%, #022c22 100%)',
            'linear-gradient(135deg, #701a75 0%, #4a044e 100%)',
            'linear-gradient(135deg, #7c2d12 0%, #431407 100%)',
            'linear-gradient(135deg, #1e3a5f 0%, #0a192f 100%)',
        ];
        const iconColors = [
            { bg: 'bg-blue-500/10',   text: 'text-blue-400',   icon: 'code' },
            { bg: 'bg-purple-500/10', text: 'text-purple-400', icon: 'dns' },
            { bg: 'bg-teal-500/10',   text: 'text-teal-400',   icon: 'hub' },
            { bg: 'bg-orange-500/10', text: 'text-orange-400', icon: 'bolt' },
            { bg: 'bg-rose-500/10',   text: 'text-rose-400',   icon: 'psychology' },
        ];

        return (
            <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans">
                <AppHeader />

                <div className="flex-1 flex flex-col items-center py-12 px-4 sm:px-8">
                    <div className="w-full max-w-6xl flex flex-col gap-16">

                        {/* Error banner */}
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-4 rounded-xl text-sm font-semibold flex items-center justify-between">
                                <div className="flex items-center">
                                    <span className="material-symbols-outlined mr-3 text-xl">error</span>
                                    {error}
                                </div>
                                <button onClick={() => setError(null)} className="material-symbols-outlined text-red-500 hover:text-white transition-colors">close</button>
                            </div>
                        )}

                        {/* ── SECTION 1: Create Your Plan ── */}
                        <section className="flex flex-col gap-6 w-full">
                            <h2 className="text-2xl font-bold text-white">Create Your Plan</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">

                                {/* Custom Blueprint */}
                                <div
                                    onClick={() => setView('create')}
                                    className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] p-6 flex flex-col justify-between h-[220px] transition-all duration-300 hover:border-[#facc15]/40 glow-hover cursor-pointer"
                                >
                                    <div className="absolute top-0 right-0 w-40 h-40 bg-[#facc15]/5 rounded-full blur-3xl -mr-8 -mt-8 group-hover:bg-[#facc15]/10 transition-colors pointer-events-none" />
                                    <div className="relative z-10">
                                        <div className="w-10 h-10 rounded-lg bg-[#facc15]/20 flex items-center justify-center mb-3 text-[#facc15]">
                                            <span className="material-symbols-outlined text-xl">auto_awesome</span>
                                        </div>
                                        <h3 className="text-lg font-bold text-white mb-1.5">Custom Blueprint</h3>
                                        <p className="text-[#9ca3af] text-sm leading-relaxed">Let AI build a personalized path tailored specifically to your career goals and timeline.</p>
                                    </div>
                                    <div className="relative z-10">
                                        <button className="flex items-center gap-2 text-[#facc15] font-semibold text-sm group-hover:gap-3 transition-all">
                                            Start Generator <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Recommended Tracks */}
                                <div
                                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                    className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] p-6 flex flex-col justify-between h-[220px] transition-all duration-300 hover:border-white/20 cursor-pointer"
                                >
                                    <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/3 rounded-full blur-3xl -ml-8 -mb-8 pointer-events-none" />
                                    <div className="relative z-10">
                                        <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center mb-3 text-white">
                                            <span className="material-symbols-outlined text-xl">map</span>
                                        </div>
                                        <h3 className="text-lg font-bold text-white mb-1.5">Recommended Tracks</h3>
                                        <p className="text-[#9ca3af] text-sm leading-relaxed">Browse standard industry roadmaps proven to help engineers land top-tier roles.</p>
                                    </div>
                                    <div className="relative z-10">
                                        <button className="flex items-center gap-2 text-white font-semibold text-sm group-hover:gap-3 transition-all">
                                            Browse Catalog <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                        </button>
                                    </div>
                                </div>

                            </div>
                        </section>

                        {/* ── SECTION 2: My Plans ── */}
                        <section className="flex flex-col gap-6 w-full">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold text-white">My Plans</h2>
                                <button className="text-sm text-[#6b7280] hover:text-white transition-colors">View All</button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {plans.slice(0, 2).map((p, idx) => {
                                    const color = iconColors[idx % iconColors.length];
                                    const isFirst = idx === 0;
                                    return (
                                        <div
                                            key={p._id}
                                            onClick={() => navigate(`/plan/${p.slug}`)}
                                            className="group rounded-xl border border-white/10 bg-[#111111] hover:border-white/20 transition-all p-5 flex flex-col gap-4 cursor-pointer"
                                        >
                                            <div className="flex justify-between items-start">
                                                <div className={`${color.bg} ${color.text} p-2 rounded-lg`}>
                                                    <span className="material-symbols-outlined text-xl">{color.icon}</span>
                                                </div>
                                                <span className={`px-2 py-1 rounded text-xs font-semibold border ${isFirst ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}>
                                                    {isFirst ? 'Active' : 'Paused'}
                                                </span>
                                            </div>
                                            <div>
                                                <h3 className="text-base font-bold text-white mb-1 group-hover:text-[#facc15] transition-colors">{p.title}</h3>
                                                <p className="text-sm text-[#6b7280]">Last active: recently</p>
                                            </div>
                                            <div>
                                                <div className="flex justify-between text-xs text-[#6b7280] mb-2">
                                                    <span>Progress</span>
                                                    <span className="text-white">{isFirst ? '0%' : '0%'}</span>
                                                </div>
                                                <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden">
                                                    <div className="bg-[#facc15] h-1 rounded-full" style={{ width: '0%' }} />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                                {/* Dashed add card */}
                                <div
                                    onClick={() => setView('create')}
                                    className="group rounded-xl border border-dashed border-white/10 bg-transparent hover:border-white/20 transition-all p-5 flex flex-col items-center justify-center gap-3 cursor-pointer min-h-[160px]"
                                >
                                    <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-[#6b7280] group-hover:text-white group-hover:border-white/40 transition-colors">
                                        <span className="material-symbols-outlined">add</span>
                                    </div>
                                    <span className="text-sm text-[#6b7280] group-hover:text-white transition-colors">Start a new track</span>
                                </div>
                            </div>
                        </section>

                        {/* ── SECTION 3: Popular Plans ── */}
                        <section id="popular-plans-section" className="flex flex-col gap-6 w-full pb-16">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold text-white">Popular Plans</h2>
                                {sheets.length > 4 && (
                                    <button 
                                        onClick={() => setShowAllPopular(!showAllPopular)}
                                        className="text-sm text-[#6b7280] hover:text-white transition-colors"
                                    >
                                        {showAllPopular ? 'Hide' : 'View All'}
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {sheets.length === 0 ? (
                                    [1, 2, 3, 4].map(i => (
                                        <div key={i} className="h-72 bg-white/[0.02] border border-white/5 rounded-xl animate-pulse" />
                                    ))
                                ) : (showAllPopular ? sheets : sheets.slice(0, 4)).map((sheet, idx) => {
                                    const gradient = SHEET_GRADIENTS[idx % SHEET_GRADIENTS.length];
                                    return (
                                        <div
                                            key={sheet.id}
                                            onClick={() => navigate(`/sheets/${sheet.id}`)}
                                            className="group flex flex-col rounded-xl overflow-hidden border border-white/10 bg-[#0d0d0d] hover:border-white/20 transition-all hover:scale-[1.01] cursor-pointer"
                                        >
                                            {/* Gradient banner */}
                                            <div className="h-[120px] relative" style={{ backgroundImage: gradient }}>
                                                {/* Difficulty badge removed */}
                                            </div>

                                            <div className="p-4 flex flex-col gap-1 flex-grow">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="material-symbols-outlined text-base text-[#6b7280]">{sheet.icon || 'checklist'}</span>
                                                    <span className="text-[10px] text-[#6b7280] uppercase tracking-widest font-semibold">{sheet.category || 'Algo'}</span>
                                                </div>
                                                <h3 className="text-base font-bold text-white leading-snug group-hover:text-[#facc15] transition-colors">{sheet.name}</h3>
                                                <p className="text-sm text-[#6b7280] mt-1 line-clamp-2 leading-relaxed">{sheet.description}</p>
                                                <div className="mt-auto pt-4 flex items-center text-xs text-[#6b7280] gap-1">
                                                    <span className="material-symbols-outlined text-sm">checklist</span>
                                                    <span>{(sheet.questionCount || 0).toLocaleString()} questions</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CREATE / VIEW — existing scaffold layout
    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-[#080808] text-white flex flex-col font-sans">
            <AppHeader />
            <div className="flex-1 flex flex-col items-center p-6 lg:p-12 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(20,20,20,0.8)_0%,transparent_100%)] pointer-events-none" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

                <main className="w-full max-w-[1400px] flex flex-col gap-8 z-10">
                    {/* Back + Header */}
                    {view !== 'create' && (
                        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
                            <div className="space-y-2">
                                <button
                                    onClick={() => view === 'view' ? navigate('/target-track') : setView('options')}
                                    className="inline-flex items-center text-sm font-medium text-[#737373] hover:text-white transition-colors mb-2 group"
                                >
                                    <span className="material-symbols-outlined text-base mr-1 group-hover:-translate-x-1 transition-transform">arrow_back</span>
                                    Back to Plans
                                </button>
                                <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">
                                    {view === 'view' ? (
                                        <span className="flex items-center gap-3">
                                            {activePlan?.title}
                                            <span className="text-sm font-normal text-[#737373] tracking-normal">Plan</span>
                                        </span>
                                    ) : 'TargetTrack'}
                                </h1>
                                <p className="text-[#737373] text-lg">
                                    {view === 'view' ? 'Your active adaptive practice strategy' : 'Goal-driven interview preparation with weighted algorithms'}
                                </p>
                            </div>

                            {view === 'view' && activePlan && (
                                <div className="flex flex-wrap gap-2 mb-1">
                                    {activePlan.companies?.map(c => (
                                        <span key={c} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest text-[#facc15]">
                                            {c}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </header>
                    )}

                    <div className="space-y-8 px-4">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-4 rounded-2xl text-sm font-semibold flex items-center justify-between">
                                <div className="flex items-center">
                                    <span className="material-symbols-outlined mr-3 text-xl">error</span>
                                    {error}
                                </div>
                                <button onClick={() => setError(null)} className="material-symbols-outlined text-red-500 hover:text-white transition-colors">close</button>
                            </div>
                        )}

                        {/* ── CREATE VIEW (Configure Strategy) ── */}
                        {view === 'create' && (
                            <div className="max-w-4xl mx-auto animate-slide-up w-full px-4 sm:px-8">
                                <div className="monochrome-panel rounded-2xl p-8 md:p-12 relative overflow-hidden">
                                    <div className="flex justify-between items-center mb-12">
                                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">Configure Strategy</h1>
                                        <button 
                                            onClick={() => { setView('options'); setError(null); }}
                                            className="text-slate-500 hover:text-white transition-colors"
                                        >
                                            <span className="material-symbols-outlined text-3xl">close</span>
                                        </button>
                                    </div>

                                    <form onSubmit={handleCreatePlan} className="flex flex-col gap-10">
                                        {/* Plan Identification */}
                                        <div className="flex flex-col gap-3">
                                            <label className="text-xs font-bold tracking-[0.15em] text-slate-400 uppercase">Name your plan</label>
                                            <div className="group relative w-full glow-focus rounded-xl transition-all duration-300">
                                                <input 
                                                    required
                                                    type="text"
                                                    value={title}
                                                    onChange={(e) => setTitle(e.target.value)}
                                                    className="w-full bg-[#0a0a0a] border border-white/10 text-white text-base p-4 rounded-xl placeholder:text-slate-600 focus:ring-0 focus:border-white/40 transition-colors outline-none" 
                                                    placeholder="e.g. Google & Meta Summer Prep" 
                                                />
                                            </div>
                                        </div>

                                        {/* Target Companies */}
                                        <div className="flex flex-col gap-5">
                                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                                                <div>
                                                    <label className="text-xs font-bold tracking-[0.15em] text-slate-400 uppercase block mb-1">Target Companies</label>
                                                    <span className="text-xs text-slate-500">{selectedCompanies.length} Selected</span>
                                                </div>
                                                <div className="relative w-full md:w-80 glow-focus rounded-full transition-all duration-300">
                                                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">search</span>
                                                    <input 
                                                        type="text"
                                                        value={searchTerm}
                                                        onChange={(e) => setSearchTerm(e.target.value)}
                                                        className="w-full bg-[#0a0a0a] border border-white/10 text-white pl-12 pr-4 py-3 rounded-full placeholder:text-slate-600 focus:ring-0 focus:border-white/40 transition-colors outline-none text-sm" 
                                                        placeholder="Search..." 
                                                    />
                                                </div>
                                            </div>

                                            {/* Popular Companies */}
                                            <div className="flex flex-wrap gap-2 items-center">
                                                <span className="text-xs text-slate-500 font-medium mr-2">POPULAR:</span>
                                                {POPULAR_COMPANIES.map(company => (
                                                    <button 
                                                        key={company}
                                                        type="button"
                                                        onClick={() => toggleCompany(company)}
                                                        className={`px-4 py-1.5 rounded-full border transition-all text-sm ${selectedCompanies.includes(company)
                                                            ? 'bg-white text-black border-white'
                                                            : 'bg-transparent border-white/10 text-slate-300 hover:border-white hover:text-white'}`}
                                                    >
                                                        {company.charAt(0).toUpperCase() + company.slice(1)}
                                                    </button>
                                                ))}
                                            </div>

                                            {/* All Filtered Companies */}
                                            <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-2 max-h-60 overflow-y-auto tags-container pr-2">
                                                {filteredCompanies.map(slug => (
                                                    <button 
                                                        key={slug}
                                                        type="button"
                                                        onClick={() => toggleCompany(slug)}
                                                        className={`px-2 py-2.5 rounded-lg border transition-all text-xs font-medium text-center ${selectedCompanies.includes(slug)
                                                            ? 'bg-white text-black border-white'
                                                            : 'bg-[#0a0a0a] border-white/10 text-slate-400 hover:border-white hover:text-white'}`}
                                                    >
                                                        {slug.charAt(0).toUpperCase() + slug.slice(1)}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Question Density */}
                                        <div className="flex flex-col gap-6 pt-6 border-t border-white/10">
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <label className="text-xs font-bold tracking-[0.15em] text-slate-400 uppercase block mb-1">Question Density</label>
                                                    <span className="text-xs text-slate-500">Sets of {questionCount} questions</span>
                                                </div>
                                                <span className="text-4xl font-extrabold text-white tracking-tighter">{questionCount}</span>
                                            </div>
                                            <div className="relative w-full py-4">
                                                <input 
                                                    type="range" 
                                                    min="1" 
                                                    max="20" 
                                                    step="1" 
                                                    value={questionCount}
                                                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                                                    className="w-full monochrome-range" 
                                                />
                                            </div>
                                        </div>

                                        {/* Submit Button */}
                                        <div className="pt-8">
                                            <button 
                                                type="submit"
                                                disabled={loading || selectedCompanies.length === 0}
                                                className="w-full bg-white text-black text-lg font-bold py-4 rounded-xl hover:bg-slate-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.15)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                                            >
                                                {loading ? (
                                                    <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                                                ) : (
                                                    <>
                                                        Generate Strategy
                                                        <span className="material-symbols-outlined font-bold">arrow_forward</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* ── VIEW PLAN ── */}
                        {view === 'view' && activePlan && (
                            <div className="animate-fade-in bg-[#141414]/40 backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-8 lg:p-10">
                                {/* Controls */}
                                <div className="flex flex-col xl:flex-row xl:items-center gap-4 mb-8">
                                    <div className="relative flex-grow max-w-md">
                                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">search</span>
                                        <input
                                            className="w-full pl-12 pr-4 py-3 bg-black/40 border border-[#1f1f1f] focus:border-[#facc15] rounded-2xl text-white placeholder:text-neutral-600 outline-none transition-all"
                                            placeholder="Search in plan..."
                                            type="text"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-medium text-[#737373]">Hide Solved</span>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" className="sr-only peer" checked={hideSolved} onChange={() => setHideSolved(!hideSolved)} />
                                                <div className="relative w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#facc15] border border-white/10" />
                                            </label>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-medium text-[#737373]">Hide Tags</span>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" className="sr-only peer" checked={hideTags} onChange={() => setHideTags(!hideTags)} />
                                                <div className="relative w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#facc15] border border-white/10" />
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Questions List */}
                                <div className="space-y-1">
                                    <div className="hidden md:grid grid-cols-12 px-4 py-3 text-[10px] font-black uppercase tracking-wider text-[#737373] border-b border-white/10">
                                        <div className="col-span-1">Status</div>
                                        <div className="col-span-7">Question</div>
                                        <div className="col-span-2 text-center">Difficulty</div>
                                        <div className="col-span-2 text-right">Acceptance</div>
                                    </div>

                                    <div className="space-y-1">
                                        {activePlan.targets
                                            ?.filter(t => t.title?.toLowerCase().includes(searchTerm.toLowerCase()))
                                            .filter(t => !hideSolved || (t.question?.questionId && !completedQuestions.has(t.question.questionId)))
                                            .map((target, idx) => {
                                                const diff = target.question?.difficulty || 'Medium';
                                                const qId = target.question?.questionId;
                                                const isCompleted = qId ? completedQuestions.has(qId) : false;

                                                let acceptanceRate = 'N/A';
                                                if (target.question?.companies) {
                                                    const matchedCompany = target.question.companies.find(c => activePlan.companies.includes(c.name));
                                                    acceptanceRate = matchedCompany
                                                        ? matchedCompany.acceptanceRate
                                                        : (target.question.companies[0]?.acceptanceRate || 'N/A');
                                                }

                                                const diffStyles = {
                                                    Easy:   { cls: 'text-teal-400 border-teal-500/20',   bg: 'bg-teal-500/10',   cbg: 'bg-teal-500/10',   cico: 'text-teal-500' },
                                                    Medium: { cls: 'text-yellow-500 border-yellow-500/20', bg: 'bg-yellow-500/10', cbg: 'bg-yellow-500/10', cico: 'text-yellow-500' },
                                                    Hard:   { cls: 'text-rose-400 border-rose-500/20',   bg: 'bg-rose-500/10',   cbg: 'bg-rose-500/10',   cico: 'text-rose-500' },
                                                };
                                                const s = diffStyles[diff] || diffStyles.Medium;

                                                return (
                                                    <div
                                                        key={target._id}
                                                        className="grid grid-cols-1 md:grid-cols-12 items-center px-4 py-4 rounded-2xl hover:bg-white/5 transition-colors group cursor-pointer border border-transparent hover:border-white/5"
                                                        onClick={() => target.question?.url && window.open(target.question.url, '_blank')}
                                                    >
                                                        <div className="hidden md:flex col-span-1 items-center">
                                                            <div
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    if (qId) toggleQuestionStatus(qId, activePlan.companies);
                                                                }}
                                                                className={`w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-all ${isCompleted ? s.cbg : 'border-2 border-white/20 group-hover:border-white/40'}`}
                                                            >
                                                                {isCompleted && <span className={`material-symbols-outlined text-sm font-bold ${s.cico}`}>check</span>}
                                                            </div>
                                                        </div>

                                                        <div className="col-span-7 flex flex-col gap-2 overflow-hidden">
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-sm font-medium text-[#737373]">#{qId || String(idx + 1).padStart(2, '0')}</span>
                                                                <h3 className={`text-base font-semibold transition-colors leading-snug ${isCompleted ? 'text-[#737373] line-through' : 'text-white group-hover:text-[#facc15]'}`}>
                                                                    {target.title}
                                                                </h3>
                                                            </div>
                                                            {!hideTags && (
                                                                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                                                                    {target.question?.topic?.slice(0, 3).map(tag => (
                                                                        <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-[#737373] whitespace-nowrap uppercase tracking-tighter">
                                                                            {tag}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="col-span-2 flex justify-center mt-3 md:mt-0">
                                                            <span className={`px-3 py-1 text-[11px] font-black uppercase rounded border ${s.bg} ${s.cls}`}>{diff}</span>
                                                        </div>

                                                        <div className="col-span-2 text-right mt-3 md:mt-0">
                                                            <div className="text-[10px] uppercase text-[#737373] font-bold mb-0.5 md:hidden">Acceptance</div>
                                                            <span className="text-sm font-semibold text-[#737373]">{acceptanceRate}</span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                    </div>
                                </div>

                                {/* Delete Action */}
                                <div className="pt-12 border-t border-white/10 flex justify-center mt-8">
                                    <button
                                        onClick={handleDeletePlan}
                                        className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-[0.2em] text-[#737373] hover:text-rose-500 transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-sm">delete</span>
                                        <span>Delete Plan</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default TargetTrack;
