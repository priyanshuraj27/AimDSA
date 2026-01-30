import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const StartInterview = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await api.getAllCompanies();
        if (response.data) {
          setCompanies(response.data.sort());
        }
      } catch (error) {
        console.error('Failed to fetch companies', error);
      }
    };
    fetchCompanies();
  }, []);

  const handleStartInterview = async () => {
    // Logic to start interview - potentially picking a random question
    // For now, logging the selection or navigating if a specific flow is desired
    console.log('Starting interview for', selectedCompany || 'General', difficulty);
    
    // If we want to pick a question immediately:
    /*
    try {
        setLoading(true);
        // Assuming there is an endpoint or logic to pick a question
        // const q = await api.pickQuestion({ company: selectedCompany, difficulty });
        // window.location.href = q.url; 
    } catch (e) { ... }
    */
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-12 min-h-screen bg-[#F9FAFB] dark:bg-[#0B0B0B] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="max-w-[600px] w-full flex flex-col items-center">
        {/* Headline & Body Text */}
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Start DSA Interview</h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg">One problem. Real interview. Honest feedback.</p>
        </div>

        {/* Setup Form Card */}
        <div className="w-full bg-white dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 p-8 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none backdrop-blur-sm">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Target Company Dropdown */}
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide text-xs">Target Company</label>
              <div className="relative">
                <select 
                  value={selectedCompany}
                  onChange={(e) => setSelectedCompany(e.target.value)}
                  className="w-full h-12 px-4 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg appearance-none focus:ring-2 focus:ring-[#FBBF24]/50 focus:border-[#FBBF24] transition-all outline-none text-slate-900 dark:text-slate-100 font-medium"
                >
                  <option value="">General Tech Interview</option>
                  {companies.map((company) => (
                    <option key={company} value={company}>
                      {company.charAt(0).toUpperCase() + company.slice(1)}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <span className="material-icons-outlined">expand_more</span>
                </div>
              </div>
            </div>

            {/* Target Role Dropdown (Mockup) */}
            <div>
               <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide text-xs">Target Role</label>
               <div className="relative">
                 <select 
                   className="w-full h-12 px-4 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg appearance-none focus:ring-2 focus:ring-[#FBBF24]/50 focus:border-[#FBBF24] transition-all outline-none text-slate-900 dark:text-slate-100 font-medium"
                 >
                   <option>SDE I</option>
                   <option>SDE II</option>
                   <option>SDE Intern</option>
                   <option>Frontend Engineer</option>
                   <option>Backend Engineer</option>
                   <option>Full Stack Developer</option>
                 </select>
                 <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                   <span className="material-icons-outlined">expand_more</span>
                 </div>
               </div>
            </div>
          </div>

          {/* Difficulty Segmented Control */}
          <div className="mb-8">
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide text-xs">Interview Difficulty</label>
            <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-zinc-950 p-1.5 rounded-xl border border-slate-200 dark:border-zinc-800">
              {['easy', 'medium', 'hard'].map((level) => (
                <div key={level} className="relative">
                  <input 
                    className="sr-only peer" 
                    id={level} 
                    name="difficulty" 
                    type="radio" 
                    value={level}
                    checked={difficulty === level}
                    onChange={() => setDifficulty(level)}
                  />
                  <label 
                    htmlFor={level}
                    className={`flex items-center justify-center h-10 rounded-lg cursor-pointer text-sm font-bold transition-all border
                      ${difficulty === level ? 'shadow-sm translate-y-[-1px]' : 'border-transparent hover:bg-white/50 dark:hover:bg-zinc-800 text-slate-500 dark:text-slate-400'}
                      ${difficulty === level && level === 'easy' ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20' : ''}
                      ${difficulty === level && level === 'medium' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-500 border-yellow-500/20' : ''}
                      ${difficulty === level && level === 'hard' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20' : ''}
                    `}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Expectation Setting Box */}
          <div className="bg-slate-50 dark:bg-zinc-900/50 rounded-xl p-6 mb-8 border border-slate-200 dark:border-zinc-800">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Interview Expectations</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                <span className="material-icons-outlined text-[#FBBF24] text-xl">check_circle</span>
                <span className="leading-relaxed">Explain your thinking clearly out loud. Communication is key.</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                <span className="material-icons-outlined text-[#FBBF24] text-xl">check_circle</span>
                <span className="leading-relaxed">Expect clear follow-up questions to test depth of knowledge.</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                <span className="material-icons-outlined text-rose-500 text-xl">cancel</span>
                <span className="leading-relaxed">No solution hints will be provided initially. Think independently.</span>
              </li>
            </ul>
          </div>

          {/* Primary CTA Button */}
          <button 
            onClick={handleStartInterview}
            className="w-full bg-[#FBBF24] text-slate-900 font-bold text-lg py-3.5 rounded-lg shadow-lg shadow-[#FBBF24]/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            Start Interview
            <span className="material-icons-outlined">arrow_forward</span>
          </button>
        </div>

        <p className="mt-8 text-slate-500 dark:text-slate-500 text-sm font-medium">Estimated duration: ~45 minutes</p>
      </div>
    </div>
  );
};

export default StartInterview;
