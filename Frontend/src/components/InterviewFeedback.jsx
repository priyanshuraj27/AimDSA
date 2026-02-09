import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterview } from '../context/InterviewContext';

const InterviewFeedback = () => {
  const navigate = useNavigate();
  const { interviewSession, resetInterview } = useInterview();

  // Redirect if feedback is accessed without completing an interview
  useEffect(() => {
    if (!interviewSession.hasCompleted) {
      navigate('/start-interview', { replace: true });
    }
  }, [interviewSession.hasCompleted, navigate]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-12 min-h-screen bg-[#0a0a0a] text-slate-400 font-sans">
      <div className="max-w-[900px] w-full flex flex-col items-center animate-slide-up">
        
        {/* Headline */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4 opacity-50">
            <span className="material-symbols-outlined text-4xl">analytics</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-light text-white mb-4 tracking-tight">
            Interview <span className="font-semibold text-[#fbbf24]">Analysis</span>
          </h1>
          <p className="text-slate-500 uppercase tracking-widest text-xs font-bold">Performance Summary</p>
        </div>

        {/* Main Card */}
        <div className="w-full bg-[#141414] border border-white/5 p-8 md:p-12 rounded-2xl relative overflow-hidden">
          {/* Decorative background blur */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#fbbf24]/5 blur-[100px] rounded-full pointer-events-none"></div>

          {/* Top Section: Score & High Level */}
          <div className="flex flex-col md:flex-row items-center gap-12 mb-16 border-b border-white/5 pb-12">
            
            {/* Score Circle */}
            <div className="relative flex items-center justify-center w-48 h-48 shrink-0">
               <svg className="w-full h-full transform -rotate-90">
                 <circle cx="96" cy="96" r="88" strokeWidth="2" stroke="#27272a" fill="transparent" />
                 <circle cx="96" cy="96" r="88" strokeWidth="2" stroke="#fbbf24" fill="transparent" strokeDasharray="552" strokeDashoffset="82" strokeLinecap="round" className="drop-shadow-[0_0_10px_rgba(251,191,36,0.3)]" />
               </svg>
               <div className="absolute flex flex-col items-center">
                 <span className="text-6xl font-bold text-white tracking-tight">85</span>
                 <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-2">Score</span>
               </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8 w-full">
               {[
                  { label: "Problem Solving", value: "Strong", icon: "psychology", color: "text-emerald-500" },
                  { label: "Code Quality", value: "Needs Work", icon: "code", color: "text-amber-500" },
                  { label: "Communication", value: "Excellent", icon: "record_voice_over", color: "text-[#fbbf24]" },
                  { label: "Optimization", value: "Good", icon: "timer", color: "text-emerald-500" }
               ].map((metric, i) => (
                 <div key={i} className="flex items-start gap-4">
                    <div className="p-2 rounded bg-white/5 text-slate-400 border border-white/5">
                       <span className="material-symbols-outlined text-xl">{metric.icon}</span>
                    </div>
                    <div>
                       <h4 className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-1">{metric.label}</h4>
                       <p className={`text-sm font-bold ${metric.color}`}>{metric.value}</p>
                    </div>
                 </div>
               ))}
            </div>
          </div>

          {/* Detailed Feedback List */}
          <div className="grid md:grid-cols-2 gap-12 mb-16">
            <div>
              <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-white mb-6">
                <span className="material-symbols-outlined text-emerald-500 text-lg">thumb_up</span> Strengths
              </h3>
              <ul className="space-y-4">
                {[
                  "Identified recursive pattern immediately.",
                  "Correctly analyzed O(N) Time Complexity.",
                  "Handled negative node values edge case."
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-400 leading-relaxed group font-medium">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 mt-2 group-hover:scale-150 transition-transform"></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-white mb-6">
                 <span className="material-symbols-outlined text-amber-500 text-lg">construction</span> Improvements
              </h3>
              <ul className="space-y-4">
                {[
                  "Improve variable naming (currNode vs c).",
                  "Fix initial edge case for null root input.",
                  "Modularize standard helper functions."
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-400 leading-relaxed group font-medium">
                    <span className="w-1 h-1 rounded-full bg-amber-500 mt-2 group-hover:scale-150 transition-transform"></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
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
