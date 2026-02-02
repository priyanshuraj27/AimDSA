import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.forgotPassword({ email });
      setSuccess(true);
      // Navigate to reset password page after 2 seconds
      setTimeout(() => {
        navigate('/reset-password', { state: { email } });
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to send reset code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0a0a0a] text-slate-400 font-sans">
      {/* MAIN CONTENT */}
      <main className="w-full h-full flex items-center justify-center bg-[#0f0f0f] px-8 md:px-16">
        <div className="w-full max-w-sm py-12">
          {/* Header Icon */}
          <div className="flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 flex items-center justify-center border border-white/20 rounded bg-transparent">
              <span className="material-symbols-outlined text-white text-xl">lock_reset</span>
            </div>
          </div>

          <div className="mb-10 text-center">
            <h2 className="text-3xl font-light text-white mb-3">Forgot Password</h2>
            <p className="text-slate-500 text-sm">
              Enter your email address and we'll send you a code to reset your password.
            </p>
          </div>

          {success ? (
            <div className="bg-green-500/10 text-green-500 px-4 py-3 border border-green-500/20 mb-6 text-xs font-medium uppercase tracking-wide text-center">
              Reset code sent! Check your email and redirecting to reset page...
            </div>
          ) : null}

          {error && (
            <div className="bg-red-500/10 text-red-500 px-4 py-3 border border-red-500/20 mb-6 text-xs font-medium uppercase tracking-wide text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-white/10 px-4 py-3 text-white placeholder-slate-700 focus:ring-1 focus:ring-[#FBBF24] focus:border-[#FBBF24] transition-all rounded-none outline-none text-sm"
                placeholder="your@email.com"
                required
                disabled={loading || success}
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading || success}
                className="w-full bg-white text-black py-4 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Sending...' : 'Send Reset Code'}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <Link 
              to="/login" 
              className="text-[11px] uppercase tracking-widest text-slate-600 hover:text-white transition-colors flex items-center justify-center gap-2 group"
            >
              <span className="material-symbols-outlined text-sm transition-transform group-hover:-translate-x-1">arrow_back</span>
              Back to Login
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ForgotPassword;
