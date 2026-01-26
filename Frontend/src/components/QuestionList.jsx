import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const formatCompanyName = (slug) => {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  };

const QuestionList = () => {
  const { companyName } = useParams();
  const navigate = useNavigate();
  const company = companyName; // Use the param as the company slug

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [completedQuestions, setCompletedQuestions] = useState(new Set());
  const [hideSolved, setHideSolved] = useState(false);

  // Mapped to API values
  const periods = [
    { value: 'all', label: 'All Time' },
    { value: '6-months', label: 'Last 6 Months' },
    { value: '1-year', label: 'Last Year' }, // Assuming API supports this or similar
  ];

  useEffect(() => {
    document.title = `${formatCompanyName(company)} - PrepFlow`;
  }, [company]);

  useEffect(() => {
    fetchData();
  }, [company, selectedPeriod, selectedDifficulty, searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [questionsRes, statusRes] = await Promise.all([
        api.getQuestionsByCompany(company, {
          difficulty: selectedDifficulty,
          // Map UI period to API expected format if needed, keeping simple for now
          timePeriod: selectedPeriod === '1-year' ? '12-months' : selectedPeriod, 
          search: searchTerm
        }),
        api.getUserQuestionStatuses(company)
      ]);
      
      setQuestions(questionsRes.data);
      setCompletedQuestions(new Set(Object.keys(statusRes.data)));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const difficultyStats = useMemo(() => {
    const stats = { Easy: 0, Medium: 0, Hard: 0 };
    questions.forEach(q => { if (stats[q.difficulty] !== undefined) stats[q.difficulty]++; });
    return stats;
  }, [questions]);

  const toggleQuestionStatus = async (questionId) => {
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
    const incompleteQuestions = questions.filter(
      q => !completedQuestions.has(q.questionId)
    );

    if (incompleteQuestions.length === 0) {
      alert(completedQuestions.size === questions.length 
        ? 'All questions in this view are completed!' 
        : 'No incomplete questions found.');
      return;
    }

    const randomQuestion = incompleteQuestions[Math.floor(Math.random() * incompleteQuestions.length)];
    window.open(randomQuestion.url, '_blank');
  };

  return (
    <div className="bg-[#f8fafc] dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 min-h-screen font-sans">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Nav */}
        <nav className="mb-10">
          <button 
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            <span className="material-icons-outlined text-lg">arrow_back</span>
            Back to Companies
          </button>
        </nav>

        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div>
            <h1 className="text-5xl font-extrabold font-display tracking-tight mb-3 text-slate-900 dark:text-white">
              {formatCompanyName(company)}
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400">
              Curated interview questions & frequency analysis
            </p>
          </div>
          <div className="flex gap-12">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 dark:text-slate-500 mb-1">Easy</p>
              <p className="text-2xl font-bold text-[#14b8a6]">{difficultyStats.Easy}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 dark:text-slate-500 mb-1">Medium</p>
              <p className="text-2xl font-bold text-[#eab308]">{difficultyStats.Medium}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 dark:text-slate-500 mb-1">Hard</p>
              <p className="text-2xl font-bold text-[#ef4444]">{difficultyStats.Hard}</p>
            </div>
          </div>
        </header>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1 min-w-[300px]">
            <span className="material-icons-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-100 dark:bg-zinc-900/50 border-none focus:ring-2 focus:ring-[#fbbf24]/50 py-3 pl-12 pr-4 rounded-xl text-sm placeholder:text-slate-500 dark:placeholder:text-slate-600 outline-none text-white transition-all"
              placeholder="Search questions..." 
            />
          </div>

          {/* Time Period */}
          <div className="relative">
             <select 
               value={selectedPeriod}
               onChange={(e) => setSelectedPeriod(e.target.value)}
               className="appearance-none bg-slate-100 dark:bg-zinc-900/50 border-none focus:ring-2 focus:ring-[#fbbf24]/50 py-3 pl-5 pr-10 rounded-xl text-sm font-medium cursor-pointer text-white outline-none"
             >
               {periods.map(p => <option key={p.value} value={p.value} className="bg-zinc-900">{p.label}</option>)}
             </select>
             <span className="material-icons-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</span>
          </div>

          {/* Difficulty Tabs */}
          <div className="flex p-1 bg-slate-100 dark:bg-zinc-900/50 rounded-xl">
            {['all', 'Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedDifficulty === diff 
                    ? 'bg-white dark:bg-zinc-800 shadow-sm dark:text-white font-semibold' 
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                {diff === 'all' ? 'All' : diff}
              </button>
            ))}
          </div>

          {/* Hide Solved Toggle */}
          <div 
            className="flex items-center gap-3 px-4 py-2 cursor-pointer group"
            onClick={() => setHideSolved(!hideSolved)}
          >
            <span className={`text-sm font-medium transition-colors ${hideSolved ? 'text-slate-900 dark:text-white' : 'text-slate-500 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-300'}`}>
              Hide Solved
            </span>
            <div className={`w-10 h-5 flex items-center rounded-full p-1 duration-300 ease-in-out ${hideSolved ? 'bg-green-500' : 'bg-slate-300 dark:bg-zinc-700'}`}>
              <div className={`bg-white w-3 h-3 rounded-full shadow-md transform duration-300 ease-in-out ${hideSolved ? 'translate-x-5' : ''}`}></div>
            </div>
          </div>

          {/* Random Button */}
          <button 
            onClick={selectRandomQuestion}
            className="ml-auto bg-[#fbbf24] hover:bg-amber-500 text-slate-900 font-bold py-2 px-4 text-sm rounded-lg flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-[#fbbf24]/20"
          >
            <span>Pick Random</span>
            <span className="material-icons-outlined text-base">casino</span>
          </button>
        </div>

        {/* List */}
        <div className="space-y-1">
          {loading ? (
             <div className="text-center py-20 text-slate-500">Loading questions...</div>
          ) : questions.length === 0 ? (
             <div className="text-center py-20 text-slate-500">No questions found matching criteria.</div>
          ) : (
            questions
              .filter(q => !hideSolved || !completedQuestions.has(q.questionId))
              .map((q) => {
              const isCompleted = completedQuestions.has(q.questionId);
              let diffColor = '';
              let diffBg = '';
              let checkColor = '';
              
              if (q.difficulty === 'Easy') { diffColor = 'text-[#14b8a6]'; diffBg = 'bg-[#14b8a6]/10 border-[#14b8a6]/20'; checkColor = 'bg-[#14b8a6]/20 text-[#14b8a6]'; }
              else if (q.difficulty === 'Medium') { diffColor = 'text-[#eab308]'; diffBg = 'bg-[#eab308]/10 border-[#eab308]/20'; checkColor = 'bg-[#eab308]/20 text-[#eab308]'; }
              else { diffColor = 'text-[#ef4444]'; diffBg = 'bg-[#ef4444]/10 border-[#ef4444]/20'; checkColor = 'bg-[#ef4444]/20 text-[#ef4444]'; }

              return (
                <div 
                  key={q.questionId}
                  className="group flex items-center p-4 hover:bg-slate-50 dark:hover:bg-zinc-900/40 rounded-2xl transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-5 flex-1">
                    <button 
                      onClick={() => toggleQuestionStatus(q.questionId)}
                      className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors ${
                        isCompleted 
                          ? checkColor 
                          : 'border-2 border-slate-200 dark:border-zinc-800 group-hover:border-slate-300 dark:group-hover:border-zinc-700'
                      }`}
                    >
                      {isCompleted && <span className="material-icons-outlined text-lg font-bold">check</span>}
                    </button>
                    
                    <div className="flex items-baseline gap-2">
                       <span className="text-xs font-mono text-slate-400 dark:text-slate-600 w-12">#{q.questionId}</span>
                       <a 
                         href={q.url} 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className={`font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#fbbf24] transition-colors ${isCompleted ? 'decoration-slate-600 line-through opacity-50' : ''}`}
                       >
                         {q.title}
                       </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-12">
                     <span className={`difficulty-tag ${diffBg} ${diffColor} border`}>
                       {q.difficulty}
                     </span>
                     <div className="text-right w-24 hidden sm:block">
                        <p className="text-[10px] text-slate-400 dark:text-slate-600 uppercase font-bold tracking-tighter">Acceptance</p>
                        <p className="text-sm font-mono font-medium text-slate-600 dark:text-slate-400">{q.acceptanceRate}</p>
                     </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <footer className="mt-16 pt-8 border-t border-slate-200 dark:border-zinc-800 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-600">
             Data refresh cycle: Weekly.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default QuestionList;
