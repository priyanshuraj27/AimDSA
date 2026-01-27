import { useNavigate } from 'react-router-dom';

const Privacy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-400 font-sans aurora-bg selection:bg-white/10">
      <div className="max-w-4xl mx-auto px-8 py-24 animate-slide-up">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors mb-12 group"
        >
          <span className="material-symbols-outlined text-lg group-hover:-translate-x-1 transition-transform">arrow_back</span>
          Back
        </button>

        <header className="mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full mb-6">
            <span className="w-1 h-1 rounded-full bg-white/40 animate-pulse"></span>
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">Legal</span>
          </div>
          <h1 className="text-5xl font-light text-white mb-4 italic">Privacy <span className="font-semibold not-italic text-white">Policy</span></h1>
          <p className="text-slate-500 text-sm uppercase tracking-[0.3em]">Last updated: January 27, 2026</p>
        </header>

        <div className="glass-panel p-12 space-y-16 text-slate-400 leading-relaxed relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
          
          <p className="text-lg text-slate-300 italic border-l-2 border-white/10 pl-6 lowercase tracking-tight">
            AIMDSA (“we”, “our”, “us”) respects your privacy and is committed to protecting the personal information of our users. This Privacy Policy explains how we collect, use, store, and protect your information when you use our application, website, and related services.
          </p>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">01</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Information We Collect</h2>
            </div>
            <div className="space-y-10 pl-10">
              <div>
                <h3 className="text-white/50 text-xs font-bold uppercase tracking-widest mb-4 border-b border-white/5 pb-2 inline-block">a) Personal Information</h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300 font-medium">
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-white/40 rounded-full"></span> Name</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-white/40 rounded-full"></span> Email address</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-white/40 rounded-full"></span> Hashed passwords</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-white/40 rounded-full"></span> Profile details</li>
                </ul>
              </div>
              <div>
                <h3 className="text-white/50 text-xs font-bold uppercase tracking-widest mb-4 border-b border-white/5 pb-2 inline-block">b) Usage & Technical Data</h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300 font-medium">
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-white/40 rounded-full"></span> IP address</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-white/40 rounded-full"></span> Device & browser info</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-white/40 rounded-full"></span> Access logs</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-white/40 rounded-full"></span> Performance logs</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">02</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">How We Use Your Information</h2>
            </div>
            <ul className="pl-10 space-y-5 text-sm font-medium text-slate-300">
              {[
                "Create and manage your AIMDSA account",
                "Verify your email and authenticate users",
                "Provide core application features",
                "Send important notifications and updates",
                "Improve performance, security, and user experience",
                "Prevent fraud, abuse, and unauthorized access",
                "Comply with legal obligations"
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-4">
                  <span className="material-symbols-outlined text-xs text-white/40 mt-1">check</span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">03</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Email Communication</h2>
            </div>
            <div className="pl-10 space-y-6">
              <p className="text-sm">We use third-party email services to send:</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {["Verification", "Password Reset", "Service Updates"].map((text) => (
                  <div key={text} className="bg-white/[0.03] border border-white/10 p-5 rounded text-[10px] font-bold uppercase tracking-widest text-center text-white/60">
                    {text}
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600 italic">You will not receive promotional emails unless explicitly opted in.</p>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">04</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Data Storage & Security</h2>
            </div>
            <div className="pl-10 space-y-6 text-sm">
              <p>User data is stored securely in encrypted databases. Passwords are hashed and never stored in plain text. Access to user data is restricted and monitored.</p>
              <div className="bg-white/[0.02] border border-white/5 p-4 rounded-lg">
                <p className="text-xs text-slate-500 leading-relaxed italic">While we implement industry-standard safeguards, no system is 100% secure. We encourage users to use unique passwords and monitor account activity.</p>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">05</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Third-Party Services</h2>
            </div>
            <p className="pl-10 text-sm">
              We may use trusted third-party services for email delivery, hosting, and analytics. These services only receive the minimum data required to perform their function and are bound by their own privacy policies.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">06</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Data Sharing</h2>
            </div>
            <p className="pl-10 text-sm italic border-l border-white/5 pl-6">
              We do not sell, rent, or trade your personal information. Data may only be shared when required by law or in connection with a business transfer.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">07</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Cookies & Tracking</h2>
            </div>
            <p className="pl-10 text-sm">
              We may use cookies or similar technologies to maintain user sessions, improve performance, and analyze usage trends. You can control cookies through your browser settings.
            </p>
          </section>

          <section>
             <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">08</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">User Rights</h2>
            </div>
            <div className="pl-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {["Access Data", "Request Deletion", "Withdraw Consent"].map(right => (
                <div key={right} className="bg-white/[0.02] border border-white/10 p-5 rounded flex items-center justify-center text-[10px] font-bold uppercase tracking-[0.2em] text-white/50 hover:text-white hover:border-white/30 transition-all cursor-default">
                  {right}
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">09</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Children's Privacy</h2>
            </div>
            <p className="pl-10 text-sm">
              AIMDSA is not intended for users under the age of 13. We do not knowingly collect personal data from children.
            </p>
          </section>

          <div className="pt-20 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-12">
            <div>
              <h4 className="text-white font-bold uppercase tracking-[0.3em] text-[10px] mb-3">Legal Enquiries</h4>
              <p className="text-sm text-slate-500">Professional assistance for data matters.</p>
            </div>
            <a href="mailto:support@aimdsa.me" className="w-full md:w-auto px-12 py-5 bg-white text-black text-[11px] font-black uppercase tracking-[0.3em] hover:bg-slate-200 transition-all text-center">
              support@aimdsa.me
            </a>
          </div>
        </div>

        <footer className="mt-24 text-center text-slate-600 text-[10px] uppercase tracking-[0.4em] font-medium">
          © {new Date().getFullYear()} AimDSA Professional Services
        </footer>
      </div>
    </div>
  );
};

export default Privacy;
