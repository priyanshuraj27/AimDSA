import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import api from '../services/api';
import Loading from './Loading';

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
        <div className="bg-white dark:bg-[#0B0B0B] text-slate-900 dark:text-slate-100 min-h-screen transition-colors duration-200 font-sans">
            <div className="max-w-7xl mx-auto px-4 py-8 lg:px-8">
                {/* Navigation Breadcrumb */}
                {view === 'view' ? (
                    <button
                        onClick={() => navigate('/target-track')}
                        className="inline-flex items-center text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-[#fbbf24] transition-colors mb-8 group"
                    >
                        <span className="material-icons-outlined text-base mr-1 group-hover:-translate-x-1 transition-transform">arrow_back</span>
                        Back to Plans
                    </button>
                ) : (
                    <button
                        onClick={() => navigate('/')}
                        className="inline-flex items-center text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-[#fbbf24] transition-colors mb-8 group"
                    >
                        <span className="material-icons-outlined text-base mr-1 group-hover:-translate-x-1 transition-transform">arrow_back</span>
                        Back to Companies
                    </button>
                )}

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="bg-gray-900 dark:bg-white p-1.5 rounded-lg shadow-lg">
                                <span className="material-icons-outlined text-white dark:text-black text-2xl">layers</span>
                            </div>
                            <span className="font-bold tracking-widest text-xl opacity-50">AIMDSA</span>
                        </div>
                        <h1 className="text-5xl font-bold mb-3 tracking-tight">
                            {view === 'view' ? (
                                <span className="flex items-center gap-3">
                                    {activePlan?.title}
                                    <span className="text-sm font-normal text-slate-400 tracking-normal opacity-60">Plan</span>
                                </span>
                            ) : (
                                <>Target<span className="text-[#fbbf24]">Track</span></>
                            )}
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 text-lg">
                            {view === 'view' ? 'Your active adaptive practice strategy' : 'Goal-driven interview preparation with weighted algorithms'}
                        </p>
                    </div>

                    {view === 'view' && activePlan && (
                        <div className="flex flex-wrap gap-2 mb-1">
                            {activePlan.companies?.map(c => (
                                <span key={c} className="px-3 py-1 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-full text-[10px] font-bold uppercase tracking-widest text-[#fbbf24]">
                                    {c}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Main Content Area */}
                <div className="space-y-8">
                    {/* Error Display - Only in options view */}
                    {error && view === 'options' && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-4 rounded-xl text-sm font-semibold flex items-center justify-between mb-6 animate-fade-in">
                            <div className="flex items-center">
                                <span className="material-icons-outlined mr-3 text-xl">error_outline</span>
                                {error}
                            </div>
                            <button
                                onClick={() => setError(null)}
                                className="material-icons-outlined text-red-500 hover:text-red-600 transition-colors">
                                close
                            </button>
                        </div>
                    )}
                    {view === 'options' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
                            {/* Create New Plan Card */}
                            <div
                                onClick={() => setView('create')}
                                className="lg:col-span-2 group relative overflow-hidden bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-8 rounded-2xl cursor-pointer hover:border-[#fbbf24]/50 transition-all duration-500 shadow-sm hover:shadow-2xl"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <span className="material-icons-outlined text-9xl">architecture</span>
                                </div>
                                <div className="relative z-10 h-full flex flex-col justify-between">
                                    <div>
                                        <div className="inline-flex p-3 rounded-xl bg-[#fbbf24]/10 text-[#fbbf24] mb-6">
                                            <span className="material-icons-outlined text-3xl">add_circle_outline</span>
                                        </div>
                                        <h2 className="text-3xl font-bold mb-4 group-hover:text-[#fbbf24] transition-colors">Start New Blueprint</h2>
                                        <p className="text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
                                            Select target companies and a timeline. Our AI will curate a weighted question set based on real interview frequencies.
                                        </p>
                                    </div>
                                    <div className="mt-8 flex items-center font-bold text-sm tracking-widest uppercase text-[#fbbf24]">
                                        Configure Plan <span className="material-icons-outlined ml-2 group-hover:translate-x-2 transition-transform">arrow_forward</span>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Plans Sidebar/Column */}
                            <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-[#fbbf24] mb-6 flex items-center">
                                    <span className="material-icons-outlined text-sm mr-2">history</span>
                                    Recent Plans
                                </h3>
                                {plans.length > 0 ? (
                                    <div className="space-y-3">
                                        {plans.slice(0, 5).map(p => (
                                            <button
                                                key={p._id}
                                                onClick={() => navigate(`/plan/${p.slug}`)}
                                                className="w-full flex flex-col p-4 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-zinc-700 hover:bg-slate-50 dark:hover:bg-white/5 transition-all text-left group"
                                            >
                                                <span className="text-sm font-bold mb-1 group-hover:text-[#fbbf24] transition-colors">{p.title}</span>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] text-slate-500 uppercase tracking-tighter">
                                                        {p.companies?.length} Companies • {p.totalQuestions} Questions
                                                    </span>
                                                    <span className="material-icons-outlined text-sm opacity-0 group-hover:opacity-100 transition-all text-[#fbbf24]">play_arrow</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12 text-slate-500 text-sm">
                                        No active plans found.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {view === 'create' && (
                        <div className="max-w-3xl mx-auto animate-slide-up">
                            <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-8 lg:p-12 rounded-3xl shadow-2xl">
                                <div className="flex items-center justify-between mb-10">
                                    <h2 className="text-3xl font-bold">Configure Strategy</h2>
                                    <button onClick={() => { setView('options'); setError(null); }} className="material-icons-outlined text-slate-400 hover:text-[#fbbf24] transition-colors">close</button>
                                </div>

                                <form onSubmit={handleCreatePlan} className="space-y-10">
                                    <div className="space-y-4">
                                        <label className="text-xs uppercase tracking-[0.2em] font-black text-slate-500">Plan Identification</label>
                                        <input
                                            required
                                            type="text"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            placeholder="e.g. Google & Meta Summer Prep"
                                            className="w-full bg-slate-50 dark:bg-zinc-800 border-2 border-transparent px-6 py-4 rounded-2xl text-xl font-semibold focus:border-[#fbbf24] focus:bg-transparent outline-none transition-all placeholder:text-slate-400"
                                        />
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center">
                                            <div className="flex flex-col">
                                                <label className="text-xs uppercase tracking-[0.2em] font-black text-slate-500">Target Companies</label>
                                                <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">{selectedCompanies.length} selected</p>
                                            </div>
                                            <div className="relative">
                                                <span className="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">search</span>
                                                <input
                                                    type="text"
                                                    placeholder="Search..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className="bg-slate-50 dark:bg-zinc-800 border-none rounded-full pl-10 pr-4 py-2 text-xs focus:ring-2 focus:ring-[#fbbf24]/50 outline-none"
                                                />
                                            </div>
                                        </div>

                                        {/* Popular Companies (Quick Select) */}
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            <span className="text-[10px] uppercase font-bold text-slate-400 mr-2 flex items-center">Popular:</span>
                                            {POPULAR_COMPANIES.map(company => (
                                                <button
                                                    key={company}
                                                    type="button"
                                                    onClick={() => toggleCompany(company)}
                                                    className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all border ${selectedCompanies.includes(company)
                                                        ? 'bg-[#fbbf24] border-[#fbbf24] text-slate-900'
                                                        : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-500 hover:border-slate-300'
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
                                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${selectedCompanies.includes(slug)
                                                        ? 'bg-[#fbbf24] border-[#fbbf24] text-slate-900 shadow-lg shadow-[#fbbf24]/20'
                                                        : 'bg-slate-50 dark:bg-zinc-800 border-transparent text-slate-500 hover:border-slate-200 dark:hover:border-zinc-700'
                                                        }`}
                                                >
                                                    {slug.charAt(0).toUpperCase() + slug.slice(1)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-8">
                                        <div className="flex justify-between items-end">
                                            <div className="flex flex-col">
                                                <label className="text-xs uppercase tracking-[0.2em] font-black text-slate-500">Question Density</label>
                                                <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">Sets of {questionCount} questions</p>
                                            </div>
                                            <span className="text-3xl font-black text-[#fbbf24]">{questionCount}</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="5"
                                            max="50"
                                            step="5"
                                            value={questionCount}
                                            onChange={(e) => setQuestionCount(e.target.value)}
                                            className="w-full h-2 bg-slate-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[#fbbf24]"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading || selectedCompanies.length === 0}
                                        className="w-full bg-[#fbbf24] text-slate-900 font-black py-5 rounded-2xl text-sm uppercase tracking-[0.2em] shadow-xl shadow-[#fbbf24]/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center">
                                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Processing...
                                            </span>
                                        ) : 'Generate Adaptive Plan'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                    {view === 'view' && activePlan && (
                        <div className="animate-fade-in">
                            {/* Controls Section - Matches QuestionList */}
                            <div className="flex flex-col xl:flex-row xl:items-center gap-4 mb-8">
                                <div className="flex-grow flex flex-col md:flex-row gap-4">
                                    {/* Search */}
                                    <div className="relative flex-grow max-w-md">
                                        <span className="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                                        <input
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-zinc-900 border-none rounded-lg focus:ring-2 focus:ring-[#FBBF24]/50 transition-all outline-none text-slate-900 dark:text-slate-100"
                                            placeholder="Search in plan..."
                                            type="text"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-6">
                                    {/* Hide Solved Toggle */}
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Hide Solved</span>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="sr-only peer"
                                                checked={hideSolved}
                                                onChange={() => setHideSolved(!hideSolved)}
                                            />
                                            <div className="w-11 h-6 bg-slate-200 dark:bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FBBF24]"></div>
                                        </label>
                                    </div>

                                    {/* Hide Tags Toggle */}
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Hide Tags</span>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="sr-only peer"
                                                checked={hideTags}
                                                onChange={() => setHideTags(!hideTags)}
                                            />
                                            <div className="w-11 h-6 bg-slate-200 dark:bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FBBF24]"></div>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Questions List */}
                            <div className="space-y-1">
                                {/* List Header */}
                                <div className="hidden md:grid grid-cols-12 px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-zinc-800">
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
                                                    className="grid grid-cols-1 md:grid-cols-12 items-center px-4 py-4 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors group cursor-pointer"
                                                    onClick={() => target.question?.url && window.open(target.question.url, '_blank')}
                                                >
                                                    {/* Status Column */}
                                                    <div className="hidden md:flex col-span-1 items-center">
                                                        <div
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                if (qId) toggleQuestionStatus(qId, activePlan.companies);
                                                                else console.warn("No Question ID found for toggle");
                                                            }}
                                                            className={`w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-all ${isCompleted
                                                                ? checkboxBg
                                                                : 'border-2 border-slate-200 dark:border-zinc-800 group-hover:border-slate-300 dark:group-hover:border-zinc-700'
                                                                }`}
                                                        >
                                                            {isCompleted && <span className={`material-icons-outlined text-sm font-bold ${checkboxIconText}`}>check</span>}
                                                        </div>
                                                    </div>

                                                    <div className="col-span-7 flex flex-col gap-2 overflow-hidden">
                                                        <div className="flex items-center gap-3">
                                                            <span className={`text-sm font-medium transition-colors ${isCompleted ? 'text-slate-400 group-hover:text-slate-500' : 'text-slate-500 dark:text-slate-400'
                                                                }`}>
                                                                #{qId || String(idx + 1).padStart(2, '0')}
                                                            </span>
                                                            <h3 className={`text-base font-semibold transition-colors leading-snug ${isCompleted
                                                                ? 'text-slate-400 line-through'
                                                                : 'text-slate-900 dark:text-white group-hover:text-[#FBBF24]'
                                                                }`}>
                                                                {target.title}
                                                            </h3>
                                                        </div>

                                                        {!hideTags && (
                                                            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                                                                {target.question?.topic?.slice(0, 3).map(tag => (
                                                                    <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-slate-400 whitespace-nowrap uppercase tracking-tighter">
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
                                                        <div className="text-[10px] uppercase text-slate-400 font-bold mb-0.5 md:hidden">Acceptance</div>
                                                        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                                            {acceptanceRate}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                </div>
                            </div>

                            {/* Delete Action */}
                            <div className="pt-12 border-t border-slate-200 dark:border-zinc-800 flex justify-center mt-8">
                                <button
                                    onClick={handleDeletePlan}
                                    className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-400 hover:text-rose-500 transition-colors group"
                                >
                                    <span className="material-icons-outlined text-sm">delete_outline</span>
                                    <span>Delete Intelligence Blueprint</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TargetTrack;
