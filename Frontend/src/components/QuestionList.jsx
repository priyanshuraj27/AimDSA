import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Loading from './Loading';

const formatCompanyName = (slug) => {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  };

const QuestionList = ({
  planTitle,
  planQuestions,
  backHref,
  backLabel,
  planCompletedQuestions,
  onPlanToggleStatus
}) => {
  const { companyName } = useParams();
  const navigate = useNavigate();
  const isPlanMode = Boolean(planTitle && Array.isArray(planQuestions));
  const company = isPlanMode ? null : companyName;

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(!isPlanMode);
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [completedQuestions, setCompletedQuestions] = useState(new Set());
  const [hideSolved, setHideSolved] = useState(false);
  const [hideTags, setHideTags] = useState(false);

  // Pagination State - now client-side
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  const displayTitle = isPlanMode ? planTitle : (company ? formatCompanyName(company) : '');
  const effectiveQuestions = isPlanMode ? planQuestions : questions;
  const effectiveCompleted = isPlanMode ? (planCompletedQuestions || new Set()) : completedQuestions;
  const effectiveToggle = isPlanMode ? (onPlanToggleStatus || (() => {})) : toggleQuestionStatus;

  useEffect(() => {
    document.title = displayTitle ? `${displayTitle} - PrepFlow` : 'PrepFlow';
  }, [displayTitle]);

  // Reset to page 1 whenever any filter changes
  useEffect(() => { setPage(1); }, [selectedDifficulty, selectedTopic, searchTerm, hideSolved]);

  useEffect(() => {
    if (isPlanMode) {
      setLoading(false);
      return;
    }
    fetchData();
  }, [company, isPlanMode]);

  const fetchData = async () => {
    if (!company) return;
    setLoading(true);
    try {
      const [questionsRes, statusRes] = await Promise.all([
        api.getQuestionsByCompany(company, { limit: 1000 }),
        api.getUserQuestionStatuses(company)
      ]);

      const qs = questionsRes.data.questions || questionsRes.data || [];
      setQuestions(qs);
      setCompletedQuestions(new Set(Object.keys(statusRes.data)));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestionStatus = async (questionId) => {
    if (!company) return;
    try {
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

  const selectRandomQuestion = () => {
    const incompleteQuestions = filteredQuestions.filter(
      q => !effectiveCompleted.has(q.questionId)
    );
    if (incompleteQuestions.length === 0) {
      alert('No incomplete questions found.');
      return;
    }
    const randomQuestion = incompleteQuestions[Math.floor(Math.random() * incompleteQuestions.length)];
    window.open(randomQuestion.url, '_blank');
  };

  // Derive unique topics
  const allTopics = [...new Set(effectiveQuestions.flatMap(q => q.topic || []))].sort();

  // Apply all filters client-side
  const filteredQuestions = effectiveQuestions
    .filter(q => !hideSolved || !effectiveCompleted.has(q.questionId))
    .filter(q => selectedDifficulty === 'all' || q.difficulty === selectedDifficulty)
    .filter(q => selectedTopic === 'all' || (q.topic || []).includes(selectedTopic))
    .filter(q => q.title.toLowerCase().includes(searchTerm.toLowerCase()));

  // Difficulty stats from filtered set
  const difficultyStats = {
    Easy:   filteredQuestions.filter(q => q.difficulty === 'Easy').length,
    Medium: filteredQuestions.filter(q => q.difficulty === 'Medium').length,
    Hard:   filteredQuestions.filter(q => q.difficulty === 'Hard').length,
  };

  // Client-side pagination
  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const pagedQuestions = filteredQuestions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="bg-[#F9FAFB] dark:bg-[#0B0B0B] text-slate-900 dark:text-slate-100 min-h-screen transition-colors duration-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 py-8 lg:px-8">
        {/* Navigation */}
        <button 
          onClick={() => navigate(isPlanMode ? backHref : '/')}
          className="inline-flex items-center text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-[#FBBF24] transition-colors mb-8"
        >
          <span className="material-icons-outlined text-base mr-1">arrow_back</span>
          {isPlanMode ? (backLabel || 'Back to Plans') : 'Back to Companies'}
        </button>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-5xl font-bold mb-3 tracking-tight">{displayTitle}</h1>
            <p className="text-slate-500 dark:text-slate-400 text-lg">Curated interview questions & frequency analysis</p>
          </div>
          <div className="flex items-center gap-8 md:gap-12">
            <div className="text-center">
              <div className="text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold mb-1">Easy</div>
              <div className="text-2xl font-bold text-teal-500 dark:text-teal-400">{difficultyStats.Easy}</div>
            </div>
            <div className="text-center">
              <div className="text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold mb-1">Medium</div>
              <div className="text-2xl font-bold text-yellow-500 dark:text-yellow-400">{difficultyStats.Medium}</div>
            </div>
            <div className="text-center">
              <div className="text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold mb-1">Hard</div>
              <div className="text-2xl font-bold text-rose-500 dark:text-rose-400">{difficultyStats.Hard}</div>
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="flex flex-col xl:flex-row xl:items-center gap-4 mb-8">
          <div className="flex-grow flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-grow max-w-md">
              <span className="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
              <input 
                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-zinc-900 border-none rounded-lg focus:ring-2 focus:ring-[#FBBF24]/50 transition-all outline-none text-slate-900 dark:text-slate-100" 
                placeholder="Search questions..." 
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            {/* Topic Dropdown */}
            <div className="relative">
              <select
                className="appearance-none bg-slate-100 dark:bg-zinc-900 border-none rounded-lg pl-4 pr-9 py-2.5 text-sm font-medium focus:ring-2 focus:ring-[#FBBF24]/50 outline-none cursor-pointer text-slate-900 dark:text-slate-100"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
              >
                <option value="all" className="dark:bg-zinc-900">All Topics</option>
                {allTopics.map(t => (
                  <option key={t} value={t} className="dark:bg-zinc-900">{t}</option>
                ))}
              </select>
              <span className="material-icons-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-base">expand_more</span>
            </div>

            {/* Difficulty Tabs */}
            <div className="inline-flex p-1 bg-slate-100 dark:bg-zinc-900 rounded-lg">
              {['all', 'Easy', 'Medium', 'Hard'].map((diff) => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    selectedDifficulty === diff
                    ? 'bg-white dark:bg-zinc-800 shadow-sm text-slate-900 dark:text-white'
                    : 'text-slate-500 hover:bg-white/50 dark:hover:bg-zinc-800/50 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  {diff === 'all' ? 'All' : diff}
                </button>
              ))}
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

            {/* Random Button */}
            <button 
              onClick={selectRandomQuestion}
              className="flex items-center gap-2 bg-[#FBBF24] text-slate-900 px-6 py-2.5 rounded-lg font-bold shadow-lg shadow-[#FBBF24]/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <span>Random</span>
              <span className="material-icons-outlined text-lg">casino</span>
            </button>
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

          {/* List Items */}
          {loading ? (
             <Loading message="Loading questions..." />
          ) : pagedQuestions.length === 0 ? (
             <div className="text-center py-20 text-slate-500">No questions found matching criteria.</div>
          ) : (
            pagedQuestions.map((q) => {
                const isCompleted = effectiveCompleted.has(q.questionId);
                let diffClass = '';
                let bgClass = '';
                let checkboxBg = '';
                let checkboxIconText = '';
                
                if (q.difficulty === 'Easy') {
                  diffClass = 'text-teal-600 dark:text-teal-400 border-teal-500/20';
                  bgClass = 'bg-teal-500/10 dark:bg-teal-500/20';
                  checkboxBg = 'bg-teal-500/10 dark:bg-teal-500/20';
                  checkboxIconText = 'text-teal-500';
                } else if (q.difficulty === 'Medium') {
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
                    key={q.questionId}
                    className="grid grid-cols-1 md:grid-cols-12 items-center px-4 py-4 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors group cursor-pointer"
                  >
                    {/* Status Column */}
                    <div className="hidden md:flex col-span-1 items-center">
                       <div 
                         onClick={(e) => { e.stopPropagation(); effectiveToggle(q.questionId); }}
                         className={`w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-all ${
                           isCompleted 
                             ? checkboxBg 
                             : 'border-2 border-slate-200 dark:border-zinc-800 group-hover:border-slate-300 dark:group-hover:border-zinc-700'
                         }`}
                       >
                         {isCompleted && <span className={`material-icons-outlined text-sm font-bold ${checkboxIconText}`}>check</span>}
                       </div>
                    </div>

                    {/* Question Column */}
                    <div 
                      className="col-span-7 flex flex-col gap-2 overflow-hidden"
                      onClick={() => window.open(q.url, '_blank')}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`text-sm font-medium transition-colors ${
                          isCompleted ? 'text-slate-400 group-hover:text-slate-500' : 'text-slate-500 dark:text-slate-400'
                        }`}>
                          #{q.questionId}
                        </span>
                        <h3 className={`text-base font-semibold transition-colors ${
                          isCompleted 
                            ? 'text-slate-400 line-through' 
                            : 'text-slate-900 dark:text-white group-hover:text-[#FBBF24]'
                        }`}>
                          {q.title}
                        </h3>
                      </div>
                      
                      {/* Topics */}
                      {!hideTags && (
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                        {q.topic && q.topic.length > 0 ? (
                           q.topic.slice(0, 4).map((t, i) => (
                             <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-slate-400 whitespace-nowrap uppercase tracking-tighter">
                               {t}
                             </span>
                           ))
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-slate-400 whitespace-nowrap uppercase tracking-tighter">
                            DSA
                          </span>
                        )}
                      </div>
                      )}
                    </div>

                    {/* Difficulty Column */}
                    <div className="col-span-2 flex justify-center mt-3 md:mt-0">
                      <span className={`px-3 py-1 text-[11px] font-black uppercase rounded border ${bgClass} ${diffClass}`}>
                        {q.difficulty}
                      </span>
                    </div>

                    {/* Acceptance Column */}
                    <div className="col-span-2 text-right mt-3 md:mt-0">
                      <div className="text-[10px] uppercase text-slate-400 font-bold mb-0.5 md:hidden">Acceptance</div>
                      <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                        {q.acceptanceRate || 'N/A'}
                      </span>
                    </div>
                  </div>
                );
              })
          )}
        </div>

        {/* Footer */}
        <div className="mt-12 flex items-center justify-between">
           <p className="text-sm text-slate-500 dark:text-slate-400">
             Showing {filteredQuestions.length > 0 ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filteredQuestions.length)} of {filteredQuestions.length} questions
           </p>
           
           {/* Pagination Controls */}
           <div className="flex items-center gap-2">
             <button 
               onClick={() => setPage(p => Math.max(1, p - 1))}
               disabled={page === 1}
               className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-slate-500 dark:text-slate-400"
             >
               <span className="material-icons-outlined">chevron_left</span>
             </button>
             
             <div className="flex gap-1">
               {(() => {
                 const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
                 const maxVisible = 5; // Total buttons we want to show roughly
                 let pages = [];

                 if (totalPages <= maxVisible + 2) {
                   // Small number of pages, show all
                   pages = Array.from({ length: totalPages }, (_, i) => i + 1);
                 } else {
                   // Always show 1
                   pages.push(1);
                   
                   if (page > 3) {
                     pages.push('...');
                   }

                   let start = Math.max(2, page - 1);
                   let end = Math.min(totalPages - 1, page + 1);

                   // Adjust window if close to boundaries
                   if (page <= 3) {
                       end = Math.min(totalPages - 1, 4); // 1, 2, 3, 4 ...
                   } else if (page >= totalPages - 2) {
                       start = Math.max(2, totalPages - 3); // ... 60, 61, 62, 63
                   }

                   for (let i = start; i <= end; i++) {
                     pages.push(i);
                   }

                   if (page < totalPages - 2) {
                     pages.push('...');
                   }
                   
                   // Always show last
                   pages.push(totalPages);
                 }

                 return pages.map((p, i) => (
                   p === '...' ? (
                     <span key={`dots-${i}`} className="w-9 h-9 flex items-center justify-center text-slate-500 dark:text-slate-400">...</span>
                   ) : (
                     <button 
                       key={p}
                       onClick={() => setPage(p)}
                       className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors font-bold text-sm ${
                         page === p 
                           ? 'bg-[#FBBF24] text-slate-900' 
                           : 'hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-slate-400'
                       }`}
                     >
                       {p}
                     </button>
                   )
                 ));
               })()}
             </div>

             <button 
               onClick={() => setPage(p => Math.min(totalPages, p + 1))}
               disabled={page === totalPages || totalPages === 0}
               className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-slate-500 dark:text-slate-400"
             >
               <span className="material-icons-outlined">chevron_right</span>
             </button>
           </div>
        </div>



      </div>
    </div>
  );
};

export default QuestionList;
