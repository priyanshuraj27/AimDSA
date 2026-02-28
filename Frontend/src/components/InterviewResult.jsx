import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useInterview } from '../context/InterviewContext';
import AppHeader from './AppHeader';
import api from '../services/api';

const InterviewResult = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const { interviewSession, resetInterview } = useInterview();
  const [result, setResult] = useState(location.state || null);
  const [loading, setLoading] = useState(!!id && !location.state);

  // When opened via /interview/:id/result with no state, fetch by id
  useEffect(() => {
    if (!id || location.state) {
      if (!result && location.state) setResult(location.state);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getInterview(id);
        const interview = res?.data;
        if (cancelled || !interview) return;
        setResult({
          score: interview.score,
          outcome: interview.outcome,
          questionsSolved: interview.questionsSolved,
          totalQuestions: interview.totalQuestions,
          company: interview.company,
          questions: interview.questions || [],
          timeElapsed: interview.timeElapsed,
          interviewId: interview._id
        });
      } catch {
        if (!cancelled) navigate('/start-interview', { replace: true });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id, location.state, navigate]);

  const displayResult = result || {
    score: 0,
    outcome: 'REJECTED',
    questionsSolved: 0,
    totalQuestions: 2,
    company: 'All'
  };

  // Redirect if accessed directly with no id and no state
  useEffect(() => {
    if (loading) return;
    if (!interviewSession.hasCompleted && !result && !id) {
      navigate('/start-interview', { replace: true });
    }
  }, [interviewSession.hasCompleted, result, id, loading, navigate]);

  const handleBackToDashboard = () => {
    resetInterview();
    navigate('/');
  };

  const handleStartNew = () => {
    resetInterview();
    navigate('/start-interview');
  };

  const isOffered = displayResult.outcome === 'OFFERED';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0a] flex items-center justify-center">
        <AppHeader />
        <p className="text-slate-500">Loading result…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 transition-colors duration-200 font-sans">
      <AppHeader />
      
      <main className="max-w-4xl mx-auto px-6 py-20">
        <div className="bg-white dark:bg-[#111] border border-slate-200 dark:border-[#1f1f1f] rounded-3xl overflow-hidden shadow-2xl relative">
          
          {/* Header Section */}
          <div className={`h-2 bg-gradient-to-r ${isOffered ? 'from-emerald-500 to-teal-500' : 'from-slate-700 to-slate-900'}`}></div>
          
          <div className="p-8 md:p-16 text-center">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8 border-2 ${isOffered ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-slate-500/10 border-slate-500/20 text-slate-400'}`}>
              <span className="material-symbols-outlined text-4xl">
                {isOffered ? 'verified' : 'cancel'}
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
              Interview <span className={isOffered ? 'text-emerald-500' : 'text-slate-500'}>Result</span>
            </h1>
            
            <p className="text-slate-500 uppercase tracking-[0.2em] text-xs font-bold mb-12">Performance analysis for {displayResult.company}</p>

            {/* Score Display */}
            <div className="flex flex-col items-center justify-center mb-16">
              <div className="text-8xl font-black tracking-tighter mb-2">
                {displayResult.score}<span className="text-slate-800 text-4xl">/10</span>
              </div>
              <div className={`px-4 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border ${isOffered ? 'border-emerald-500/20 text-emerald-500 bg-emerald-500/5' : 'border-slate-500/20 text-slate-400 bg-slate-500/5'}`}>
                {displayResult.outcome}
              </div>
            </div>

            {/* Sub Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
              <div className="bg-slate-50 dark:bg-white/[0.02] p-6 rounded-2xl border border-slate-100 dark:border-[#1f1f1f]">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Challenge Status</p>
                <h4 className="text-lg font-bold">{displayResult.questionsSolved} of {displayResult.totalQuestions} Solved</h4>
              </div>
              <div className="bg-slate-50 dark:bg-white/[0.02] p-6 rounded-2xl border border-slate-100 dark:border-[#1f1f1f]">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Verdict</p>
                <h4 className={`text-lg font-bold ${isOffered ? 'text-emerald-500' : 'text-slate-400'}`}>
                    {isOffered ? 'Strong Candidate' : 'Focus on Basics'}
                </h4>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center flex-wrap">
              <button
                onClick={() => {
                  const feedbackId = displayResult.interviewId || id;
                  const path = feedbackId ? `/interview/${feedbackId}/feedback` : '/interview/feedback';
                  navigate(path, { state: result || location.state });
                }}
                className="px-10 py-4 border border-[#fbbf24]/30 text-[#fbbf24] hover:bg-[#fbbf24]/10 rounded-xl font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">analytics</span>
                See detailed analysis
              </button>
              <button 
                onClick={handleStartNew}
                className="px-10 py-4 bg-slate-900 dark:bg-white text-white dark:text-black rounded-xl font-bold text-xs uppercase tracking-widest hover:scale-[1.02] transition-transform"
              >
                Try Another One
              </button>
              <button 
                onClick={handleBackToDashboard}
                className="px-10 py-4 border border-slate-200 dark:border-[#1f1f1f] text-slate-500 hover:text-white hover:border-white transition-all rounded-xl font-bold text-xs uppercase tracking-widest"
              >
                Back to Dashboard
              </button>
            </div>
          </div>

          {/* Decorative Corner Element */}
          <div className="absolute bottom-0 right-0 p-8 opacity-5">
            <span className="material-symbols-outlined text-9xl">analytics</span>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InterviewResult;
