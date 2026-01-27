import { useNavigate } from 'react-router-dom';

const Terms = () => {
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
          <h1 className="text-5xl font-light text-white mb-4 italic">Terms of <span className="font-semibold not-italic text-white">Service</span></h1>
          <p className="text-slate-500 text-sm uppercase tracking-[0.3em]">Agreement for usage of AIMDSA</p>
        </header>

        <div className="glass-panel p-12 space-y-16 text-slate-400 leading-relaxed relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2"></div>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">01</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Acceptance of Terms</h2>
            </div>
            <p className="pl-10 text-sm text-slate-300">
              By accessing or using AimDSA, you agree to be bound by these Terms of Service. If you do not agree to all of these terms, do not use our services. Usage of the platform constitutes implicit agreement to our data handling practices.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">02</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Description of Service</h2>
            </div>
            <p className="pl-10 text-sm text-slate-300">
              AimDSA provides advanced technical tools for interview preparation, including frequency tracking, performance analysis, and curated company-specific tracks. These services are provided on an "as-is" basis for personal preparation purposes.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">03</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">User Conduct</h2>
            </div>
            <p className="pl-10 text-sm text-slate-300">
              Users are expected to utilize the platform professionally. Any attempt to scrape, disrupt, or exploit the application services will result in immediate termination of the associated account.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">04</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Intellectual Property</h2>
            </div>
            <p className="pl-10 text-sm text-slate-300">
              The layout, curated lists, and analytic algorithms are the property of AimDSA. While questions sourced from public indices (like LeetCode) belong to their respective platforms, the curation and metadata provided here are proprietary.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/20 font-mono text-sm">05</span>
              <h2 className="text-xl font-bold text-white uppercase tracking-widest">Liability Limitations</h2>
            </div>
            <p className="pl-10 text-sm text-slate-300">
              AimDSA acts as a preparation aid and does not guarantee specific employment outcomes. We are not responsible for any technical inaccuracies in public question lists or downtime of third-party hosting services.
            </p>
          </section>
        </div>

        <footer className="mt-24 text-center text-slate-600 text-[10px] uppercase tracking-[0.4em] font-medium">
          © {new Date().getFullYear()} AimDSA Professional Services
        </footer>
      </div>
    </div>
  );
};

export default Terms;
