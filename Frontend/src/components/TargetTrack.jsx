import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import api from '../services/api';
import Loading from './Loading';
import AppHeader from './AppHeader';
import QuestionList from './QuestionList';

const TargetTrack = () => {
    const navigate = useNavigate();
    const { planName } = useParams();
    const { companies: allCompanySlugs, getCompanies, loading: dataLoading } = useData();

    // UI States: 'options', 'create', 'view', 'recommended'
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

    const RECOMMENDED_PLANS = [
        { title: 'Google Interview Prep', company: 'google', companyLabel: 'Google', questionCount: 25 },
        { title: 'Amazon Interview Prep', company: 'amazon', companyLabel: 'Amazon', questionCount: 25 },
        { title: 'Microsoft Interview Prep', company: 'microsoft', companyLabel: 'Microsoft', questionCount: 25 },
        { title: 'Apple Interview Prep', company: 'apple', companyLabel: 'Apple', questionCount: 25 },
        { title: 'Meta Interview Prep', company: 'facebook', companyLabel: 'Meta', questionCount: 25 },
    ];

    const [addingPlanCompany, setAddingPlanCompany] = useState(null);

    const addRecommendedPlan = async (plan) => {
        setAddingPlanCompany(plan.company);
        setError(null);
        try {
            const res = await api.createPlan({
                title: plan.title,
                companies: [plan.company],
                totalQuestions: plan.questionCount,
            });
            const created = res.data?.plan;
            if (created?.slug) {
                await fetchPlans();
                navigate(`/plan/${created.slug}`);
            }
        } catch (err) {
            setError(err.message || 'Failed to add plan');
        } finally {
            setAddingPlanCompany(null);
        }
    };

    useEffect(() => {
        getCompanies();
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
            if (view !== 'create' && view !== 'recommended') {
                setView('options');
            }
            setActivePlan(null);
            fetchPlans(); // Refresh plan list and progress when returning to target-track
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
            const res = await api.getUserSheetsProgress();
            setSheets(res.data || []);
        } catch (err) {
            console.error("Failed to fetch sheets:", err);
            try {
                const fallback = await api.getAllSheets();
                setSheets((fallback.data || []).map(s => ({ ...s, progress: 0, completedQuestions: 0, totalQuestions: s.questionCount || 0 })));
            } catch (e) {
                setSheets([]);
            }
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

    // Plan view: render exactly like QuestionList page (same layout, no changes)
    if (view === 'view' && activePlan) {
        const targets = activePlan.targets || [];
        const planQuestions = targets.map((t) => {
            const q = t.question;
            let acceptanceRate = 'N/A';
            if (q?.companies?.length) {
                const matched = activePlan.companies?.length
                    ? q.companies.find((c) => activePlan.companies.includes(c.name))
                    : q.companies[0];
                acceptanceRate = matched?.acceptanceRate ?? 'N/A';
            }
            return {
                questionId: q?.questionId || q?._id?.toString(),
                title: t.title || q?.title || 'Unknown',
                difficulty: q?.difficulty || 'Medium',
                url: q?.url || '#',
                topic: Array.isArray(q?.topic) ? q.topic : [],
                acceptanceRate
            };
        });
        return (
            <QuestionList
                planTitle={activePlan.title}
                planQuestions={planQuestions}
                backHref="/target-track"
                backLabel="Back to Plans"
                planCompletedQuestions={completedQuestions}
                onPlanToggleStatus={(questionId) => toggleQuestionStatus(questionId, activePlan.companies)}
            />
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // RECOMMENDED PLANS VIEW — separate page; clicking a plan adds it to My Plans
    // ─────────────────────────────────────────────────────────────────────────
    if (view === 'recommended') {
        const recIconColors = [
            { bg: 'bg-blue-500/10', text: 'text-blue-400' },
            { bg: 'bg-orange-500/10', text: 'text-orange-400' },
            { bg: 'bg-teal-500/10', text: 'text-teal-400' },
            { bg: 'bg-slate-500/10', text: 'text-slate-400' },
            { bg: 'bg-indigo-500/10', text: 'text-indigo-400' },
        ];
        return (
            <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans">
                <AppHeader />
                <div className="flex-1 flex flex-col items-center py-12 px-4 sm:px-8">
                    <div className="w-full max-w-6xl flex flex-col gap-8">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-4 rounded-xl text-sm font-semibold flex items-center justify-between">
                                <div className="flex items-center"><span className="material-symbols-outlined mr-3 text-xl">error</span>{error}</div>
                                <button onClick={() => setError(null)} className="material-symbols-outlined text-red-500 hover:text-white">close</button>
                            </div>
                        )}
                        <button
                            onClick={() => setView('options')}
                            className="inline-flex items-center text-sm font-medium text-[#737373] hover:text-white transition-colors mb-2 group"
                        >
                            <span className="material-symbols-outlined text-base mr-1 group-hover:-translate-x-1 transition-transform">arrow_back</span>
                            Back to Plans
                        </button>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">Recommended Plans</h1>
                        <p className="text-[#737373] text-lg">Add a company interview prep plan to your list. One click adds it to My Plans.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                            {RECOMMENDED_PLANS.map((plan, idx) => {
                                const color = recIconColors[idx % recIconColors.length];
                                const isAdding = addingPlanCompany === plan.company;
                                return (
                                    <div
                                        key={plan.company}
                                        onClick={() => !isAdding && addRecommendedPlan(plan)}
                                        className="group rounded-xl border border-white/10 bg-[#111111] hover:border-[#facc15]/40 transition-all p-5 flex flex-col gap-3 cursor-pointer"
                                    >
                                        <div className={`${color.bg} ${color.text} w-10 h-10 rounded-lg flex items-center justify-center`}>
                                            <span className="material-symbols-outlined text-xl">business_center</span>
                                        </div>
                                        <h3 className="text-base font-bold text-white group-hover:text-[#facc15] transition-colors">{plan.companyLabel} Interview Prep</h3>
                                        <p className="text-sm text-[#6b7280]">{plan.questionCount} questions</p>
                                        <div className="flex items-center gap-2 text-[#facc15] text-xs font-semibold mt-auto pt-2">
                                            {isAdding ? (
                                                <>
                                                    <div className="w-3.5 h-3.5 border-2 border-[#facc15]/30 border-t-[#facc15] rounded-full animate-spin" />
                                                    <span>Adding...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>Add to My Plans</span>
                                                    <span className="material-symbols-outlined text-sm group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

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

                                {/* Recommended Tracks — go to recommended plans page */}
                                <div
                                    onClick={() => setView('recommended')}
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
                                    const total = p.totalTargets || 0;
                                    const completed = p.completedTargets || 0;
                                    const progressPct = total > 0 ? Math.round((completed / total) * 100) : 0;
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
                                            </div>
                                            <div>
                                                <h3 className="text-base font-bold text-white mb-1 group-hover:text-[#facc15] transition-colors">{p.title}</h3>
                                                <p className="text-sm text-[#6b7280]">Last active: recently</p>
                                            </div>
                                            <div>
                                                <div className="flex justify-between text-xs text-[#6b7280] mb-2">
                                                    <span>Progress</span>
                                                    <span className="text-white">{progressPct}%</span>
                                                </div>
                                                <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden">
                                                    <div className="bg-[#facc15] h-1 rounded-full transition-all duration-300" style={{ width: `${progressPct}%` }} />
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
                                                <div className="mt-auto pt-4 space-y-2">
                                                    <div className="flex justify-between text-xs text-[#6b7280]">
                                                        <span className="flex items-center gap-1">
                                                            <span className="material-symbols-outlined text-sm">checklist</span>
                                                            <span>{(sheet.questionCount || sheet.totalQuestions || 0).toLocaleString()} questions</span>
                                                        </span>
                                                        <span className="text-white font-semibold">{sheet.progress ?? 0}%</span>
                                                    </div>
                                                    <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden">
                                                        <div className="bg-[#facc15] h-1 rounded-full transition-all duration-300" style={{ width: `${sheet.progress ?? 0}%` }} />
                                                    </div>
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

                    </div>
                </main>
            </div>
        </div>
    );
};

export default TargetTrack;
