import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const emailFromState = location.state?.email || '';

  const [formData, setFormData] = useState({
    email: emailFromState,
    resetToken: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      const response = await api.resetPassword({
        email: formData.email,
        resetToken: formData.resetToken,
        newPassword: formData.newPassword
      });
      
      setSuccess(true);
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0a0a0a] text-slate-400 font-sans">
      {/* LEFT SIDEBAR */}
      <div className="hidden lg:flex flex-col justify-between w-[300px] bg-zinc-950 border-r border-zinc-800 p-8">
        <div>
          <div className="flex items-center gap-2 mb-12">
            <div className="w-7 h-7 border border-white/20 flex items-center justify-center">
              <span className="text-white text-sm">⌘</span>
            </div>
            <span className="font-bold text-sm tracking-[0.2em] text-white">AIMDSA</span>
          </div>
          <p className="text-[13px] leading-relaxed text-slate-500">
            Create a new password and regain access to your account.
          </p>
        </div>
        <div className="text-[10px] text-slate-600">
          <p>© 2026 AimDSA</p>
          <p className="mt-1">Prepare. Practice. Succeed.</p>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Reset Password</h1>
            <p className="text-sm text-slate-500">
              Enter the code sent to your email and create a new password.
            </p>
          </div>

          {success ? (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4 mb-6">
              <p className="text-emerald-500 text-sm">
                ✓ Password reset successful! Redirecting to login...
              </p>
            </div>
          ) : null}

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-4 mb-6">
              <p className="text-rose-500 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-slate-600 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-[#FBBF24] transition-all"
                placeholder="your@email.com"
                required
                disabled={loading || success}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-slate-600 mb-2">
                Reset Code
              </label>
              <input
                type="text"
                name="resetToken"
                value={formData.resetToken}
                onChange={handleChange}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-[#FBBF24] transition-all tracking-widest text-center font-mono"
                placeholder="000000"
                maxLength="6"
                required
                disabled={loading || success}
              />
              <p className="text-xs text-slate-600 mt-2">Check your email for the 6-digit code</p>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-slate-600 mb-2">
                New Password
              </label>
              <input
                type="password"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-[#FBBF24] transition-all"
                placeholder="••••••••"
                required
                disabled={loading || success}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-slate-600 mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-[#FBBF24] transition-all"
                placeholder="••••••••"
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
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center space-y-2">
            <Link 
              to="/forgot-password" 
              className="block text-[10px] uppercase tracking-widest text-slate-600 hover:text-white transition-colors"
            >
              Didn't receive code? Resend
            </Link>
            <Link 
              to="/login" 
              className="block text-[10px] uppercase tracking-widest text-slate-600 hover:text-white transition-colors"
            >
              ← Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
