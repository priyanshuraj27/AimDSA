const Loading = ({ fullScreen = false, message = "Loading..." }) => {
  if (fullScreen) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#0B0B0B] flex items-center justify-center">
        <div className="text-center">
          {/* Animated Logo */}
          <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#FBBF24]/10 dark:bg-[#FBBF24]/20 relative">
            <div className="absolute inset-0 rounded-full border-4 border-[#FBBF24]/20 border-t-[#FBBF24] animate-spin"></div>
            <span className="material-symbols-outlined text-4xl text-[#FBBF24]">terminal</span>
          </div>
          
          {/* Loading Text */}
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            {message}
          </h3>
          
          {/* Animated Dots */}
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className="w-2 h-2 bg-[#FBBF24] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-[#FBBF24] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-[#FBBF24] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    );
  }

  // Inline loading (for content areas)
  return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        {/* Spinner */}
        <div className="mb-4 inline-flex items-center justify-center w-12 h-12 relative">
          <div className="absolute inset-0 rounded-full border-3 border-slate-200 dark:border-zinc-800 border-t-[#FBBF24] animate-spin"></div>
          <span className="material-symbols-outlined text-2xl text-[#FBBF24]">terminal</span>
        </div>
        
        {/* Loading Text */}
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {message}
        </p>
      </div>
    </div>
  );
};

export default Loading;
