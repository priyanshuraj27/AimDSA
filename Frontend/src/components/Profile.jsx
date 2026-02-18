import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import AppHeader from './AppHeader';

const Profile = () => {
  const { user, logout } = useAuth();
  const [isDark, setIsDark] = useState(() => typeof document !== 'undefined' && document.documentElement.classList.contains('dark'));

  const toggleDark = () => {
    document.documentElement.classList.toggle('dark');
    setIsDark(prev => !prev);
  };

  const handleLogout = async () => {
    await logout();
  };

  // Placeholder data – replace with API when available
  const activePlans = [
    { title: 'Blind 75 Track', subtitle: 'Fundamental Patterns', current: 56, total: 75, progress: 74 },
    { title: 'System Design Mastery', subtitle: 'High Scalability', current: 12, total: 20, progress: 60 },
  ];
  const activityLog = [
    { question: 'LRU Cache', plan: 'Blind 75', difficulty: 'Medium', difficultyClass: 'text-amber-500 border-amber-500/20', company: 'Google' },
    { question: 'Merge K Sorted Lists', plan: 'Advanced DS', difficulty: 'Hard', difficultyClass: 'text-red-500 border-red-500/20', company: 'Amazon' },
    { question: 'Valid Anagram', plan: 'Blind 75', difficulty: 'Easy', difficultyClass: 'text-emerald-500 border-emerald-500/20', company: 'Meta' },
  ];
  const interviewHistory = [
    { date: 'Oct 24, 2023', company: 'Uber', outcome: 'Offered', outcomeClass: 'text-emerald-500 border-emerald-500/20' },
    { date: 'Oct 12, 2023', company: 'Airbnb', outcome: 'Rejected', outcomeClass: 'text-slate-400 border-[#1f1f1f]' },
  ];
  const customSheets = [
    { title: 'Graph Deep Dive', created: '2d ago', count: 18 },
    { title: 'Recursion Blitz', created: '1w ago', count: 12 },
    { title: 'Concurrency Set', created: '3w ago', count: 8 },
  ];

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
                  <span className="block text-xl font-bold text-white">—</span>
                  <span className="text-[9px] uppercase font-semibold text-slate-500 tracking-wider">Skill Score</span>
                </div>
              </div>
            </div>

            {/* Quick Access */}
            <div className="bg-white dark:bg-[#121212] p-6 border border-slate-200 dark:border-[#1f1f1f] rounded-xl">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-4">Quick Access</h3>
              <nav className="space-y-2">
                <Link to="/start-interview" className="flex items-center justify-between p-2.5 rounded hover:bg-white/[0.03] transition-colors border border-transparent hover:border-[#1f1f1f] group">
                  <div className="flex items-center space-x-3">
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-white text-xl">event_available</span>
                    <span className="text-xs font-medium uppercase tracking-wider">Interview Status</span>
                  </div>
                </Link>
                <Link to="/forgot-password" className="flex items-center justify-between p-2.5 rounded hover:bg-white/[0.03] transition-colors border border-transparent hover:border-[#1f1f1f] group">
                  <div className="flex items-center space-x-3">
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-white text-xl">lock_reset</span>
                    <span className="text-xs font-medium uppercase tracking-wider">Change Password</span>
                  </div>
                </Link>
                <Link to="/help" className="flex items-center justify-between p-2.5 rounded hover:bg-white/[0.03] transition-colors border border-transparent hover:border-[#1f1f1f] group">
                  <div className="flex items-center space-x-3">
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-white text-xl">settings</span>
                    <span className="text-xs font-medium uppercase tracking-wider">General Settings</span>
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

            {/* Interview Pipeline */}
            <div className="bg-white dark:bg-[#121212] p-6 border border-slate-200 dark:border-[#1f1f1f] rounded-xl">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-4">Interview Pipeline</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Upcoming</span>
                  </div>
                  <span className="text-xs font-bold">0</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Completed</span>
                  </div>
                  <span className="text-xs font-bold">0</span>
                </div>
              </div>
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
                {activePlans.map((plan) => (
                  <div key={plan.title} className="bg-white dark:bg-[#121212] p-5 border border-slate-200 dark:border-[#1f1f1f] rounded-xl">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{plan.title}</h4>
                        <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">{plan.subtitle}</p>
                      </div>
                      <span className="text-[10px] font-bold border border-[#1f1f1f] px-2 py-1 rounded dark:border-[#1f1f1f]">{plan.current}/{plan.total}</span>
                    </div>
                    <div className="h-1 bg-[#1f1f1f] mb-2 rounded overflow-hidden">
                      <div className="h-full bg-white rounded" style={{ width: `${plan.progress}%` }} />
                    </div>
                    <p className="text-[9px] text-right text-slate-500 font-bold uppercase tracking-widest">{plan.progress}% Progress</p>
                  </div>
                ))}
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
                      {activityLog.map((row) => (
                        <tr key={row.question} className="hover:bg-white/[0.01] transition-colors">
                          <td className="px-6 py-4 text-xs font-semibold text-slate-900 dark:text-white">{row.question}</td>
                          <td className="px-6 py-4"><span className="text-[10px] uppercase font-medium text-slate-400">{row.plan}</span></td>
                          <td className="px-6 py-4"><span className={`text-[9px] font-bold uppercase border px-2 py-0.5 rounded ${row.difficultyClass}`}>{row.difficulty}</span></td>
                          <td className="px-6 py-4"><span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{row.company}</span></td>
                        </tr>
                      ))}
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
                      {interviewHistory.map((row) => (
                        <tr key={`${row.date}-${row.company}`} className="hover:bg-white/[0.01] transition-colors">
                          <td className="px-6 py-4 text-xs text-slate-300">{row.date}</td>
                          <td className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-200">{row.company}</td>
                          <td className="px-6 py-4">
                            <span className={`text-[9px] font-bold uppercase border px-2 py-0.5 rounded ${row.outcomeClass}`}>{row.outcome}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Custom Sheet Logs */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Custom Sheet Logs</h3>
                </div>
                <div className="bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#1f1f1f] rounded-xl overflow-hidden">
                  <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1f1f1f]">
                    {customSheets.map((sheet) => (
                      <Link to="/target-track" key={sheet.title} className="p-5 hover:bg-white/[0.02] transition-colors block">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="material-symbols-outlined text-sm text-slate-500">description</span>
                          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200">{sheet.title}</h5>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] text-slate-500 uppercase">Created: {sheet.created}</span>
                          <span className="text-[10px] font-bold text-slate-300">{sheet.count} Qs</span>
                        </div>
                      </Link>
                    ))}
                  </div>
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
