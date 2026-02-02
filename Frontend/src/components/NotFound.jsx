import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#0B0B0B] text-slate-900 dark:text-slate-100 transition-colors duration-200 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-16 lg:px-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          {/* 404 Icon */}
          <div className="mb-8 inline-flex items-center justify-center w-32 h-32 rounded-full bg-slate-100 dark:bg-zinc-900 border-4 border-slate-200 dark:border-zinc-800">
            <span className="text-6xl font-black text-[#FBBF24]">404</span>
          </div>

          {/* Heading */}
          <h1 className="text-5xl font-bold mb-4 tracking-tight">
            Page Not Found
          </h1>
          
          {/* Description */}
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-12 max-w-md mx-auto">
            The page you're looking for doesn't exist or has been moved.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold border-2 border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all"
            >
              <span className="material-icons-outlined text-lg">arrow_back</span>
              <span>Go Back</span>
            </button>

            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 bg-[#FBBF24] text-slate-900 px-6 py-3 rounded-lg font-bold shadow-lg shadow-[#FBBF24]/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <span className="material-icons-outlined text-lg">home</span>
              <span>Go Home</span>
            </button>
          </div>

          {/* Help Text */}
          <div className="mt-16 p-6 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 max-w-md mx-auto">
            <h3 className="font-bold mb-3 flex items-center justify-center gap-2">
              <span className="material-icons-outlined text-[#FBBF24]">help_outline</span>
              Need Help?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              If you believe this is an error, please contact our support team.
            </p>
            <button
              onClick={() => navigate('/help')}
              className="text-sm font-semibold text-[#FBBF24] hover:underline"
            >
              Visit Help Center →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
