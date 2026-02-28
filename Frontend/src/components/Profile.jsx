import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import AppHeader from './AppHeader';
import api from '../services/api';

const Profile = () => {
  const { username } = useParams();
  const { user, logout } = useAuth();
  const [isDark, setIsDark] = useState(() => typeof document !== 'undefined' && document.documentElement.classList.contains('dark'));

  const toggleDark = () => {
    document.documentElement.classList.toggle('dark');
    setIsDark(prev => !prev);
  };

  const handleLogout = async () => {
    await logout();
  };

  const [activePlans, setActivePlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [activityLog, setActivityLog] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [backendUser, setBackendUser] = useState(null);
  const [editingLeetcode, setEditingLeetcode] = useState(false);
  const [leetcodeInput, setLeetcodeInput] = useState('');
  const [leetcodeSaving, setLeetcodeSaving] = useState(false);
  const [leetcodeError, setLeetcodeError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoadingPlans(true);
      setLoadingActivity(true);
      setLoadingHistory(true);
      try {
        const [currentUserRes, customPlansRes, activityRes, interviewsRes] = await Promise.all([
          api.getCurrentUser(),
          api.getAllPlans(),
          api.getActivityLog(),
          api.getInterviews()
        ]);

        if (currentUserRes?.data) setBackendUser(currentUserRes.data);

        const userPlans = (customPlansRes.data || []).map(plan => ({
          id: plan._id,
          title: plan.title,
          subtitle: plan.description || 'Custom Strategy',
          current: plan.completedTargets || 0,
          total: plan.totalTargets || 0,
          progress: plan.totalTargets > 0 ? Math.round((plan.completedTargets / plan.totalTargets) * 100) : 0,
          type: 'custom',
          link: `/plan/${plan.slug || plan._id}`
        }));

        setActivePlans(userPlans.sort((a, b) => b.progress - a.progress));
        setActivityLog(activityRes.data || []);
        setInterviewHistory(interviewsRes.data || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoadingPlans(false);
        setLoadingActivity(false);
        setLoadingHistory(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleLeetcodeSave = async () => {
    const value = (leetcodeInput || '').trim();
    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!value) {
      setLeetcodeError('LeetCode username is required');
      return;
    }
    if (!usernameRegex.test(value)) {
      setLeetcodeError('Username can only contain letters, numbers, hyphens, and underscores');
      return;
    }
    setLeetcodeError('');
    setLeetcodeSaving(true);
    try {
      // Verify LeetCode user exists and has AIMDSA in bio (same as Start Interview)
      const profileRes = await api.getLeetCodeProfile(value);
      if (!profileRes.success) {
        setLeetcodeError('LeetCode user not found. Please check your username.');
        setLeetcodeSaving(false);
        return;
      }
      const bio = profileRes.data?.profile?.aboutMe || '';
      if (!bio.toLowerCase().includes('aimdsa')) {
        setLeetcodeError('Please add "AIMDSA" to your LeetCode bio to verify ownership. Go to leetcode.com → Profile → Edit Profile → Readme');
        setLeetcodeSaving(false);
        return;
      }
      const res = await api.updateLeetcodeUsername(value);
      if (res?.data) setBackendUser(res.data);
      setEditingLeetcode(false);
      setLeetcodeInput('');
    } catch (err) {
      setLeetcodeError(err.message || 'Failed to verify or update. Please try again.');
    } finally {
      setLeetcodeSaving(false);
    }
  };

  const startEditLeetcode = () => {
    setLeetcodeInput(backendUser?.leetcodeUsername || '');
    setLeetcodeError('');
    setEditingLeetcode(true);
  };

  const cancelEditLeetcode = () => {
    setEditingLeetcode(false);
    setLeetcodeInput('');
    setLeetcodeError('');
  };

  // Skill score (0–100): blend of interview performance and plan/sheet progress
  const skillScore = (() => {
    const interviewScores = (interviewHistory || []).map(i => i.score ?? 0).filter(n => typeof n === 'number');
    const avgInterview = interviewScores.length > 0
      ? (interviewScores.reduce((a, b) => a + b, 0) / interviewScores.length) * 10
      : null;
    const progressValues = (activePlans || []).map(p => p.progress ?? 0).filter(n => typeof n === 'number');
    const avgProgress = progressValues.length > 0
      ? progressValues.reduce((a, b) => a + b, 0) / progressValues.length
      : null;
    if (avgInterview != null && avgProgress != null) {
      return Math.round(0.5 * avgInterview + 0.5 * avgProgress);
    }
    if (avgInterview != null) return Math.round(avgInterview);
    if (avgProgress != null) return Math.round(avgProgress);
    return 0;
  })();

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 transition-colors duration-200 font-sans">
      <AppHeader />
      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left sidebar */}
          <div className="lg:col-span-3 space-y-6">
            {/* Profile card */}
            <div className="bg-white dark:bg-[#121212] p-6 border border-slate-200 dark:border-[#1f1f1f] rounded-xl">
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-2xl overflow-hidden mb-4 border border-slate-100 dark:border-[#1f1f1f] shadow-xl">
                  {user?.imageUrl ? (
                    <img alt={user?.username || 'Profile'} className="w-full h-full object-cover" src={user.imageUrl} />
                  ) : (
                    <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-3xl font-bold text-slate-500 dark:text-slate-400">
                      {user?.username?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                </div>
                <h1 className="text-xl font-bold mb-1 text-slate-900 dark:text-white">
                  {user?.fullName || user?.username || 'User'}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-[10px] mb-6 uppercase tracking-[0.2em]">Interview Prep</p>
                <div className="w-full p-3 bg-slate-50 dark:bg-[#0a0a0a]/50 rounded-lg border border-slate-100 dark:border-[#1f1f1f]">
                  <span className="block text-xl font-bold text-white">{skillScore}</span>
                  <span className="text-[9px] uppercase font-semibold text-slate-500 tracking-wider">Skill Score</span>
                </div>
                <div className="w-full mt-4 pt-4 border-t border-slate-100 dark:border-[#1f1f1f]">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[9px] uppercase font-semibold text-slate-500 tracking-wider">LeetCode ID</span>
                    {!editingLeetcode ? (
                      <button
                        type="button"
                        onClick={startEditLeetcode}
                        className="text-[9px] uppercase font-bold text-white hover:underline"
                      >
                        Change
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={handleLeetcodeSave} disabled={leetcodeSaving} className="text-[9px] uppercase font-bold text-white hover:underline disabled:opacity-50">Save</button>
                        <span className="text-slate-600">|</span>
                        <button type="button" onClick={cancelEditLeetcode} disabled={leetcodeSaving} className="text-[9px] uppercase font-bold text-slate-400 hover:text-white disabled:opacity-50">Cancel</button>
                      </div>
                    )}
                  </div>
                  {editingLeetcode ? (
                    <div>
                      <input
                        type="text"
                        value={leetcodeInput}
                        onChange={(e) => setLeetcodeInput(e.target.value)}
                        placeholder="e.g. john_doe"
                        className="w-full bg-[#0a0a0a] border border-white/10 px-3 py-2 text-sm text-white placeholder-slate-500 rounded focus:ring-1 focus:ring-[#FBBF24] focus:border-[#FBBF24] outline-none"
                        autoFocus
                      />
                      <p className="mt-2 text-[9px] text-slate-500">
                        Add <span className="font-mono font-bold text-[#FBBF24]">AIMDSA</span> to your LeetCode bio (Profile → Edit Profile → Readme) to verify.
                      </p>
                      {leetcodeError && <p className="mt-1 text-[10px] text-red-400">{leetcodeError}</p>}
                    </div>
                  ) : (
                    <p className="text-sm font-medium text-slate-200 truncate">
                      {backendUser?.leetcodeUsername ? (
                        <a href={`https://leetcode.com/u/${backendUser.leetcodeUsername}/`} target="_blank" rel="noopener noreferrer" className="text-[#FBBF24] hover:underline">
                          {backendUser.leetcodeUsername}
                        </a>
                      ) : (
                        <span className="text-slate-500">Not set</span>
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Access */}
            <div className="bg-white dark:bg-[#121212] p-6 border border-slate-200 dark:border-[#1f1f1f] rounded-xl">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-4">Quick Access</h3>
              <nav className="space-y-2">
                <Link to="/forgot-password" className="flex items-center justify-between p-2.5 rounded hover:bg-white/[0.03] transition-colors border border-transparent hover:border-[#1f1f1f] group">
                  <div className="flex items-center space-x-3">
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-white text-xl">lock_reset</span>
                    <span className="text-xs font-medium uppercase tracking-wider">Change Password</span>
                  </div>
                </Link>
                <Link to="/help" className="flex items-center justify-between p-2.5 rounded hover:bg-white/[0.03] transition-colors border border-transparent hover:border-[#1f1f1f] group">
                  <div className="flex items-center space-x-3">
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-white text-xl">help</span>
                    <span className="text-xs font-medium uppercase tracking-wider">Help Center</span>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-between p-2.5 rounded hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-500/30 group text-left"
                >
                  <div className="flex items-center space-x-3">
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-red-400 text-xl">logout</span>
                    <span className="text-xs font-medium uppercase tracking-wider text-slate-400 group-hover:text-red-400">Log Out</span>
                  </div>
                </button>
              </nav>
            </div>

          </div>

          {/* Main content */}
          <div className="lg:col-span-9 space-y-8">
            {/* Your Active Plans */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-bold uppercase tracking-[0.2em] flex items-center text-slate-700 dark:text-slate-300">
                  <span className="material-symbols-outlined mr-2 text-white">track_changes</span>
                  Your Active Plans
                </h2>
                <Link to="/target-track" className="px-4 py-2 bg-white text-black text-[10px] font-bold uppercase tracking-widest hover:bg-slate-200 transition-colors rounded">
                  Browse Plans
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {loadingPlans ? (
                  <div className="col-span-1 md:col-span-2 py-10 flex justify-center items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1f1f1f]"></div>
                  </div>
                ) : activePlans.length > 0 ? (
                  activePlans.map((plan) => (
                    <Link 
                      to={plan.link} 
                      key={plan.id} 
                      className="bg-white dark:bg-[#121212] p-5 border border-slate-200 dark:border-[#1f1f1f] rounded-xl hover:border-white/20 transition-all group"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-[#FBBF24] transition-colors">{plan.title}</h4>
                          </div>
                          <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold line-clamp-1">{plan.subtitle}</p>
                        </div>
                        <span className="text-[10px] font-bold border border-[#1f1f1f] px-2 py-1 rounded dark:border-[#1f1f1f]">{plan.current}/{plan.total}</span>
                      </div>
                      <div className="h-1 bg-[#1f1f1f] mb-2 rounded overflow-hidden">
                        <div className="h-full bg-white rounded transition-all duration-1000" style={{ width: `${plan.progress}%` }} />
                      </div>
                      <p className="text-[9px] text-right text-slate-500 font-bold uppercase tracking-widest">{plan.progress}% Progress</p>
                    </Link>
                  ))
                ) : (
                  <div className="col-span-1 md:col-span-2 py-10 bg-white dark:bg-[#121212] border border-dashed border-[#1f1f1f] rounded-xl text-center">
                    <span className="material-symbols-outlined text-slate-700 text-3xl mb-2">dashboard_customize</span>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">No active plans found</p>
                    <Link to="/target-track" className="text-[10px] text-white hover:underline mt-2 inline-block">Start one now</Link>
                  </div>
                )}
              </div>
            </section>

            <div className="space-y-10">
              {/* Question Activity Log */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Question Activity Log</h3>
                  <span className="text-[9px] text-slate-500 font-bold uppercase">Recent 5 Sessions</span>
                </div>
                <div className="bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#1f1f1f] rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-white/[0.02] border-b border-[#1f1f1f]">
                      <tr>
                        <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Question</th>
                        <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Plan</th>
                        <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Difficulty</th>
                        <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Company</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1f1f1f]">
                      {loadingActivity ? (
                        <tr>
                          <td colSpan="4" className="px-6 py-10 text-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-slate-500 mx-auto"></div>
                          </td>
                        </tr>
                      ) : activityLog.length > 0 ? (
                        activityLog.map((row) => (
                          <tr key={row.id} className="hover:bg-white/[0.01] transition-colors">
                            <td className="px-6 py-4 text-xs font-semibold text-slate-900 dark:text-white">{row.question}</td>
                            <td className="px-6 py-4"><span className="text-[10px] uppercase font-medium text-slate-400">{row.plan}</span></td>
                            <td className="px-6 py-4"><span className={`text-[9px] font-bold uppercase border px-2 py-0.5 rounded ${row.difficultyClass}`}>{row.difficulty}</span></td>
                            <td className="px-6 py-4"><span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{row.company}</span></td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="px-6 py-10 text-center">
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">No activity found yet. Start solving!</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Interview History */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Interview History</h3>
                </div>
                <div className="bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#1f1f1f] rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-white/[0.02] border-b border-[#1f1f1f]">
                      <tr>
                        <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Date</th>
                        <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Company</th>
                        <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">Outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1f1f1f]">
                      {loadingHistory ? (
                        <tr>
                          <td colSpan="3" className="px-6 py-10 text-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-slate-500 mx-auto"></div>
                          </td>
                        </tr>
                      ) : interviewHistory.length > 0 ? (
                        interviewHistory.map((row) => (
                          <tr key={row._id} className="hover:bg-white/[0.01] transition-colors">
                            <td className="px-6 py-4 text-xs text-slate-300">{formatDate(row.date)}</td>
                            <td className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-200">{row.company}</td>
                            <td className="px-6 py-4">
                              <span className={`text-[9px] font-bold uppercase border px-2 py-0.5 rounded ${
                                row.outcome === 'OFFERED' 
                                  ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5' 
                                  : 'text-slate-400 border-[#1f1f1f] bg-slate-500/5'
                              }`}>
                                {row.outcome}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="3" className="px-6 py-10 text-center">
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">No interview history found yet.</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 dark:border-[#1f1f1f] mt-20 bg-white dark:bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">
          <div className="flex space-x-8">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link to="/help" className="hover:text-white transition-colors">Support</Link>
          </div>
          <div>© AIMDSA 2026. ALL RIGHTS RESERVED.</div>
        </div>
      </footer>

      <button
        type="button"
        onClick={toggleDark}
        className="fixed bottom-6 right-6 bg-white text-black w-12 h-12 rounded-full shadow-lg flex items-center justify-center z-50 hover:scale-105 transition-transform"
        aria-label="Toggle dark mode"
      >
        <span className="material-symbols-outlined">contrast</span>
      </button>
    </div>
  );
};

export default Profile;
