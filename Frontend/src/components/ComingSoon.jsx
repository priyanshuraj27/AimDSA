import { useNavigate } from 'react-router-dom';

const ComingSoon = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#0B0B0B] text-slate-900 dark:text-slate-100 transition-colors duration-200 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-16 lg:px-8">
        {/* Back Button */}
        <button 
          onClick={() => navigate('/')}
          className="inline-flex items-center text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-[#FBBF24] transition-colors mb-12"
        >
          <span className="material-icons-outlined text-base mr-1">arrow_back</span>
          Back to Companies
        </button>

        {/* Main Content */}
        <div className="text-center">
          {/* Icon */}
          <div className="mb-8 inline-flex items-center justify-center w-24 h-24 rounded-full bg-[#FBBF24]/10 dark:bg-[#FBBF24]/20">
            <span className="material-icons-outlined text-6xl text-[#FBBF24]">schedule</span>
          </div>

          {/* Heading */}
          <h1 className="text-6xl font-bold mb-4 tracking-tight">
            Target Track
          </h1>
          
          <div className="inline-block px-6 py-2 rounded-full bg-[#FBBF24]/10 dark:bg-[#FBBF24]/20 mb-8">
            <p className="text-[#FBBF24] font-bold uppercase tracking-wider text-sm">
              Coming Soon
            </p>
          </div>

          {/* Description */}
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            We're working hard to bring you personalized company tracking and preparation roadmaps. 
            Stay tuned for an amazing learning experience!
          </p>

          {/* Features Preview */}
          <div className="grid md:grid-cols-3 gap-6 mt-16 mb-12">
            <div className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
              <div className="w-12 h-12 rounded-full bg-teal-500/10 dark:bg-teal-500/20 flex items-center justify-center mx-auto mb-4">
                <span className="material-icons-outlined text-2xl text-teal-500">bookmark</span>
              </div>
              <h3 className="font-bold mb-2">Track Progress</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Monitor your preparation journey across target companies
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
              <div className="w-12 h-12 rounded-full bg-yellow-500/10 dark:bg-yellow-500/20 flex items-center justify-center mx-auto mb-4">
                <span className="material-icons-outlined text-2xl text-yellow-500">map</span>
              </div>
              <h3 className="font-bold mb-2">Custom Roadmaps</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Get personalized study plans for your dream companies
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
              <div className="w-12 h-12 rounded-full bg-rose-500/10 dark:bg-rose-500/20 flex items-center justify-center mx-auto mb-4">
                <span className="material-icons-outlined text-2xl text-rose-500">insights</span>
              </div>
              <h3 className="font-bold mb-2">Smart Analytics</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Analyze your strengths and areas for improvement
              </p>
            </div>
          </div>

          {/* CTA */}
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 bg-[#FBBF24] text-slate-900 px-8 py-4 rounded-lg font-bold shadow-lg shadow-[#FBBF24]/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            <span>Explore Companies</span>
            <span className="material-icons-outlined text-lg">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComingSoon;
