import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterview } from '../context/InterviewContext';
import { useUser } from '@clerk/clerk-react';
import api from '../services/api';
import LeetCodeUsernameModal from './LeetCodeUsernameModal';
import AppHeader from './AppHeader';

const StartInterview = () => {
  const navigate = useNavigate();
  const { startInterview } = useInterview();
  const { user: clerkUser } = useUser(); // Get Clerk user info
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [difficulty, setDifficulty] = useState('mixed');
  const [companySearch, setCompanySearch] = useState('');
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('custom');
  const [targetRole, setTargetRole] = useState('Software Development Engineer II');
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [showLeetCodeModal, setShowLeetCodeModal] = useState(false);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [sessionLeetCodeUsername, setSessionLeetCodeUsername] = useState(null); // Temporary session username

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'recommended') {
      setDifficulty('mixed');
    } else {
      setDifficulty('medium');
    }
  };

  // Popular picks with logos (using the ones from the example or placeholders)
  const popularCompanies = [
      { name: 'Google', count: '340+', logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBhaJJPWwtCjxsKGlTCy20gHzOjht3-swUaa_A7DWAKK2tU4TvAnmz-vlrj2RSMRTK5ShK4gX7gSgswpaSB760zyUlR6o1iuhITFJi2IzYPsnm5hBRmQfAvD243fHBxwvhbPma0A20ngWQ1VgSKmwJqAo72rZY8KIUdnkRQlB7-ggZN_JeMLDJ6T1rXEZtMe33sKdpRnloDVrAAGmzlXd1Rckqaq8aqibYo2Ki11wlLqopSV6b1CcKdSejqyPmPF8TuGFn-LJLzxEU' },
      { name: 'Meta', count: '215+', logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCfEHqVC68CaAJavE0GbBTYOdCXXhN-JAOcq99SQzvcGin074u1it-57kxKqdCnTRc1NYCsk-WYYCshPDaaY8JmUxGfPXqvao7lBxIVQhbc6WAdwm4wOQUyJE8yveoGLO7OY9EFvQ4ROX4iwlOSNZz952okHc59E7lImgSCxFDtB7PAm3QSu3vB99VHt3N8F31iAPd7CIcaK3RVzmrqBMd93THUJC3rr7aD1121RlAc9xmNQbpQ_BBHkJilUD5B3lHBDEB8Xv4_yVM' },
      { name: 'Amazon', count: '480+', logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuCm67ZfdnbQpQkSzKKj0ZkRkebwOlxduP4smjHAjzWEfd29hOfmnlt5nMOJ_7tBKeWgzTsA48PV0zzDIECi2zKWwSYV0ie3HOMjaxQcd8X5r5GAiEYMUWyISy-MNSWq6I3_iXvf3rVfHOJPri5y2FpXyzhJx_L6UhRSZtjlr_HsGj0yqKf0ns8KYpbCEWqVwzjFCHw2PpQEzAEPlAPpioo412W_ot08rpSVcJRm04dQlzWFEhj5MwR2N-gcfvTfkWuTCXQP-GKVs' },
      { name: 'Microsoft', count: '190+', logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDL7nzYytdLc43CG0K_kVHiuJUV-xCtAY_uNL3PtCkn9XBKaqPigG7Wq7BfL6R-6sh6hKP3pjFpzlufAFrGC17hQbuBYHJfpW3pj9kAaurr8Wt5GTFRDjepSyAKsdRfxCXkTcvhGZCnpjbRH6OiKiUneGsLcMDDj8LBkS6paPvJjFf723ij_mbh7Fi89oCmFNv9sfawjH4n0b89Gp8m6YYl7xAg7EU4dEPiYRKNMYC5DMiet2mIGIi84QM_vd6ZS6d8I2dZkdGMSAY' },
      { name: 'LinkedIn', count: '85+', logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD6nNcs7QzfQGvkOdLdqgZbbZKJWmzNSpbYmjvmL92rV1pzD0r2oGtbW8yaWxhls7cBkGEap3Rm-fYrXAnPiOf4zDVQ6pLdXx6hFme16l_Z9r7yu8h1eNwMseWiEQPuMxMsu0dMxDNc4w3OLX7skbTrQCS6iP2iFusSc8LGXDFfjy6mvWAC8RZkKXL7_ZYIB_BqGiX6-MUpUR67oZzb4vMVewnmR8UWlXb95By4VZhm1EWjm3a1SVYtaWwUjA9wHeMKpMsGu6oMmiI' },
      { name: 'Apple', count: '120+', logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAnNKY1FnzlZlThneFhTZhdD8II8CCmdCe5GdndF_UfehdZid0nGKvwRLv_xbQrM8PdEx5DKNTUMywT-q9UJfIcbLW1BR_kAjgGF8ZNxD8i7ce4ZE4sXQrcsNgWgwKvmqEYYoThBAYTX9gHSH8kHhpZMaePAZBFbOR_ZeRueFCkPIRJiyEMJRcR8x9zKPWSM7UBt3CUcXlWGwSDcZThIOStZc_cit8mjwWiJPvDLCnKfNmlpe14POBMzHdgvnEWWgLKyaaVmpvPRok' }
  ];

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

    // Fetch current user (supports both JWT auth and Clerk)
    const fetchUser = async () => {
      try {
        // Try JWT auth first
        const response = await api.getCurrentUser();
        if (response.data) {
          setCurrentUser(response.data);
          // If user has saved username, use it for session too
          if (response.data.leetcodeUsername) {
            setSessionLeetCodeUsername(response.data.leetcodeUsername);
          }
        }
      } catch (error) {
        // If JWT fails and user is logged in via Clerk, try to fetch by email
        if (clerkUser?.primaryEmailAddress?.emailAddress) {
          try {
            const emailResponse = await api.getUserByEmail(clerkUser.primaryEmailAddress.emailAddress);
            if (emailResponse.data) {
              setCurrentUser(emailResponse.data);
              if (emailResponse.data.leetcodeUsername) {
                setSessionLeetCodeUsername(emailResponse.data.leetcodeUsername);
              }
            }
          } catch (emailError) {
            console.error('Failed to fetch user by email', emailError);
          }
        }
      }
    };
    fetchUser();
  }, [clerkUser]);

  const handleStartInterview = async () => {
    // Check if we have username (either in session or DB)
    setIsCheckingUsername(true);
    try {
      const response = await api.getCurrentUser();
      if (response.data && !response.data.leetcodeUsername && !sessionLeetCodeUsername) {
        // No username at all, show modal
        setShowLeetCodeModal(true);
        setIsCheckingUsername(false);
        return;
      }
      // Username exists (either saved or session), proceed to interview
      proceedToInterview();
    } catch (error) {
      console.error('Error checking username:', error);
      // Proceed anyway
      proceedToInterview();
    }
    setIsCheckingUsername(false);
  };

  const handleLeetCodeUsernameSubmit = async (username, saveToProfile) => {
    // Always store in session
    setSessionLeetCodeUsername(username);
    
    if (saveToProfile) {
      try {
        await api.updateLeetCodeUsername(username);
      } catch (error) {
        console.error('Error saving username:', error);
        // Continue anyway with session-only username
      }
    }
    
    setShowLeetCodeModal(false);
    // Pass username directly to avoid async state issue
    proceedToInterview(username);
  };

  const proceedToInterview = async (leetcodeUsername = sessionLeetCodeUsername) => {
    startInterview(selectedCompany, difficulty);
    const state = {
      company: selectedCompany,
      difficulty: difficulty,
      leetcodeUsername: leetcodeUsername,
      sessionId: Date.now()
    };
    try {
      const response = await api.addInterview({
        company: selectedCompany || 'All',
        totalQuestions: 2,
        questionsSolved: 0,
        score: 0,
        outcome: 'REJECTED',
        timeElapsed: 0,
        questions: []
      });
      const interviewId = response?.data?._id;
      if (interviewId) {
        navigate(`/interview/${interviewId}`, { state: { ...state, interviewId } });
        return;
      }
    } catch (err) {
      console.error('Failed to create interview session:', err);
    }
    navigate('/interview', { state });
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col">
      <AppHeader />
      <div className="flex-1 flex flex-col items-center p-6 lg:p-12 relative overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(20,20,20,0.8)_0%,transparent_100%)] pointer-events-none"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

      <main className="w-full max-w-[1400px] flex flex-col gap-8 z-10">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
            <div className="space-y-2">
                <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">
                    Prepare for Success
                </h1>
                <p className="text-[#737373] text-lg">High-stakes DSA practice, tailored for you.</p>
            </div>
            <div className="p-1 bg-[#111111] border border-[#1f1f1f] rounded-full flex gap-1 w-fit">
                <button 
                    onClick={() => handleTabChange('recommended')}
                    className={`py-2.5 px-8 rounded-full text-sm font-bold transition-all ${activeTab === 'recommended' ? 'bg-white text-black shadow-lg shadow-white/20' : 'text-[#737373] hover:text-white'}`}
                >
                    Recommended
                </button>
                <button 
                    onClick={() => handleTabChange('custom')}
                    className={`py-2.5 px-8 rounded-full text-sm font-bold transition-all ${activeTab === 'custom' ? 'bg-white text-black shadow-lg shadow-white/20' : 'text-[#737373] hover:text-white'}`}
                >
                    Custom
                </button>
            </div>
        </header>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-7 flex flex-col gap-8">
                <section className="bg-[#141414]/40 backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-10 space-y-8 h-full">
                    {/* Search */}
                    <div className="space-y-4">
                        <label className="text-[10px] font-black tracking-[0.3em] uppercase text-[#737373]">Find Company Library</label>
                        <div className="relative group">
                            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-white transition-colors">search</span>
                            {/* Search Input with Autocomplete Logic */}
                             {/* Note: Simplified interaction for design match, functional */}
                             <div className="relative">
                                <input 
                                    className="w-full bg-black/40 border border-[#1f1f1f] focus:border-[#facc15] focus:ring-0 rounded-2xl py-4 pl-12 pr-8 text-base text-white placeholder:text-neutral-700 transition-all outline-none" 
                                    placeholder="Search for a company (e.g. Google, Meta...)" 
                                    type="text"
                                    value={companySearch}
                                    onChange={(e) => {
                                        setCompanySearch(e.target.value);
                                        setIsCompanyDropdownOpen(true);
                                    }}
                                    onFocus={() => setIsCompanyDropdownOpen(true)}
                                    // Removed onBlur timeout to avoid closing before click registers - relying on outside click logic would be better but this is simple enough for now if careful. 
                                    // Actually the timeout is needed for blur. Let's keep it simple or just rely on click-away handling if I had it. 
                                    // For now, I'll keep the timeout but ensure click handlers work.
                                    onBlur={() => setTimeout(() => setIsCompanyDropdownOpen(false), 200)}
                                />
                                {companySearch && (
                                     <button 
                                        onClick={() => { setCompanySearch(''); }}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                                     >
                                         <span className="material-symbols-outlined">close</span>
                                     </button>
                                )}
                             </div>

                             {/* Dropdown for search results */}
                             {companySearch && isCompanyDropdownOpen && (
                                <div className="absolute z-20 top-full left-0 right-0 mt-2 bg-[#111] border border-[#1f1f1f] rounded-xl overflow-hidden shadow-2xl max-h-60 overflow-y-auto">
                                    {companies
                                        .filter(c => c.toLowerCase().includes(companySearch.toLowerCase()))
                                        .map(company => (
                                            <div 
                                                key={company}
                                                className="px-6 py-3 hover:bg-white/5 cursor-pointer text-sm font-medium text-gray-300"
                                                onMouseDown={(e) => {
                                                    e.preventDefault(); // Prevent input blur to ensure click registers
                                                    setSelectedCompany(company);
                                                    setCompanySearch(''); // Clear search on select
                                                    setIsCompanyDropdownOpen(false); 
                                                }}
                                            >
                                                {company.charAt(0).toUpperCase() + company.slice(1)}
                                            </div>
                                        ))
                                    }
                                </div>
                             )}
                        </div>
                        {selectedCompany && (
                            <div className="mt-3 flex items-center justify-between p-3 bg-white/5 border border-[#facc15] rounded-xl text-sm font-bold text-white shadow-[0_0_10px_rgba(250,204,21,0.1)] animate-in fade-in slide-in-from-top-2">
                                <div className="flex items-center gap-3">
                                    <span className="material-symbols-outlined text-[#facc15]">check_circle</span>
                                    <span>{selectedCompany.charAt(0).toUpperCase() + selectedCompany.slice(1)}</span>
                                </div>
                                <button onClick={() => { setSelectedCompany(''); setCompanySearch(''); }} className="text-[#737373] hover:text-white transition-colors">
                                    <span className="material-symbols-outlined text-lg">close</span>
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Popular Picks */}
                    <div className="space-y-4">
                        <label className="text-[10px] font-black tracking-[0.3em] uppercase text-[#737373]">Popular Picks</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-3 gap-4">
                            {popularCompanies.map((c) => (
                                <button 
                                    key={c.name}
                                    onClick={() => { setSelectedCompany(c.name); setCompanySearch(''); }}
                                    className={`flex items-center gap-4 p-5 rounded-2xl transition-all group relative border
                                        ${selectedCompany.toLowerCase() === c.name.toLowerCase() 
                                            ? 'bg-white/10 border-[#facc15]' 
                                            : 'bg-[#141414]/40 hover:bg-white/5 border-white/5'}
                                    `}
                                >
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${selectedCompany.toLowerCase() === c.name.toLowerCase() ? 'bg-[#facc15] text-black shadow-[0_0_15px_rgba(250,204,21,0.4)]' : 'bg-white/5 text-neutral-400 group-hover:bg-white/10 group-hover:text-white'}`}>
                                        <span className="text-xl font-black">{c.name.charAt(0)}</span>
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-bold">{c.name}</p>
                                    </div>
                                    {selectedCompany.toLowerCase() === c.name.toLowerCase() && (
                                        <div className="absolute -top-2 -right-2 bg-[#facc15] text-black text-[9px] font-black px-2 py-0.5 rounded-sm">SELECTED</div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-5 flex flex-col gap-8">
                <section className="bg-[#141414]/40 backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-10 flex flex-col justify-between h-full space-y-10">
                    <div className="space-y-8">
                        {/* Target Role */}
                        <div className="space-y-4">
                            <label className="text-[10px] font-black tracking-[0.3em] uppercase text-[#737373]">Target Role</label>
                            <div className="relative group">
                                <button 
                                    onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                                    onBlur={() => setTimeout(() => setIsRoleDropdownOpen(false), 200)}
                                    className={`w-full bg-black/40 border border-[#1f1f1f] focus:border-[#facc15] focus:ring-1 focus:ring-[#facc15] rounded-2xl py-5 px-6 text-base text-white text-left outline-none transition-all hover:bg-white/5 flex items-center justify-between ${isRoleDropdownOpen ? 'border-[#facc15] ring-1 ring-[#facc15]' : ''}`}
                                >
                                    <span>{targetRole}</span>
                                    <span className={`material-symbols-outlined text-neutral-500 transition-transform ${isRoleDropdownOpen ? 'rotate-180' : ''}`}>unfold_more</span>
                                </button>
                                
                                {isRoleDropdownOpen && (
                                    <div className="absolute z-30 top-full left-0 right-0 mt-2 bg-[#111] border border-[#1f1f1f] rounded-xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                                        {[
                                            'SDE Intern',
                                            'Software Development Engineer II',
                                            'SDE I (Junior)',
                                            'Senior Software Engineer',
                                            'Fullstack Engineer'
                                        ].map((role) => (
                                            <div 
                                                key={role}
                                                onMouseDown={() => {
                                                    setTargetRole(role);
                                                    setIsRoleDropdownOpen(false);
                                                }}
                                                className={`px-6 py-4 cursor-pointer text-sm font-medium transition-colors ${targetRole === role ? 'bg-[#facc15] text-black font-bold' : 'text-gray-300 hover:bg-white/5 hover:text-white'}`}
                                            >
                                                {role}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Interview Difficulty */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-[10px] font-black tracking-[0.3em] uppercase text-[#737373]">Interview Difficulty</label>
                                {activeTab === 'recommended' && <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">lock</span> Standard</span>}
                            </div>
                            
                            {activeTab === 'recommended' ? (
                                <div className="p-4 rounded-xl border border-[#facc15]/30 bg-[#facc15]/5 flex items-center gap-4 animate-in fade-in zoom-in-95 duration-300">
                                    <div className="p-2 bg-[#facc15]/10 rounded-lg text-[#facc15]">
                                        <span className="material-symbols-outlined">tune</span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-white">Standard Assessment</p>
                                        <p className="text-xs text-[#737373] mt-0.5">1 Medium + 1 Hard Question</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-3 gap-3">
                                    {[
                                        { id: 'easy', color: 'text-[#22c55e]', border: 'border-[#22c55e]', shadow: 'shadow-[0_0_15px_rgba(34,197,94,0.2)]' },
                                        { id: 'medium', color: 'text-[#facc15]', border: 'border-[#facc15]', shadow: 'shadow-[0_0_15px_rgba(250,204,21,0.2)]' },
                                        { id: 'hard', color: 'text-[#ef4444]', border: 'border-[#ef4444]', shadow: 'shadow-[0_0_15px_rgba(239,68,68,0.2)]' }
                                    ].map((level) => (
                                        <button 
                                            key={level.id}
                                            onClick={() => setDifficulty(level.id)}
                                            className={`py-4 font-bold text-xs rounded-xl transition-all uppercase border
                                                ${difficulty === level.id 
                                                    ? `border-2 ${level.border} ${level.color} ${level.shadow} bg-white/5` 
                                                    : 'border-[#1f1f1f] text-[#737373] hover:border-white hover:text-white'}
                                            `}
                                        >
                                            {level.id}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Expectations */}
                        <div className="space-y-5 pt-4">
                            <label className="text-[10px] font-black tracking-[0.3em] uppercase text-[#737373]">Interview Expectations</label>
                            <div className="space-y-4">
                                <div className="flex items-start gap-4">
                                    <span className="material-symbols-outlined text-[#22c55e] text-xl">check_circle</span>
                                    <p className="text-sm text-neutral-300 font-medium leading-relaxed">Articulate your logic clearly while coding. Communication is a top priority.</p>
                                </div>
                                <div className="flex items-start gap-4">
                                    <span className="material-symbols-outlined text-[#22c55e] text-xl">check_circle</span>
                                    <p className="text-sm text-neutral-300 font-medium leading-relaxed">Follow-up questions will explore edge cases and optimization paths.</p>
                                </div>
                                <div className="flex items-start gap-4">
                                    <span className="material-symbols-outlined text-[#ef4444] text-xl">cancel</span>
                                    <p className="text-sm text-neutral-300 font-medium leading-relaxed">No hints or prompts are provided. You must derive the solution independently.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Start Button */}
                    <div className="space-y-4">
                        <button 
                            onClick={handleStartInterview}
                            disabled={isCheckingUsername}
                            className="w-full bg-white text-black font-black py-4 rounded-xl flex items-center justify-center gap-3 hover:bg-neutral-200 active:scale-[0.99] transition-all group shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isCheckingUsername ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
                                    <span className="text-lg">STARTING...</span>
                                </>
                            ) : (
                                <>
                                    <span className="text-lg">START INTERVIEW</span>
                                    <span className="material-symbols-outlined font-bold group-hover:translate-x-2 transition-transform">arrow_right_alt</span>
                                </>
                            )}
                        </button>
                        <div className="flex items-center justify-center gap-3">
                            <div className="h-px w-8 bg-[#1f1f1f]"></div>
                            <p className="text-[10px] text-[#737373] font-bold uppercase tracking-widest">~45 Minute Session</p>
                            <div className="h-px w-8 bg-[#1f1f1f]"></div>
                        </div>
                    </div>
                </section>
            </div>
        </div>

      </main>
      </div>

      {/* LeetCode Username Modal */}
      <LeetCodeUsernameModal 
        isOpen={showLeetCodeModal}
        onClose={() => setShowLeetCodeModal(false)}
        onSubmit={handleLeetCodeUsernameSubmit}
        isLoading={false}
      />
    </div>
  );
};

export default StartInterview;
