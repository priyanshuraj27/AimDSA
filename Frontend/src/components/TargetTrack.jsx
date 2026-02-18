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
    const [view, setView] = useState('options'); // Initialization handled by useEffect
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

    // Popular companies for quick selection
    const POPULAR_COMPANIES = ['google', 'amazon', 'facebook', 'microsoft', 'apple', 'netflix', 'uber', 'airbnb'];

    useEffect(() => {
        getCompanies();
        fetchPlans();
    }, [getCompanies]);

    // Fetch statuses when activePlan changes
    useEffect(() => {
        if (activePlan && activePlan.companies) {
            fetchQuestionStatuses(activePlan.companies);
        }
    }, [activePlan]);

    useEffect(() => {
        if (planName) {
            // Only fetch if we don't already have this plan loaded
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

    // Clear error when view changes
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

    const fetchQuestionStatuses = async (companies) => {
        try {
            const promises = companies.map(c => api.getUserQuestionStatuses(c));
            const results = await Promise.all(promises);
            // Merge all statuses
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
            // We need a company context. Since a plan can have multiple, 
            // and the question might belong to one, we try to guess or use the first one.
            // Ideally target.question.company should be used if available.
            // For now, using the first company in the plan list as context if specific not found.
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
            const res = await api.createPlan({
                title,
                companies: selectedCompanies,
                totalQuestions: questionCount
            });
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
            // If we are navigating via ID (from old links), redirect to slug
            if (res.data.slug && planName !== res.data.slug) {
                navigate(`/plan/${res.data.slug}`, { replace: true });
            }
        } catch (err) {
            console.error("Failed to load plan:", err);
            setError(err.message || "Failed to load plan details. This plan may be corrupted or deleted.");

            // Remove the failed plan from the local list to prevent it from showing again
            setPlans(prevPlans => prevPlans.filter(p => p.slug !== slugOrId && p._id !== slugOrId));

            // Navigate back to target track after a short delay
            setTimeout(() => {
                navigate('/target-track');
            }, 2000);
        } finally {
            setLoading(false);
        }
    };

    const filteredCompanies = allCompanySlugs.filter(slug =>
        slug.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if ((dataLoading && view === 'options') || (loading && !activePlan)) return <Loading fullScreen message="Loading TargetTrack..." />;

    return (
        <div className="min-h-screen bg-[#080808] text-white flex flex-col font-sans">
            <AppHeader />
            <div className="flex-1 flex flex-col items-center p-6 lg:p-12 relative overflow-hidden">
            {/* Background (match StartInterview) */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(20,20,20,0.8)_0%,transparent_100%)] pointer-events-none"></div>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

            <main className="w-full max-w-[1400px] flex flex-col gap-8 z-10">
                {/* Back + Header */}
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
                    <div className="space-y-2">
                        {view === 'view' ? (
                            <button
                                onClick={() => navigate('/target-track')}
                                className="inline-flex items-center text-sm font-medium text-[#737373] hover:text-white transition-colors mb-2 group"
                            >
                                <span className="material-symbols-outlined text-base mr-1 group-hover:-translate-x-1 transition-transform">arrow_back</span>
                                Back to Plans
                            </button>
                        ) : (
                            <button
                                onClick={() => navigate('/')}
                                className="inline-flex items-center text-sm font-medium text-[#737373] hover:text-white transition-colors mb-2 group"
                            >
                                <span className="material-symbols-outlined text-base mr-1 group-hover:-translate-x-1 transition-transform">arrow_back</span>
                                Back to Companies
                            </button>
                        )}
                        <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">
                            {view === 'view' ? (
                                <span className="flex items-center gap-3">
                                    {activePlan?.title}
                                    <span className="text-sm font-normal text-[#737373] tracking-normal">Plan</span>
                                </span>
                            ) : (
                                'TargetTrack'
                            )}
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

                {/* Main Content Area */}
                <div className="space-y-8 px-4">
                    {/* Error Display - Only in options view */}
                    {error && view === 'options' && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-4 rounded-2xl text-sm font-semibold flex items-center justify-between animate-fade-in">
                            <div className="flex items-center">
                                <span className="material-symbols-outlined mr-3 text-xl">error</span>
                                {error}
                            </div>
                            <button
                                onClick={() => setError(null)}
                                className="material-symbols-outlined text-red-500 hover:text-white transition-colors">
                                close
                            </button>
                        </div>
                    )}
                    {view === 'options' && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
                            {/* Create New Plan Card - same style as StartInterview left panel */}
                            <div
                                onClick={() => setView('create')}
                                className="lg:col-span-7 group relative overflow-hidden bg-[#141414]/40 backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-10 cursor-pointer hover:border-[#facc15]/50 transition-all duration-300 h-full flex flex-col justify-between"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <span className="material-symbols-outlined text-9xl">architecture</span>
                                </div>
                                <div className="relative z-10">
                                    <label className="text-[10px] font-black tracking-[0.3em] uppercase text-[#737373]">New Blueprint</label>
                                    <div className="inline-flex p-3 rounded-xl bg-[#facc15]/10 text-[#facc15] mt-4 mb-6">
                                        <span className="material-symbols-outlined text-3xl">add_circle</span>
                                    </div>
                                    <h2 className="text-3xl font-bold text-white mb-4 group-hover:text-[#facc15] transition-colors">Start New Blueprint</h2>
                                    <p className="text-[#737373] max-w-md leading-relaxed">
                                        Select target companies and a timeline. Our AI will curate a weighted question set based on real interview frequencies.
                                    </p>
                                    <div className="mt-8 flex items-center font-bold text-sm tracking-widest uppercase text-[#facc15]">
                                        Configure Plan <span className="material-symbols-outlined ml-2 group-hover:translate-x-2 transition-transform">arrow_forward</span>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Plans - same card style as StartInterview right panel */}
                            <div className="lg:col-span-5 bg-[#141414]/40 backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-10 h-full">
                                <label className="text-[10px] font-black tracking-[0.3em] uppercase text-[#737373]">Recent Plans</label>
                                <div className="flex items-center gap-2 mt-2 mb-6">
                                    <span className="material-symbols-outlined text-[#facc15] text-lg">history</span>
                                </div>
                                {plans.length > 0 ? (
                                    <div className="space-y-3">
                                        {plans.slice(0, 5).map(p => (
                                            <button
                                                key={p._id}
                                                onClick={() => navigate(`/plan/${p.slug}`)}
                                                className="w-full flex flex-col p-4 rounded-2xl border border-white/5 hover:border-[#facc15]/50 hover:bg-white/5 transition-all text-left group"
                                            >
                                                <span className="text-sm font-bold text-white mb-1 group-hover:text-[#facc15] transition-colors">{p.title}</span>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] text-[#737373] uppercase tracking-tighter">
                                                        {p.companies?.length} Companies • {p.totalQuestions} Questions
                                                    </span>
                                                    <span className="material-symbols-outlined text-sm opacity-0 group-hover:opacity-100 transition-all text-[#facc15]">play_arrow</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12 text-[#737373] text-sm">
                                        No active plans found.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {view === 'create' && (
                        <div className="max-w-3xl mx-auto animate-slide-up w-full">
                            <div className="bg-[#141414]/40 backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-8 lg:p-12">
                                <div className="flex items-center justify-between mb-10">
                                    <h2 className="text-3xl font-bold text-white">Configure Strategy</h2>
                                    <button onClick={() => { setView('options'); setError(null); }} className="material-symbols-outlined text-[#737373] hover:text-white transition-colors">close</button>
                                </div>

                                <form onSubmit={handleCreatePlan} className="space-y-10">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black tracking-[0.3em] uppercase text-[#737373]">Plan Identification</label>
                                        <input
                                            required
                                            type="text"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            placeholder="e.g. Google & Meta Summer Prep"
                                            className="w-full bg-black/40 border border-[#1f1f1f] focus:border-[#facc15] rounded-2xl px-6 py-4 text-xl font-semibold text-white placeholder:text-neutral-600 outline-none transition-all"
                                        />
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                <label className="text-[10px] font-black tracking-[0.3em] uppercase text-[#737373]">Target Companies</label>
                                                <p className="text-[10px] text-[#737373] mt-1 uppercase font-bold tracking-widest">{selectedCompanies.length} selected</p>
                                            </div>
                                            <div className="relative group">
                                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-white text-sm">search</span>
                                                <input
                                                    type="text"
                                                    placeholder="Search..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className="bg-black/40 border border-[#1f1f1f] focus:border-[#facc15] rounded-2xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-neutral-600 outline-none transition-all w-40"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mb-4">
                                            <span className="text-[10px] uppercase font-bold text-[#737373] mr-2 flex items-center">Popular:</span>
                                            {POPULAR_COMPANIES.map(company => (
                                                <button
                                                    key={company}
                                                    type="button"
                                                    onClick={() => toggleCompany(company)}
                                                    className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all border ${selectedCompanies.includes(company)
                                                        ? 'bg-[#facc15] border-[#facc15] text-black'
                                                        : 'bg-white/5 border-white/10 text-[#737373] hover:border-white/30 hover:text-white'
                                                        }`}
                                                >
                                                    {company.charAt(0).toUpperCase() + company.slice(1)}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto no-scrollbar p-1">
                                            {filteredCompanies.map(slug => (
                                                <button
                                                    key={slug}
                                                    type="button"
                                                    onClick={() => toggleCompany(slug)}
                                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${selectedCompanies.includes(slug)
                                                        ? 'bg-[#facc15] border-[#facc15] text-black'
                                                        : 'bg-white/5 border-white/10 text-[#737373] hover:border-white/30 hover:text-white'
                                                        }`}
                                                >
                                                    {slug.charAt(0).toUpperCase() + slug.slice(1)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex justify-between items-end">
                                            <div className="flex flex-col">
                                                <label className="text-[10px] font-black tracking-[0.3em] uppercase text-[#737373]">Question Density</label>
                                                <p className="text-[10px] text-[#737373] mt-1 uppercase font-bold tracking-widest">Sets of {questionCount} questions</p>
                                            </div>
                                            <span className="text-3xl font-black text-[#facc15]">{questionCount}</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="5"
                                            max="50"
                                            step="5"
                                            value={questionCount}
                                            onChange={(e) => setQuestionCount(e.target.value)}
                                            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#facc15]"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading || selectedCompanies.length === 0}
                                        className="w-full bg-white text-black font-black py-4 rounded-xl text-sm uppercase tracking-[0.2em] hover:bg-neutral-200 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
                                                <span>Processing...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Generate Adaptive Plan</span>
                                                <span className="material-symbols-outlined font-bold">arrow_forward</span>
                                            </>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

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
                                            <div className="relative w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#facc15] border border-white/10"></div>
                                        </label>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-medium text-[#737373]">Hide Tags</span>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" checked={hideTags} onChange={() => setHideTags(!hideTags)} />
                                            <div className="relative w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#facc15] border border-white/10"></div>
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
                                            // Some older data might not have qId or acceptanceRate populated correctly, simplify fallback
                                            const isCompleted = qId ? completedQuestions.has(qId) : false;

                                            // Find acceptance rate for the specific company in the plan if available
                                            let acceptanceRate = 'N/A';
                                            if (target.question?.companies) {
                                                // Find if any company in the plan matches the question's companies
                                                const matchedCompany = target.question.companies.find(c => activePlan.companies.includes(c.name));
                                                if (matchedCompany) {
                                                    acceptanceRate = matchedCompany.acceptanceRate;
                                                } else {
                                                    // Fallback to first company or just checking if there's any acceptance rate
                                                    acceptanceRate = target.question.companies[0]?.acceptanceRate || 'N/A';
                                                }
                                            }

                                            let diffClass = '';
                                            let bgClass = '';
                                            let checkboxBg = '';
                                            let checkboxIconText = '';

                                            if (diff === 'Easy') {
                                                diffClass = 'text-teal-600 dark:text-teal-400 border-teal-500/20';
                                                bgClass = 'bg-teal-500/10 dark:bg-teal-500/20';
                                                checkboxBg = 'bg-teal-500/10 dark:bg-teal-500/20';
                                                checkboxIconText = 'text-teal-500';
                                            } else if (diff === 'Medium') {
                                                diffClass = 'text-yellow-600 dark:text-yellow-500 border-yellow-500/20';
                                                bgClass = 'bg-yellow-500/10 dark:bg-yellow-500/20';
                                                checkboxBg = 'bg-yellow-500/10 dark:bg-yellow-500/20';
                                                checkboxIconText = 'text-yellow-500';
                                            } else {
                                                diffClass = 'text-rose-600 dark:text-rose-400 border-rose-500/20';
                                                bgClass = 'bg-rose-500/10 dark:bg-rose-500/20';
                                                checkboxBg = 'bg-rose-500/10 dark:bg-rose-500/20';
                                                checkboxIconText = 'text-rose-500';
                                            }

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
                                                                else console.warn("No Question ID found for toggle");
                                                            }}
                                                            className={`w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-all ${isCompleted
                                                                ? checkboxBg
                                                                : 'border-2 border-white/20 group-hover:border-white/40'
                                                                }`}
                                                        >
                                                            {isCompleted && <span className={`material-symbols-outlined text-sm font-bold ${checkboxIconText}`}>check</span>}
                                                        </div>
                                                    </div>

                                                    <div className="col-span-7 flex flex-col gap-2 overflow-hidden">
                                                        <div className="flex items-center gap-3">
                                                            <span className={`text-sm font-medium transition-colors ${isCompleted ? 'text-[#737373]' : 'text-[#737373]'}`}>
                                                                #{qId || String(idx + 1).padStart(2, '0')}
                                                            </span>
                                                            <h3 className={`text-base font-semibold transition-colors leading-snug ${isCompleted
                                                                ? 'text-[#737373] line-through'
                                                                : 'text-white group-hover:text-[#facc15]'
                                                                }`}>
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
                                                        <span className={`px-3 py-1 text-[11px] font-black uppercase rounded border ${bgClass} ${diffClass}`}>
                                                            {diff}
                                                        </span>
                                                    </div>

                                                    <div className="col-span-2 text-right mt-3 md:mt-0">
                                                        <div className="text-[10px] uppercase text-[#737373] font-bold mb-0.5 md:hidden">Acceptance</div>
                                                        <span className="text-sm font-semibold text-[#737373]">
                                                            {acceptanceRate}
                                                        </span>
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
                                    className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-[0.2em] text-[#737373] hover:text-rose-500 transition-colors group"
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
