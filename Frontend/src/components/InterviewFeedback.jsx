import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useInterview } from '../context/InterviewContext';
import AppHeader from './AppHeader';
import api from '../services/api';

const formatTime = (seconds) => {
  if (seconds == null || seconds < 0) return '—';
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

const InterviewFeedback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const { interviewSession, resetInterview } = useInterview();
  const [data, setData] = useState(location.state || null);
  const [loading, setLoading] = useState(!!id && !location.state);

  // When URL has :id and no state, fetch interview by id
  useEffect(() => {
    if (!id) {
      setData(location.state || null);
      setLoading(false);
      return;
    }
    if (location.state && location.state.questions?.length > 0) {
      setData(location.state);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getInterview(id);
        const interview = res?.data;
        if (cancelled || !interview) return;
        setData({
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

  const score = data?.score ?? 0;
  const outcome = data?.outcome ?? 'REJECTED';
  const questionsSolved = data?.questionsSolved ?? 0;
  const totalQuestions = data?.totalQuestions ?? 0;
  const company = data?.company ?? 'All';
  const questions = Array.isArray(data?.questions) ? data.questions : [];
  const timeElapsed = data?.timeElapsed ?? 0;

  const solvedQuestions = questions.filter(q => q.solved);
  const unsolvedQuestions = questions.filter(q => !q.solved);
  const scorePercent = totalQuestions > 0 ? Math.round((score / 10) * 100) : 0;
  const circleCircumference = 552;
  const circleOffset = circleCircumference - (scorePercent / 100) * circleCircumference;

  useEffect(() => {
    if (loading) return;
    const hasResultData = data && (data.score != null || data.questionsSolved != null);
    if (!interviewSession.hasCompleted && !hasResultData && !id) {
      navigate('/start-interview', { replace: true });
    }
  }, [interviewSession.hasCompleted, data, id, loading, navigate]);

  const getVerdict = () => {
    if (outcome === 'OFFERED') return { text: 'Strong Candidate', color: 'text-emerald-500' };
    if (questionsSolved > 0) return { text: 'Needs Practice', color: 'text-amber-500' };
    return { text: 'Focus on Basics', color: 'text-slate-400' };
  };

  const getProblemSolvingValue = () => {
    if (totalQuestions === 0) return { value: '—', color: 'text-slate-400' };
    if (questionsSolved >= totalQuestions) return { value: 'Strong', color: 'text-emerald-500' };
    if (questionsSolved > 0) return { value: 'Partial', color: 'text-amber-500' };
    return { value: 'Needs Work', color: 'text-rose-500' };
  };

  const verdict = getVerdict();
  const problemSolving = getProblemSolvingValue();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-slate-400">
        <AppHeader />
        <p className="text-slate-500">Loading feedback…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-400 font-sans">
      <AppHeader />
      <div className="flex flex-col items-center px-4 py-12 max-w-[900px] mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-light text-white mb-4 tracking-tight">
            Interview Analysis
          </h1>
          <p className="text-slate-500 uppercase tracking-widest text-xs font-bold">
            Performance summary for {company}
          </p>
        </div>

        <div className="w-full bg-[#141414] border border-white/5 p-8 md:p-12 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#fbbf24]/5 blur-[100px] rounded-full pointer-events-none" />

          <div className="flex flex-col md:flex-row items-center gap-12 mb-16 border-b border-white/5 pb-12">
            <div className="relative flex items-center justify-center w-48 h-48 shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 192 192">
                <circle cx="96" cy="96" r="88" strokeWidth="2" stroke="#27272a" fill="transparent" />
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  strokeWidth="2"
                  stroke="#fbbf24"
                  fill="transparent"
                  strokeDasharray={circleCircumference}
                  strokeDashoffset={circleOffset}
                  strokeLinecap="round"
                  className="drop-shadow-[0_0_10px_rgba(251,191,36,0.3)] transition-all duration-500"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-6xl font-bold text-white tracking-tight">{score}</span>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-2">/ 10</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8 w-full">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded bg-white/5 text-slate-400 border border-white/5">
                  <span className="material-symbols-outlined text-xl">psychology</span>
                </div>
                <div>
                  <h4 className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-1">Problem Solving</h4>
                  <p className={`text-sm font-bold ${problemSolving.color}`}>{problemSolving.value}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-2 rounded bg-white/5 text-slate-400 border border-white/5">
                  <span className="material-symbols-outlined text-xl">task_alt</span>
                </div>
                <div>
                  <h4 className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-1">Completion</h4>
                  <p className="text-sm font-bold text-white">{questionsSolved} of {totalQuestions} solved</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-2 rounded bg-white/5 text-slate-400 border border-white/5">
                  <span className="material-symbols-outlined text-xl">timer</span>
                </div>
                <div>
                  <h4 className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-1">Time</h4>
                  <p className="text-sm font-bold text-white">{formatTime(timeElapsed)}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-2 rounded bg-white/5 text-slate-400 border border-white/5">
                  <span className="material-symbols-outlined text-xl">verified</span>
                </div>
                <div>
                  <h4 className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-1">Verdict</h4>
                  <p className={`text-sm font-bold ${verdict.color}`}>{verdict.text}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-12 mb-16">
            <div>
              <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-white mb-6">
                <span className="material-symbols-outlined text-emerald-500 text-lg">thumb_up</span> Strengths
              </h3>
              <ul className="space-y-4">
                {questionsSolved > 0 && (
                  <li className="flex items-start gap-3 text-sm text-slate-400 leading-relaxed font-medium">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 mt-2 shrink-0" />
                    Solved {questionsSolved} of {totalQuestions} question{totalQuestions !== 1 ? 's' : ''}.
                  </li>
                )}
                {solvedQuestions.map((q, i) => (
                  <li key={q._id || i} className="flex items-start gap-3 text-sm text-slate-400 leading-relaxed font-medium">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 mt-2 shrink-0" />
                    <span>
                      Solved: {q.title}{q.difficulty ? ` (${q.difficulty})` : ''}
                      {q.topic?.length > 0 && (
                        <span className="text-slate-500"> — {q.topic.join(', ')}</span>
                      )}
                      .
                    </span>
                  </li>
                ))}
                {solvedQuestions.length === 0 && questions.length === 0 && (
                  <li className="text-sm text-slate-500">No session data available.</li>
                )}
                {solvedQuestions.length === 0 && questions.length > 0 && (
                  <li className="text-sm text-slate-500">No questions solved this session.</li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-white mb-6">
                <span className="material-symbols-outlined text-amber-500 text-lg">construction</span> Improvements
              </h3>
              <div className="space-y-3 text-sm text-slate-400">
                {unsolvedQuestions.length > 0 && (
                  <>
                    <p className="leading-relaxed">
                      <span className="text-slate-500 font-medium">Focus on topics: </span>
                      <span className="text-white font-medium">
                        {[...new Set(unsolvedQuestions.flatMap(q => (Array.isArray(q.topic) ? q.topic : [])))].filter(Boolean).join(', ') || '—'}
                      </span>
                    </p>
                    <p className="leading-relaxed flex flex-wrap items-baseline gap-x-1 gap-y-1">
                      <span className="text-slate-500 font-medium shrink-0">Questions to review: </span>
                      {unsolvedQuestions.map((q, i) => (
                        <span key={q._id || i} className="inline-flex items-center gap-1">
                          {i > 0 && <span className="text-slate-500">, </span>}
                          {q.url ? (
                            <a
                              href={q.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-amber-500 hover:text-[#fbbf24] hover:underline"
                            >
                              {q.title}{q.difficulty ? ` (${q.difficulty})` : ''}
                            </a>
                          ) : (
                            <span className="text-slate-400">{q.title}{q.difficulty ? ` (${q.difficulty})` : ''}</span>
                          )}
                        </span>
                      ))}
                    </p>
                  </>
                )}
                {unsolvedQuestions.length === 0 && questions.length > 0 && (
                  <p className="text-emerald-500/80">All questions in this session were solved.</p>
                )}
                {unsolvedQuestions.length === 0 && questions.length === 0 && (
                  <p className="text-slate-500">No session data available.</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 border-t border-white/5 pt-12">
            <button
              onClick={() => {
                resetInterview();
                navigate('/start-interview');
              }}
              className="text-[11px] font-bold uppercase tracking-widest text-[#fbbf24] hover:text-white border border-[#fbbf24]/20 hover:border-[#fbbf24] hover:bg-[#fbbf24]/10 rounded px-8 py-4 transition-all flex items-center gap-3"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              Start New Interview
            </button>
            <button
              onClick={() => {
                resetInterview();
                navigate('/');
              }}
              className="text-[11px] font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors flex items-center gap-3 px-8 py-4"
            >
              <span className="material-symbols-outlined text-lg">dashboard</span>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewFeedback;
