import { useState, useEffect } from 'react';

const Loading = ({ fullScreen = false, message = "Loading..." }) => {
  const [displayText, setDisplayText] = useState(message);
  
  // Loading messages rotation
  const loadingMessages = [
    "Establishing secure connection...",
    "Verifying credentials...",
    "Preparing your workspace...",
    "Syncing profile data...",
    "Almost there..."
  ];

  useEffect(() => {
    if (!fullScreen) return;

    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % loadingMessages.length;
      setDisplayText(loadingMessages[index]);
    }, 2000);

    return () => clearInterval(interval);
  }, [fullScreen]);

  // Use passed message if not fullScreen or initially
  useEffect(() => {
    if (!fullScreen) setDisplayText(message);
  }, [message, fullScreen]);

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0a0a] text-white">
        {/* Animated Logo Container */}
        <div className="relative w-24 h-24 mb-12 flex items-center justify-center">
          {/* Outer Ring */}
          <div className="absolute inset-0 border border-white/5 rounded-full"></div>
          
          {/* Spinning Gradient Ring */}
          <div className="absolute inset-0 rounded-full border-t border-l border-[#fbbf24] animate-spin duration-1000"></div>
          
          {/* Inner Pulsing Circle */}
          <div className="absolute inset-2 bg-white/5 rounded-full animate-pulse flex items-center justify-center">
             <span className="material-symbols-outlined text-3xl text-[#fbbf24]">terminal</span>
          </div>
        </div>

        {/* Text Content */}
        <div className="flex flex-col items-center space-y-4">
          <h2 className="text-xl font-light tracking-wide text-white">
             AimDSA
          </h2>
          
          <div className="h-6 overflow-hidden relative">
             <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 animate-pulse text-center min-w-[200px]">
               {displayText}
             </p>
          </div>
        </div>
        
        {/* Progress Bar (Decorative) */}
        <div className="absolute bottom-16 w-64 h-[1px] bg-white/10 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#fbbf24] to-transparent w-1/2 animate-[shimmer_2s_infinite]"></div>
        </div>
      </div>
    );
  }

  // Inline loading (for content areas)
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="inline-flex items-center justify-center w-8 h-8 relative mb-4">
        <div className="absolute inset-0 rounded-full border-2 border-white/10 border-t-[#fbbf24] animate-spin"></div>
      </div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
        {message}
      </p>
    </div>
  );
};

export default Loading;
