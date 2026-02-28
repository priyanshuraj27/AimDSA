import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useInterview } from '../context/InterviewContext';
import ExitConfirmationModal from './ExitConfirmationModal';
import api from '../services/api';

const InterviewWorkspace = () => {
  const { interviewSession, endInterview } = useInterview();
  const navigate = useNavigate();
  const location = useLocation();
  const { id: interviewIdFromUrl } = useParams();
  const company = location.state?.company || 'All';
  const difficulty = location.state?.difficulty || 'mixed';
  const sessionLeetCodeUsername = location.state?.leetcodeUsername || null; // Get username from navigation
  const sessionId = location.state?.sessionId; // Unique ID to force fresh questions 

  // Redirect if session invalid (neither active nor just completed)
  useEffect(() => {
    if (!interviewSession.isActive && !interviewSession.hasCompleted) {
      navigate('/start-interview', { replace: true });
    }
  }, [interviewSession.isActive, interviewSession.hasCompleted, navigate]);

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [completedQuestions, setCompletedQuestions] = useState({});
  const [verifyingQuestion, setVerifyingQuestion] = useState(null); // Track which question is being verified
  const [toast, setToast] = useState({ show: false, message: '', type: '' }); // success or error

  useEffect(() => {
    const controller = new AbortController();

    const fetchSession = async () => {
      try {
        setLoading(true);
        // Request interviewMode: true to get multiple questions
        const response = await api.fetchQuestionDescription({
             difficulty: difficulty || 'mixed', // Default to mixed
             targetCompany: company || 'google',
             interviewMode: true,
             count: 2, // Explicitly request 2 questions
             signal: controller.signal
        });

        if (response.success && response.data) {
           // If backend returns array in questions, or fallback to single question wrapped
           const fetchedQuestions = response.data.questions || (response.data.question ? [response.data.question] : []);
           setQuestions(fetchedQuestions);
           // Start timer when questions are loaded
           setIsTimerActive(true);
        } else {
           throw new Error("Failed to load interview session");
        }
      } catch (err) {
        if (err.name === 'AbortError') {
            console.log('Fetch aborted');
            return;
        }
        console.error('Error fetching session:', err);
        setError("Could not load interview session. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
            setLoading(false);
        }
      }
    };

    fetchSession();

    return () => {
        controller.abort();
    };
  }, [company, difficulty, sessionId]); // sessionId forces new fetch on each interview start

  // Timer Logic
  useEffect(() => {
    let interval;
    if (isTimerActive) {
      interval = setInterval(() => {
          setTimer(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerActive]);

  const formatTime = (seconds) => {
      const m = Math.floor(seconds / 60).toString().padStart(2, '0');
      const s = (seconds % 60).toString().padStart(2, '0');
      return `${m}:${s}`;
  };

  const handleExitConfirm = async () => {
    setIsExitModalOpen(false);
    
    // Calculate final results
    const solvedCount = Object.values(completedQuestions).filter(Boolean).length;
    const totalCount = questions.length || 2;
    
    // Simple scoring logic: 2/2 = 10, 1/2 = 5, 0 = 0
    let score = 0;
    if (solvedCount >= totalCount && totalCount > 0) score = 10;
    else if (solvedCount > 0) score = 5;

    const outcome = score === 10 ? "OFFERED" : "REJECTED";

    const questionsForResult = questions.map(q => ({
      title: q.title,
      difficulty: q.difficulty,
      url: q.url,
      questionId: q.questionId,
      topic: Array.isArray(q.topic) ? [...q.topic] : [],
      solved: !!completedQuestions[q._id]
    }));
    const payload = {
      company: company || 'All',
      questionsSolved: solvedCount,
      totalQuestions: totalCount,
      score,
      outcome,
      timeElapsed: timer,
      questions: questionsForResult
    };

    let interviewId = interviewIdFromUrl || null;
    try {
      if (interviewIdFromUrl) {
        await api.updateInterview(interviewIdFromUrl, payload);
      } else {
        const response = await api.addInterview(payload);
        interviewId = response?.data?._id || null;
      }
    } catch (error) {
      console.error('Failed to save interview history:', error);
    }

    endInterview();
    const resultState = {
      ...payload,
      questions: questions.map(q => ({
        _id: q._id,
        title: q.title,
        difficulty: q.difficulty,
        url: q.url,
        questionId: q.questionId,
        topic: Array.isArray(q.topic) ? [...q.topic] : [],
        solved: !!completedQuestions[q._id]
      })),
      interviewId
    };
    if (interviewId) {
      navigate(`/interview/${interviewId}/result`, { state: resultState });
    } else {
      navigate('/interview/result', { state: resultState });
    }
  };

  const showToast = (message, type) => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 5000);
  };

  const toggleQuestionCompletion = async (question) => {
    const qId = question._id;

    // If already completed, allow unchecking without verification
    if (completedQuestions[qId]) {
      setCompletedQuestions(prev => {
        const newState = { ...prev, [qId]: false };
        setIsTimerActive(true); // Reactivate timer
        return newState;
      });
      return;
    }

    // Extract titleSlug from LeetCode URL
    // URL format: https://leetcode.com/problems/two-sum/
    const urlMatch = question.url?.match(/leetcode\.com\/problems\/([^/]+)/);
    if (!urlMatch || !urlMatch[1]) {
      showToast('Invalid LeetCode URL format', 'error');
      return;
    }
    const titleSlug = urlMatch[1];

    // Mark as completed - now verify
    setVerifyingQuestion(qId);
    try {
      // Pass session username if available
      const response = await api.verifyQuestionCompletion(titleSlug, sessionLeetCodeUsername);
      
      if (response.success && response.data.verified) {
        // Verification successful
        setCompletedQuestions(prev => {
          const newState = { ...prev, [qId]: true };
          // Check if all questions are now completed
          const allCompleted = questions.every(q => newState[q._id]);
          if (allCompleted) {
            setIsTimerActive(false);
          }
          return newState;
        });
        showToast('✅ Submission verified successfully!', 'success');
        
        // Save to database - mark question as completed in QuestionStatus
        try {
          await api.toggleQuestionStatus(question.questionId, company);
        } catch (dbError) {
          // Don't block UI if database save fails
          console.error('Failed to save question status:', dbError);
        }
      } else {
        // Verification failed
        showToast(
          response.data?.message || 'Could not verify submission. Please ensure you\'ve submitted the solution on LeetCode.',
          'error'
        );
      }
    } catch (error) {
      console.error('Verification error:', error);
      showToast(
        error.message || 'Failed to verify submission. Please try again.',
        'error'
      );
    } finally {
      setVerifyingQuestion(null);
    }
  };

  const openLeetCode = (url) => {
    if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-slate-400 font-sans relative overflow-x-hidden">
      <ExitConfirmationModal 
        isOpen={isExitModalOpen} 
        onClose={() => setIsExitModalOpen(false)}
        onConfirm={handleExitConfirm}
      />

      {/* Background Ambience */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-[#fbbf24]/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Header */}
      <header className="h-24 flex items-center justify-between px-8 md:px-16 border-b border-white/5 bg-[#0a0a0a]/90 backdrop-blur-md sticky top-0 z-50 relative">
        {/* Left: Branding */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 flex items-center justify-center border border-white/10 rounded-lg bg-white/5">
            <span className="material-symbols-outlined text-[#fbbf24]">terminal</span>
          </div>
          <div>
             <h1 className="text-sm font-bold text-white uppercase tracking-widest leading-none">AimDSA</h1>
             <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Interview Mode</span>
          </div>
        </div>

        {/* Center: Prominent Timer */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">Session Timer</div>
            <div className="flex items-center gap-3 bg-white/5 px-6 py-2 rounded-full border border-white/5 shadow-2xl shadow-black/50">
                 <div className={`w-2 h-2 rounded-full ${isTimerActive ? 'bg-red-500 animate-pulse' : 'bg-slate-600'}`}></div>
                 <span className="text-2xl font-mono font-bold text-white tracking-widest shadow-black drop-shadow-lg">{formatTime(timer)}</span>
            </div>
        </div>
        
        {/* Right: Actions */}
        <button 
          onClick={() => setIsExitModalOpen(true)}
          className="group flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-all text-xs font-bold uppercase tracking-widest border border-red-500/20"
        >
          <span>End Session</span>
          <span className="material-symbols-outlined text-lg">logout</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 md:p-12 relative z-10">
        {loading ? (
             <div className="h-full flex flex-col items-center justify-center min-h-[50vh]">
                <div className="w-16 h-16 relative flex items-center justify-center mb-6">
                    <div className="absolute inset-0 rounded-full border border-white/10"></div>
                    <div className="absolute inset-0 rounded-full border-t border-l border-[#fbbf24] animate-spin"></div>
                    <span className="material-symbols-outlined text-2xl text-[#fbbf24] animate-pulse">data_object</span>
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500 animate-pulse">Preparing your session...</p>
             </div>
        ) : error ? (
             <div className="h-full flex flex-col items-center justify-center min-h-[50vh]">
                 <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
                    <span className="material-symbols-outlined text-red-500 text-2xl">error_outline</span>
                 </div>
                 <h2 className="text-white text-lg font-medium mb-2">Unable to load session</h2>
                 <p className="text-slate-500 text-sm mb-8">{error}</p>
                 <button 
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-slate-200 transition-colors rounded"
                 >
                    Try Again
                 </button>
             </div>
        ) : (
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-12">
                     <h2 className="text-2xl font-light text-white mb-2">Your Problem Set</h2>
                     <p className="text-slate-500 text-sm">Solve these problems within 45 minutes for optimal practice.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {questions.map((q, index) => (
                        <div key={index} className={`bg-[#111] border ${completedQuestions[q._id] ? 'border-green-500/30' : 'border-white/10'} rounded-2xl p-8 flex flex-col relative overflow-hidden group hover:border-white/20 transition-all duration-300`}>
                            {/* Decorative Top Line */}
                            <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent ${completedQuestions[q._id] ? 'via-green-500/50' : 'via-[#fbbf24]/50'} to-transparent opacity-50`}></div>
                            
                            {/* Header */}
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex flex-wrap gap-2">
                                     <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border ${
                                         q.difficulty === 'Hard' ? 'border-red-500/20 text-red-500 bg-red-500/5' :
                                         q.difficulty === 'Medium' ? 'border-[#fbbf24]/20 text-[#fbbf24] bg-[#fbbf24]/5' :
                                         'border-green-500/20 text-green-500 bg-green-500/5'
                                     }`}>
                                        {q.difficulty}
                                     </span>
                                     {company && (
                                         <span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border border-white/10 text-slate-300 bg-white/5">
                                             {company}
                                         </span>
                                     )}
                                </div>
                                <span className="text-[10px] font-mono text-slate-600">#{index + 1}</span>
                            </div>

                            {/* Title */}
                            <h3 className={`text-xl font-medium text-white mb-4 ${completedQuestions[q._id] ? 'line-through text-slate-500' : ''}`}>
                                {q.title}
                            </h3>
                            
                            <p className="text-slate-600 text-xs mb-8 flex-1 leading-relaxed">
                                {q.description || 'Focus on optimizing your solution for time and space complexity.'}
                            </p>

                            {/* Actions */}
                            <div className="space-y-3 mt-auto">
                                <button 
                                    onClick={() => openLeetCode(q.url)}
                                    className="w-full bg-white text-black py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-slate-200 transition-colors flex items-center justify-center gap-2 rounded-sm"
                                > 
                                    <span>Solve on LeetCode</span>
                                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                                </button>
                                
                                <button 
                                    onClick={() => toggleQuestionCompletion(q)}
                                    disabled={verifyingQuestion === q._id}
                                    className={`w-full py-3 text-[10px] font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 rounded-sm border ${
                                        completedQuestions[q._id] 
                                        ? 'bg-green-500/10 border-green-500/20 text-green-500 hover:bg-green-500/20' 
                                        : 'bg-transparent border-white/10 text-slate-400 hover:bg-white/5 hover:text-white'
                                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                    {verifyingQuestion === q._id ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                                            <span>Verifying...</span>
                                        </>
                                    ) : completedQuestions[q._id] ? (
                                        <>
                                            <span className="material-symbols-outlined text-sm">check_circle</span>
                                            <span>Completed</span>
                                        </>
                                    ) : (
                                        <span>Mark as Done</span>
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                    
                    {/* Fallback for empty state (shouldn't happen ideally) */}
                    {questions.length === 0 && (
                        <div className="col-span-2 text-center text-slate-500 py-12">
                            No questions found for this session.
                        </div>
                    )}
                </div>
            </div>
        )}
      </main>

      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed bottom-8 right-8 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border animate-in slide-in-from-bottom-4 duration-300 ${
          toast.type === 'success' 
            ? 'bg-green-500/10 border-green-500/20 text-green-500' 
            : 'bg-red-500/10 border-red-500/20 text-red-500'
        }`}>
          <span className="material-symbols-outlined text-2xl">
            {toast.type === 'success' ? 'check_circle' : 'error'}
          </span>
          <span className="text-sm font-medium">{toast.message}</span>
          <button 
            onClick={() => setToast({ show: false, message: '', type: '' })}
            className="ml-4 hover:opacity-70 transition-opacity"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default InterviewWorkspace;
