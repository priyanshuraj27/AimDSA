import React from 'react';

const ExitConfirmationModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="p-3 bg-zinc-800/50 rounded-full border border-zinc-800">
            <span className="material-icons-outlined text-slate-400 text-2xl">logout</span>
          </div>
          
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-100">Exit Interview?</h3>
            <p className="text-sm text-slate-400">
              Are you sure you want to leave? Your progress within this session will not be saved.
            </p>
          </div>

          <div className="flex gap-3 w-full mt-2">
            <button 
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg text-sm font-semibold text-slate-300 hover:bg-zinc-800 hover:text-white transition-colors border border-zinc-800 hover:border-zinc-700"
            >
              Cancel
            </button>
            <button 
              onClick={onConfirm}
              className="flex-1 px-4 py-2 rounded-lg text-sm font-bold bg-[#FBBF24] text-slate-900 hover:bg-[#F59E0B] shadow-lg shadow-[#FBBF24]/10 transition-all"
            >
              Exit Interview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExitConfirmationModal;
