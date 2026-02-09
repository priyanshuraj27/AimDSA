import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useInterview } from '../context/InterviewContext';
import ExitConfirmationModal from './ExitConfirmationModal';
import api from '../services/api';

const InterviewWorkspace = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { interviewSession, endInterview } = useInterview();
  const { company, difficulty } = location.state || {}; // Fallback state

  // Redirect if session invalid
  useEffect(() => {
    if (!interviewSession.isActive) {
      navigate('/start-interview', { replace: true });
    }
  }, [interviewSession.isActive, navigate]);

  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);

  useEffect(() => {
    const fetchQuestion = async () => {
      try {
        setLoading(true);
        const response = await api.fetchQuestionDescription({
             difficulty: difficulty || 'medium',
             targetCompany: company || 'google' 
        });

        if (response.success && response.data) {
           setQuestion(response.data.question);
        } else {
           throw new Error("Failed to load question");
        }
      } catch (err) {
        console.error('Error fetching question:', err);
        setError("Could not load a valid question. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuestion();
  }, [company, difficulty]);

  const handleExitConfirm = () => {
    setIsExitModalOpen(false);
    endInterview();
    navigate('/interview/feedback');
  };

  const openLeetCode = () => {
    if (question?.url) {
        window.open(question.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-slate-400 font-sans relative overflow-hidden">
      <ExitConfirmationModal 
        isOpen={isExitModalOpen} 
        onClose={() => setIsExitModalOpen(false)}
        onConfirm={handleExitConfirm}
      />

      {/* Background Ambience */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-[#fbbf24]/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Header */}
      <header className="h-20 flex items-center justify-between px-8 md:px-16 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 flex items-center justify-center border border-white/10 rounded-lg bg-white/5">
            <span className="material-symbols-outlined text-[#fbbf24]">terminal</span>
          </div>
          <div>
             <h1 className="text-sm font-bold text-white uppercase tracking-widest leading-none mb-1">Interview Workspace</h1>
             <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Session Active</p>
          </div>
        </div>
        
        <button 
          onClick={() => setIsExitModalOpen(true)}
          className="group flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-white"
        >
          <span>End Session</span>
          <span className="material-symbols-outlined text-lg group-hover:text-red-500 transition-colors">logout</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6 relative z-10">
        {loading ? (
             <div className="flex flex-col items-center">
                <div className="w-16 h-16 relative flex items-center justify-center mb-6">
                    <div className="absolute inset-0 rounded-full border border-white/10"></div>
                    <div className="absolute inset-0 rounded-full border-t border-l border-[#fbbf24] animate-spin"></div>
                    <span className="material-symbols-outlined text-2xl text-[#fbbf24] animate-pulse">data_object</span>
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500 animate-pulse">Selecting Problem...</p>
             </div>
        ) : error ? (
             <div className="text-center max-w-md">
                 <div className="w-16 h-16 mx-auto bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
                    <span className="material-symbols-outlined text-red-500 text-2xl">error_outline</span>
                 </div>
                 <h2 className="text-white text-lg font-medium mb-2">Unable to load question</h2>
                 <p className="text-slate-500 text-sm mb-8">{error}</p>
                 <button 
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-slate-200 transition-colors rounded"
                 >
                    Try Again
                 </button>
             </div>
        ) : question ? (
            <div className="w-full max-w-2xl">
                {/* Question Card */}
                <div className="bg-[#111] border border-white/10 rounded-2xl p-8 md:p-12 shadow-2xl relative overflow-hidden group">
                    {/* Decorative Top Line */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#fbbf24]/50 to-transparent opacity-50"></div>
                    
                    <div className="flex flex-col items-center text-center">
                        {/* Meta Badges */}
                        <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
                             <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                                 question.difficulty === 'Hard' ? 'border-red-500/20 text-red-500 bg-red-500/5' :
                                 question.difficulty === 'Medium' ? 'border-[#fbbf24]/20 text-[#fbbf24] bg-[#fbbf24]/5' :
                                 'border-green-500/20 text-green-500 bg-green-500/5'
                             }`}>
                                {question.difficulty}
                             </span>
                             {company && (
                                 <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-white/10 text-slate-300 bg-white/5">
                                     {company}
                                 </span>
                             )}
                        </div>

                        <h2 className="text-3xl md:text-4xl font-light text-white mb-4 tracking-tight">
                            {question.title}
                        </h2>
                        
                        <p className="text-slate-500 max-w-lg mb-12 text-sm leading-relaxed">
                            This problem has been selected for your interview session. Solve it on LeetCode to practice in a real environment.
                        </p>

                        <div className="flex flex-col gap-4 w-full">
                            <button 
                                onClick={openLeetCode}
                                className="w-full bg-white text-black py-4 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-slate-200 transition-colors flex items-center justify-center gap-3"
                            > 
                                <span>Solve on LeetCode</span>
                                <span className="material-symbols-outlined text-sm">open_in_new</span>
                            </button>
                            
                            <button 
                                onClick={() => setIsExitModalOpen(true)}
                                className="w-full bg-transparent border border-white/10 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white hover:bg-white/5 transition-colors"
                            >
                                Complete Interview
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <p className="text-[10px] uppercase tracking-widest text-slate-600">
                        {question.questionId} • Time Started: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>
            </div>
        ) : null}
      </main>
    </div>
  );
};

export default InterviewWorkspace;
