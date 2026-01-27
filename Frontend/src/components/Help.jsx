import { useNavigate } from 'react-router-dom';

const Help = () => {
  const navigate = useNavigate();

  const faqs = [
    {
      q: "How often is the question bank updated?",
      a: "Our team updates the company-wise tracks weekly, incorporating the latest interview patterns and candidate feedback."
    },
    {
      q: "Are the question lists official?",
      a: "The lists are curated based on community contributions and public interview reports. While not 'official', they are highly accurate reflections of current trends."
    },
    {
      q: "How is the frequency/trending calculated?",
      a: "We analyze the number of reports and interactions for each company over trailing 6-month and 12-month periods."
    },
    {
      q: "Can I track my progress across devices?",
      a: "Yes, your status is synced to your account and available whenever you sign in."
    }
  ];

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
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">Support</span>
          </div>
          <h1 className="text-5xl font-light text-white mb-4 italic">Help <span className="font-semibold not-italic text-white">Center</span></h1>
          <p className="text-slate-500 text-sm uppercase tracking-[0.3em]">Resources & Community support</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="glass-panel p-10 group hover:border-white/20 transition-all">
            <span className="material-symbols-outlined text-white/40 text-3xl mb-6 group-hover:text-white transition-colors">mail</span>
            <h3 className="text-white font-bold text-lg uppercase tracking-widest mb-2">Direct Support</h3>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-medium mb-8">24hr targeted response</p>
            <a href="mailto:support@aimdsa.me" className="inline-block bg-white text-black px-8 py-3 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-200 transition-colors">
              support@aimdsa.me
            </a>
          </div>
          
          <div className="glass-panel p-10 group hover:border-white/20 transition-all">
            <span className="material-symbols-outlined text-white/40 text-3xl mb-6 group-hover:text-white transition-colors">groups</span>
            <h3 className="text-white font-bold text-lg uppercase tracking-widest mb-2">Community</h3>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-medium mb-8">Discuss patterns with peers</p>
            <a href="#" className="inline-block border border-white/20 text-white px-8 py-3 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all">
              Join Discord
            </a>
          </div>
        </div>

        <div className="glass-panel p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
          
          <h2 className="text-2xl font-light text-white mb-16 uppercase tracking-[0.2em]">Common Inquiries</h2>
          <div className="space-y-16">
            {faqs.map((faq, i) => (
              <div key={i} className="group border-l border-white/5 pl-8 hover:border-white/20 transition-colors">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-white/10 font-mono text-sm leading-none">0{i+1}</span>
                  <h4 className="text-white font-bold text-sm uppercase tracking-widest">{faq.q}</h4>
                </div>
                <p className="text-slate-500 text-sm leading-relaxed max-w-2xl">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        <footer className="mt-24 text-center text-slate-600 text-[10px] uppercase tracking-[0.4em] font-medium">
          © {new Date().getFullYear()} AimDSA Professional Services
        </footer>
      </div>
    </div>
  );
};

export default Help;
