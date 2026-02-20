import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AppHeader = () => {
  const { user } = useAuth();

  return (
    <nav className="border-b border-slate-200 dark:border-[#1f1f1f] bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0 z-50 w-full">
      <div className="w-full px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3 flex-shrink-0">
          <span className="material-symbols-outlined text-xl block text-black dark:text-white">terminal</span>
          <span className="font-bold tracking-widest text-lg uppercase text-slate-900 dark:text-white">AIMDSA</span>
        </Link>
        <div className="flex items-center space-x-6 flex-shrink-0 ml-auto">
          <Link to="/" className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-white transition-colors">HOME</Link>
          <Link to="/start-interview" className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-white transition-colors">INTERVIEW</Link>
          <Link to="/target-track" className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-white transition-colors">PLANS</Link>
          <Link to="/community" className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-white transition-colors">COMMUNITY</Link>
          <div className="h-8 w-[1px] bg-slate-200 dark:bg-[#1f1f1f] mx-2" />
          <Link to="/notifications" className="material-symbols-outlined text-slate-500 hover:text-white transition-colors flex items-center justify-center" aria-label="Notifications">notifications</Link>
          {user ? (
            <Link to={`/u/${user.username || 'user'}`} className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-200 dark:border-[#1f1f1f] ring-2 ring-transparent dark:ring-[#1f1f1f] hover:ring-white/30 transition-all">
              {user.imageUrl ? (
                <img alt="Profile" className="w-full h-full object-cover" src={user.imageUrl} />
              ) : (
                <span className="w-full h-full flex items-center justify-center text-sm font-bold bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                  {user.username?.[0]?.toUpperCase() || 'U'}
                </span>
              )}
            </Link>
          ) : (
            <Link to="/login" className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-white transition-colors">Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default AppHeader;
