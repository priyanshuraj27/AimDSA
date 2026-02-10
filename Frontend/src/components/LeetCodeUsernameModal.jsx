import React, { useState } from 'react';
import api from '../services/api';

const LeetCodeUsernameModal = ({ isOpen, onClose, onSubmit, isLoading }) => {
  const [username, setUsername] = useState('');
  const [saveToProfile, setSaveToProfile] = useState(true);
  const [error, setError] = useState('');
  const [verifyingBio, setVerifyingBio] = useState(false);

  const handleSubmit = async () => {
    // Validate username
    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!username.trim()) {
      setError('LeetCode username is required');
      return;
    }
    if (!usernameRegex.test(username)) {
      setError('Username can only contain letters, numbers, hyphens, and underscores');
      return;
    }

    setError('');
    setVerifyingBio(true);

    try {
      // Verify the user exists and has AIMDSA in bio
      const response = await api.getLeetCodeProfile(username.trim());
      
      if (!response.success) {
        setError('LeetCode user not found. Please check your username.');
        setVerifyingBio(false);
        return;
      }

      // Check if bio contains AIMDSA (case-insensitive)
      const bio = response.data?.profile?.aboutMe || '';
      if (!bio.toLowerCase().includes('aimdsa')) {
        setError('Please add "AIMDSA" to your LeetCode bio to verify ownership. Go to leetcode.com → Profile → Edit Profile → About Me');
        setVerifyingBio(false);
        return;
      }

      // Bio verification successful
      setVerifyingBio(false);
      onSubmit(username.trim(), saveToProfile);

    } catch (err) {
      console.error('Verification error:', err);
      setError('Failed to verify LeetCode profile. Please try again.');
      setVerifyingBio(false);
    }
  };

  const handleSkip = () => {
    onClose();
  };

  if (!isOpen) return null;

  const isProcessing = isLoading || verifyingBio;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={!isProcessing ? handleSkip : undefined}
      ></div>

      {/* Modal */}
      <div className="relative w-full max-w-md bg-[#111111] border border-white/10 rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Decorative top line */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#facc15]/50 to-transparent"></div>

        {/* Header */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 bg-[#facc15]/10 rounded-xl flex items-center justify-center border border-[#facc15]/20">
            <span className="material-symbols-outlined text-[#facc15] text-2xl">code</span>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white mb-1">LeetCode Verification</h2>
            <p className="text-sm text-slate-400">Verify your LeetCode account ownership</p>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-[#facc15]/5 border border-[#facc15]/20 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-[#facc15] text-lg mt-0.5">info</span>
            <div>
              <p className="text-xs text-slate-300 leading-relaxed mb-2">
                <strong>Step 1:</strong> Add <span className="text-[#facc15] font-mono font-bold">AIMDSA</span> to your LeetCode bio<br />
                <span className="text-slate-500 text-[10px]">LeetCode → Profile → Edit Profile → About Me</span>
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                <strong>Step 2:</strong> Enter your username below<br />
                <span className="text-[#facc15] font-mono text-[10px]">leetcode.com/u/<strong>your-username</strong></span>
              </p>
            </div>
          </div>
        </div>

        {/* Input */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
              LeetCode Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              onKeyPress={(e) => e.key === 'Enter' && !isProcessing && handleSubmit()}
              placeholder="e.g., john-doe"
              className="w-full bg-black/40 border border-[#1f1f1f] focus:border-[#facc15] focus:ring-1 focus:ring-[#facc15] rounded-xl py-3 px-4 text-white placeholder:text-neutral-700 transition-all outline-none"
              autoFocus
              disabled={isProcessing}
            />
            {error && (
              <div className="mt-2 flex items-start gap-2 text-red-500 text-xs">
                <span className="material-symbols-outlined text-sm mt-0.5">error</span>
                <span className="flex-1">{error}</span>
              </div>
            )}
          </div>

          {/* Checkbox */}
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={saveToProfile}
                onChange={(e) => setSaveToProfile(e.target.checked)}
                className="sr-only peer"
                disabled={isProcessing}
              />
              <div className="w-5 h-5 border-2 border-white/20 rounded peer-checked:bg-[#facc15] peer-checked:border-[#facc15] transition-all flex items-center justify-center">
                <span className={`material-symbols-outlined text-black text-sm ${saveToProfile ? 'block' : 'hidden'}`}>check</span>
              </div>
            </div>
            <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
              Save to my profile for future interviews
            </span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleSkip}
            disabled={isProcessing}
            className="flex-1 py-3 px-4 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 rounded-xl text-sm font-bold uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Skip
          </button>
          <button
            onClick={handleSubmit}
            disabled={isProcessing}
            className="flex-1 py-3 px-4 bg-[#facc15] hover:bg-[#facc15]/90 text-black rounded-xl text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {verifyingBio ? (
              <>
                <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
                <span>Verifying...</span>
              </>
            ) : isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <span>Verify & Continue</span>
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeetCodeUsernameModal;
