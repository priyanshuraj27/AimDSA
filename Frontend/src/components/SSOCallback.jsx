const SSOCallback = () => {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="text-center">
        <div className="mb-8">
          <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto"></div>
        </div>
        <h2 className="text-2xl font-light text-white mb-2">Completing sign in...</h2>
        <p className="text-slate-500 text-sm">Please wait a moment</p>
      </div>
    </div>
  );
};

export default SSOCallback;
