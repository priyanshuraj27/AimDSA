import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

const EmailVerification = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    // Get state from navigation
    const email = location.state?.email;
    // Use state for activationToken so we can update it on resend
    const [activationToken, setActivationToken] = useState(location.state?.activationToken || '');

    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [timer, setTimer] = useState(60);

    // Redirect if no token (session invalid)
    useEffect(() => {
        if (!email || !activationToken) {
            navigate('/signup', { replace: true });
        }
    }, [email, activationToken, navigate]);

    useEffect(() => {
        let interval;
        if (timer > 0) {
            interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setError('');

        try {
            await api.verifyOtp({ otp, activationToken });
            setMessage('Email verified successfully! Logging you in...');
            // Force auth context update
            window.location.href = '/'; 
        } catch (err) {
            setError(err.message || 'Invalid verification code');
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        setLoading(true);
        setMessage('');
        setError('');

        try {
           const response = await api.resendActivation(activationToken);
           const newActivationToken = response.data?.activationToken;
           
           if (newActivationToken) {
               setActivationToken(newActivationToken);
               setMessage('New code sent successfully!');
               setTimer(60);
           }
        } catch (err) {
            setError(err.message || 'Failed to resend code');
            // If session expired, navigate back
            if(err.message?.includes("expired")) {
                 setTimeout(() => navigate('/signup'), 2000);
            }
        } finally {
            setLoading(false);
        }
    };

    if (!email || !activationToken) return null;

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#0a0a0a] text-slate-400 font-sans">
             {/* LEFT SIDEBAR (Copy of Auth sidebar for consistency, or just center content if we want a dedicated page) 
                 Since this is a full page, let's keep it consistent with Auth by having the same layout or just the Main Content centered if we treat it as a continuation.
                 The user said "match the rest of the website". The Auth page has a sidebar. 
                 To keep it simple but matched, I'll use the minimalist centered look of the 'Right Main' section of Auth.
             */}
            
            {/* Background - matching Auth's right side bg */}
            <main className="w-full h-full flex items-center justify-center bg-[#0f0f0f] px-8 md:px-16">
                <div className="w-full max-w-sm py-12">
                     {/* Header Icon */}
                    <div className="flex items-center gap-3 mb-8 justify-center">
                        <div className="w-10 h-10 flex items-center justify-center border border-white/20 rounded bg-transparent">
                            <span className="material-symbols-outlined text-white text-xl">lock_open</span>
                        </div>
                    </div>

                    <div className="mb-10 text-center">
                        <h2 className="text-3xl font-light text-white mb-3">
                            Verification Code
                        </h2>
                        <p className="text-slate-500 text-sm">
                            Enter the 6-digit code sent to <br/> <span className="text-white font-medium">{email}</span>
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 text-red-500 px-4 py-3 border border-red-500/20 mb-6 text-xs font-medium uppercase tracking-wide text-center">
                            {error}
                        </div>
                    )}
                    
                    {message && (
                        <div className="bg-green-500/10 text-green-500 px-4 py-3 border border-green-500/20 mb-6 text-xs font-medium uppercase tracking-wide text-center">
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleVerifyOtp} className="space-y-6">
                        <div>
                             <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">One-Time Password</label>
                            <input
                                type="text"
                                name="otp"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                maxLength={6}
                                className="w-full bg-[#0a0a0a] border border-white/10 px-4 py-3 text-white placeholder-slate-700 tracking-[0.5em] text-center text-lg font-mono focus:ring-1 focus:ring-[#FBBF24] focus:border-[#FBBF24] transition-all rounded-none outline-none"
                                placeholder="••••••"
                                required
                                autoFocus
                            />
                        </div>

                        <div className="pt-2">
                             <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-white text-black py-4 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-slate-200 transition-colors disabled:opacity-50"
                            >
                                {loading ? 'Verifying...' : 'Verify Email'}
                            </button>
                        </div>
                        
                        <div className="pt-4">
                            {timer > 0 && (
                                <p className="text-center text-slate-600 text-[10px] uppercase tracking-widest mb-3">
                                    Resend available in {timer}s
                                </p>
                            )}
                            <button 
                                type="button"
                                onClick={handleResendOtp}
                                disabled={timer > 0 || loading}
                                className="w-full bg-white text-black py-4 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Sending...' : 'Resend Code'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-8 pt-8 border-t border-white/5 text-center">
                        <Link 
                            to="/signup"
                            className="text-[11px] uppercase tracking-widest text-slate-600 hover:text-white transition-colors flex items-center justify-center gap-2 group"
                        >
                             <span className="material-symbols-outlined text-sm transition-transform group-hover:-translate-x-1">arrow_back</span>
                             Back to Signup
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default EmailVerification;
