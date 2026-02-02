import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useSignIn, useSignUp } from '@clerk/clerk-react';
import Loading from './Loading';

const Auth = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signIn, isLoaded: isSignInLoaded } = useSignIn();
  const { signUp, isLoaded: isSignUpLoaded } = useSignUp();
  const isLogin = location.pathname === '/login';

  const handleSocialLogin = async (strategy) => {
    // Always use signIn - it will create account if it doesn't exist
    // This makes both login and signup flows identical and faster
    if (!isSignInLoaded) return;
    
    try {
      setLoading(true); // Show loading state
      setError(''); // Clear any previous errors
      
      // Use production domain with www to match Clerk's OAuth callback
      const redirectUrl = window.location.hostname === 'localhost' 
        ? `${window.location.origin}/`
        : 'https://www.aimdsa.me/';
      
      await signIn.authenticateWithRedirect({
        strategy,
        redirectUrl,
      });
    } catch (err) {
      console.error("Clerk OAuth Error:", err);
      // Extract meaningful error message
      let msg = "Failed to start social login";
      if (err.errors && err.errors.length > 0) {
        msg = err.errors[0].message;
      } else if (err.message) {
        msg = err.message;
      }
      setError(msg);
      setLoading(false); // Hide loading on error
    }
  };
  
  // Auth Form State
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    fullName: '',
    password: ''
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, register, user, loading: authLoading } = useAuth();
  
  useEffect(() => {
    if (user && !authLoading) {
      navigate('/', { replace: true });
    }
  }, [user, authLoading, navigate]);

  // Show loading screen while authenticating
  if (authLoading) {
    return <Loading fullScreen message="Authenticating..." />;
  }

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login({ identifier: formData.username, password: formData.password });
        navigate('/', { replace: true });
      } else {
        // Register flow
        if (!formData.username || !formData.email || !formData.fullName || !formData.password) {
          setError('All fields are required');
          setLoading(false);
          return;
        }
        const response = await register(formData);
        const { activationToken } = response.data;
        navigate('/verify-email', { state: { email: formData.email, activationToken } });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0a0a0a] text-slate-400 font-sans">
      {/* LEFT SIDEBAR (Fixed - Same as Home) */}
      <aside className="hidden lg:flex w-1/2 min-h-screen flex-col justify-between p-16 border-r border-white/5 bg-[#0a0a0a]">
        <div>
          <div className="flex items-center gap-3 mb-24">
            <div className="w-8 h-8 flex items-center justify-center border border-white/20 rounded">
              <span className="material-symbols-outlined text-white text-lg">terminal</span>
            </div>
            <span className="font-bold text-lg tracking-widest text-white uppercase">AimDSA</span>
          </div>
          
          <div className="max-w-md text-slate-300">
            <h1 className="text-5xl font-light text-white leading-tight mb-8">
              Elevate your <span className="font-semibold">interview</span> performance.
            </h1>
            <p className="text-slate-500 text-lg leading-relaxed mb-12">
              Access a curated library of industry-specific technical and behavioral tracks designed for elite candidates.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <span className="material-symbols-outlined text-white/40 mt-1">verified</span>
                <div>
                  <h4 className="text-white font-medium">Verified content</h4>
                  <p className="text-sm text-slate-600">Updated weekly with real-world feedback.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="material-symbols-outlined text-white/40 mt-1">insights</span>
                <div>
                  <h4 className="text-white font-medium">Performance tracking</h4>
                  <p className="text-sm text-slate-600">Identify and bridge your skill gaps.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <footer className="flex items-center gap-8 text-[11px] uppercase tracking-widest text-slate-600 font-medium pt-12">
          <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
          <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
          <Link to="/help" className="hover:text-white transition-colors">Help</Link>
          <span className="ml-auto opacity-50">© AimDSA 2026</span>
        </footer>
      </aside>

      {/* RIGHT MAIN (Scrollable Form) */}
      <main className="w-full lg:w-1/2 h-screen flex items-center justify-center bg-[#0f0f0f] px-8 md:px-16 overflow-y-auto">
        <div className="w-full max-w-sm py-12"> {/* Added vertical padding for scroll safety */}
          <div className={`transition-all duration-300 ${isLogin ? 'mb-12' : 'mb-8'}`}>
            <div className="lg:hidden flex items-center gap-3 mb-8">
              <div className="w-8 h-8 flex items-center justify-center border border-white/20 rounded">
                <span className="material-symbols-outlined text-white text-lg">terminal</span>
              </div>
              <span className="font-bold text-lg tracking-widest text-white uppercase">AimDSA</span>
            </div>
            
            <h2 className="text-3xl font-light text-white mb-3">
              {isLogin ? 'Welcome back.' : 'Join the elite.'}
            </h2>
            <p className="text-slate-500">
              {isLogin ? 'Enter your credentials to access your dashboard.' : 'Start your professional journey.'}
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 text-red-500 px-4 py-3 border border-red-500/20 mb-6 text-xs font-medium uppercase tracking-wide">
               {error}
            </div>
          )}

          {/* LOGIN / SIGNUP FORM */}
          <form onSubmit={handleAuthSubmit} className={`space-y-4 ${isLogin ? 'space-y-6' : ''}`}>
            {!isLogin && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full bg-[#0a0a0a] border border-white/10 px-4 py-3 text-white placeholder-slate-700 focus:ring-1 focus:ring-[#FBBF24] focus:border-[#FBBF24] transition-all rounded-none outline-none text-sm"
                  placeholder="John Doe"
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                {isLogin ? 'Username' : 'Username'}
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full bg-[#0a0a0a] border border-white/10 px-4 py-3 text-white placeholder-slate-700 focus:ring-1 focus:ring-[#FBBF24] focus:border-[#FBBF24] transition-all rounded-none outline-none text-sm"
                placeholder={isLogin ? 'Enter your username' : 'Choose a unique username'}
                required
              />
            </div>

            {!isLogin && (
               <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-[#0a0a0a] border border-white/10 px-4 py-3 text-white placeholder-slate-700 focus:ring-1 focus:ring-[#FBBF24] focus:border-[#FBBF24] transition-all rounded-none outline-none text-sm"
                  placeholder="name@company.com"
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500">Password</label>
                {isLogin && (
                  <Link to="/forgot-password" className="text-[10px] uppercase tracking-widest text-slate-600 hover:text-white transition-colors">Forgot Password?</Link>
                )}
              </div>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-[#0a0a0a] border border-white/10 px-4 py-3 text-white placeholder-slate-700 focus:ring-1 focus:ring-[#FBBF24] focus:border-[#FBBF24] transition-all rounded-none outline-none text-sm"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-white text-black py-4 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-slate-200 transition-colors disabled:opacity-50"
              >
                {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
              </button>
            </div>
          </form>

          <div className={`pt-8 border-t border-white/5 ${isLogin ? 'mt-12' : 'mt-8'}`}>
            <p className="text-center text-slate-500 text-sm">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <Link 
                to={isLogin ? '/signup' : '/login'}
                className="text-white hover:underline underline-offset-4 ml-1 font-medium"
              >
                {isLogin ? 'Create an account' : 'Sign in'}
              </Link>
            </p>
          </div>
          
          <div className={`${isLogin ? 'mt-12' : 'mt-8'} flex items-center gap-4`}>
            <div className="h-px flex-1 bg-white/5"></div>
            <span className="text-[10px] uppercase tracking-widest text-slate-600">Or continue with</span>
            <div className="h-px flex-1 bg-white/5"></div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <button 
              type="button"
              onClick={() => handleSocialLogin('oauth_google')}
              disabled={loading}
              className="flex items-center justify-center gap-3 bg-transparent border border-white/10 py-3 text-[11px] font-bold uppercase tracking-widest text-white hover:bg-white/5 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.908 3.152-1.928 4.176-1.024 1.024-2.612 2.12-5.912 2.12-5.136 0-9.28-4.144-9.28-9.28s4.144-9.28 9.28-9.28c2.784 0 4.968 1.104 6.64 2.688l2.304-2.304C19.16 2.16 16.272 0 12.48 0 5.592 0 0 5.592 0 12.48s5.592 12.48 12.48 12.48c3.744 0 6.608-1.216 8.88-3.6 2.304-2.304 3.024-5.568 3.024-8.192 0-.608-.048-1.2-.144-1.744H12.48z"></path></svg>
              {loading ? 'Redirecting...' : 'Google'}
            </button>
            <button 
              type="button"
              onClick={() => handleSocialLogin('oauth_github')}
              disabled={loading}
              className="flex items-center justify-center gap-3 bg-transparent border border-white/10 py-3 text-[11px] font-bold uppercase tracking-widest text-white hover:bg-white/5 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path></svg>
              {loading ? 'Redirecting...' : 'GitHub'}
            </button>
          </div>

        </div>
      </main>
    </div>
  );
};

export default Auth;
