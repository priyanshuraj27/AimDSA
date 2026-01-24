import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import api from '../services/api';

const formatCompanyName = (slug) => {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

// Only mock metadata that we don't have (Location/Industry/Icon)
// We WILL use real counts now.
const getRandomMeta = (name) => {
  const difficulties = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  const locations = ['San Francisco', 'New York', 'Seattle', 'Remote', 'London', 'Bangalore'];
  const industries = ['Fintech', 'Cloud', 'AI', 'E-commerce', 'Security', 'HealthTech'];
  
  const len = name.length;
  
  const diffIndex = len % difficulties.length;
  const locIndex = len % locations.length;
  const indIndex = (len + 2) % industries.length;
  
  return {
    difficulty: difficulties[diffIndex],
    location: locations[locIndex],
    industry: industries[indIndex],
    icon: ['token', 'rocket_launch', 'vitals', 'shield_lock', 'data_exploration', 'terminal'][len % 6]
  };
};

const CompanyList = ({ onSelectCompany }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('trending'); // 'trending' | 'a-z'
  const [trendingData, setTrendingData] = useState([]); // [{ name, count }]
  const { companies: allCompanySlugs, getCompanies } = useData();
  const { user, logout } = useAuth();
  
  useEffect(() => {
    document.title = 'AimDSA | Professional Interview Prep';
    getCompanies();
    
    // Fetch real trending stats
    const fetchTrending = async () => {
       try {
         const res = await api.getTrendingCompanies();
         setTrendingData(res.data);
       } catch (err) {
         console.error('Failed to fetch trending:', err);
       }
    };
    fetchTrending();
  }, [getCompanies]);

  const displayList = useMemo(() => {
    // 1. Create a map of Slug -> Count for easy lookup
    // The trending API returns { name: "company-slug", count: 123 }
    const countMap = new Map();
    if (Array.isArray(trendingData)) {
      trendingData.forEach(item => {
        if (item && item.name) {
          countMap.set(item.name.toLowerCase().trim(), item.count);
        }
      });
    }

    // 2. Map all slugs to rich objects
    const mapped = allCompanySlugs.map(slug => {
      const name = formatCompanyName(slug);
      const meta = getRandomMeta(name);
      // Use real count if available, else 0
      const count = countMap.get(slug.toLowerCase().trim()) || 0;
      
      return { slug, name, count, ...meta };
    });

    // 3. Filter
    let result = mapped.filter(c =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // 4. Sort
    if (sortBy === 'a-z') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // Trending: Sort by REAL count desc
      result.sort((a, b) => b.count - a.count);
    }

    return result;
  }, [searchTerm, allCompanySlugs, sortBy, trendingData]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0a0a0a] text-slate-400 font-sans">
      {/* LEFT SIDEBAR (Fixed) */}
      <aside className="hidden lg:flex w-1/2 flex-col justify-between p-16 border-r border-white/5 bg-[#0a0a0a]">
        <div>
          <div className="flex items-center gap-3 mb-24">
            <div className="w-8 h-8 flex items-center justify-center border border-white/20 rounded">
              <span className="material-symbols-outlined text-white text-lg">terminal</span>
            </div>
            <span className="font-bold text-lg tracking-widest text-white uppercase">AimDSA</span>
          </div>
          
          <div className="max-w-md">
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
        
        <footer className="flex items-center gap-8 text-[11px] uppercase tracking-widest text-slate-600 font-medium">
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
          <a href="#" className="hover:text-white transition-colors">Help</a>
          <span className="ml-auto opacity-50">© 2026 AimDSA</span>
        </footer>
      </aside>

      {/* RIGHT MAIN (Scrollable) */}
      <main className="w-full lg:w-1/2 h-screen overflow-y-auto no-scrollbar bg-[#0f0f0f] relative">
        
        {/* Desktop Profile Button (Absolute Top-Right) */}
        <div className="hidden lg:flex absolute top-8 right-8 z-50 items-center gap-4">
           <div className="flex flex-col items-end">
              <span className="text-xs font-bold text-white uppercase tracking-wider">{user?.username}</span>
              <button 
                onClick={logout} 
                className="text-[10px] text-slate-500 hover:text-[#fbbf24] transition-colors uppercase tracking-widest"
              >
                Sign Out
              </button>
           </div>
           <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-sm font-bold text-white shadow-lg">
              {user?.username?.[0]?.toUpperCase() || 'U'}
           </div>
        </div>

        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-8 py-6 bg-[#0f0f0f]/80 backdrop-blur-md border-b border-white/5 lg:hidden">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-white text-lg">terminal</span>
            <span className="font-bold text-sm tracking-widest text-white uppercase">AimDSA</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-[10px] text-white">
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </div>
        </header>

        <div className="px-8 md:px-16 py-12 md:py-24">
          <div className="mb-12">
            <div className="lg:hidden mb-8">
              <h1 className="text-3xl font-bold text-white mb-4">Master Your Strategy</h1>
              <p className="text-slate-500">Select an industry leader to begin your preparation.</p>
            </div>
            
            <div className="flex flex-col gap-8">
              {/* Search */}
              <div className="relative group">
                <span className="absolute left-0 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-600 group-focus-within:text-white transition-colors">search</span>
                <input 
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent border-0 border-b border-white/10 pl-8 pr-4 py-3 text-white placeholder-slate-600 focus:ring-0 focus:border-white focus:outline-none transition-all text-lg" 
                  placeholder="Search companies..." 
                />
              </div>
              
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  Available Tracks ({displayList.length})
                </h2>
                <div className="flex gap-6 text-[11px] font-bold uppercase tracking-widest">
                  <button 
                    onClick={() => setSortBy('trending')}
                    className={`transition-colors ${sortBy === 'trending' ? 'text-white border-b border-white pb-1' : 'text-slate-600 hover:text-slate-400'}`}
                  >
                    Trending
                  </button>
                  <button 
                    onClick={() => setSortBy('a-z')}
                    className={`transition-colors ${sortBy === 'a-z' ? 'text-white border-b border-white pb-1' : 'text-slate-600 hover:text-slate-400'}`}
                  >
                    A-Z
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Company List */}
          <div className="divide-y divide-white/[0.06]">
            {displayList.map((company) => {
              return (
                <div key={company.slug} className="flex items-center py-8 group hover:bg-white/[0.02] transition-colors -mx-4 px-4 rounded-lg">
                  <div className="flex-1 flex items-center gap-6">
                    <div className="w-10 h-10 flex items-center justify-center text-slate-500 border border-white/10 rounded group-hover:text-white group-hover:border-white/30 transition-all">
                      <span className="material-symbols-outlined text-xl">{company.icon}</span>
                    </div>
                    <div>
                      <h3 className="text-white font-medium text-lg leading-none mb-1">{company.name}</h3>
                      <p className="text-xs text-slate-500">{company.industry} • {company.location} • <span className="text-[#fbbf24]">{company.count} Questions</span></p>
                    </div>
                  </div>
                  
                  <div className="hidden sm:flex flex-col items-end mr-12">
                    <span className="text-[10px] text-slate-600 uppercase font-bold tracking-widest mb-1">Difficulty</span>
                    <span className="text-xs text-slate-400">{company.difficulty}</span>
                  </div>
                  
                  <button 
                    onClick={() => onSelectCompany(company.slug)}
                    className="text-[11px] font-bold uppercase tracking-widest text-slate-400 border border-white/10 px-5 py-2 hover:bg-white hover:text-black hover:border-white transition-all"
                  >
                    Practice
                  </button>
                </div>
              );
            })}
            
            {displayList.length === 0 && (
              <div className="py-12 text-center text-slate-500">
                No companies found.
              </div>
            )}
          </div>
          
          <div className="mt-16 pt-8 border-t border-white/5 flex flex-col items-center gap-6">
            <button className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 hover:text-white transition-colors">
              Load More
            </button>
            <div className="flex items-center gap-2">
              <div className="w-1 h-1 rounded-full bg-white/20"></div>
              <div className="w-1 h-1 rounded-full bg-white/20"></div>
              <div className="w-1 h-1 rounded-full bg-white/20"></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CompanyList;
