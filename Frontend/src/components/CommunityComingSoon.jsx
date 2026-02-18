import { Link } from 'react-router-dom';
import AppHeader from './AppHeader';

const CommunityComingSoon = () => {
  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 transition-colors duration-200 font-sans">
      <AppHeader />
      <div className="max-w-4xl mx-auto px-6 py-16 lg:py-24">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[#facc15]/10 dark:bg-[#facc15]/20 mb-8">
            <span className="material-symbols-outlined text-5xl text-[#facc15]">groups</span>
          </div>
          <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
            Community
          </h1>
          <div className="inline-block px-6 py-2.5 rounded-full bg-[#facc15]/10 dark:bg-[#facc15]/20 mb-8">
            <p className="text-[#facc15] font-bold uppercase tracking-wider text-sm">
              Coming Soon
            </p>
          </div>
          <p className="text-lg lg:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Connect with peers, join study groups, and share strategies. We're building a place where you can learn together and ace interviews as a community.
          </p>
        </div>

        {/* Feature teasers */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 mb-16">
          <div className="p-6 lg:p-8 rounded-2xl bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#1f1f1f] hover:border-[#facc15]/30 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 dark:bg-violet-500/20 flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-2xl text-violet-400">forum</span>
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Discussion Forums</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Ask questions, share solutions, and discuss patterns with others preparing for the same companies.
            </p>
          </div>
          <div className="p-6 lg:p-8 rounded-2xl bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#1f1f1f] hover:border-[#facc15]/30 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-2xl text-emerald-400">diversity_3</span>
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Study Groups</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Form or join groups by company or topic and keep each other accountable.
            </p>
          </div>
          <div className="p-6 lg:p-8 rounded-2xl bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#1f1f1f] hover:border-[#facc15]/30 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-2xl text-amber-400">emoji_events</span>
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Leaderboards & Challenges</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Compete in weekly challenges and see how you rank among your peers.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
            In the meantime, keep crushing your prep on Dashboard and TargetTrack.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-white dark:bg-[#1f1f1f] text-slate-900 dark:text-white border border-slate-200 dark:border-[#1f1f1f] px-6 py-3 rounded-xl font-semibold hover:border-[#facc15]/50 hover:bg-[#facc15]/5 transition-all"
            >
              <span className="material-symbols-outlined text-lg">dashboard</span>
              Dashboard
            </Link>
            <Link
              to="/target-track"
              className="inline-flex items-center gap-2 bg-[#facc15] text-slate-900 px-6 py-3 rounded-xl font-bold shadow-lg shadow-[#facc15]/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <span>TargetTrack</span>
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityComingSoon;
