import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import api from '../services/api';
import AppHeader from './AppHeader';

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

const CompanyList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('trending'); // 'trending' | 'a-z'
  const [trendingData, setTrendingData] = useState([]); // [{ name, count }]
  const { companies: allCompanySlugs, getCompanies } = useData();

  useEffect(() => {
    document.title = 'AimDSA | Professional Interview Prep';
    getCompanies();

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
    <div className="flex flex-col min-h-screen w-full bg-[#0a0a0a] text-slate-400 font-sans">
      <AppHeader />
      <div className="flex flex-1 overflow-hidden">
      {/* LEFT SIDEBAR (Fixed) */}
      <aside className="hidden lg:flex w-1/2 flex-col border-r border-white/5 bg-[#0a0a0a]">
        <div className="flex-1 overflow-y-auto p-16">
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

        <footer className="flex-shrink-0 flex items-center gap-8 text-[11px] uppercase tracking-widest text-slate-600 font-medium px-16 py-8 border-t border-white/5">
          <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
          <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
          <Link to="/help" className="hover:text-white transition-colors">Help</Link>
          <span className="ml-auto opacity-50">© AimDSA 2026</span>
        </footer>
      </aside>

      {/* RIGHT MAIN (Scrollable) */}
      <main className="w-full lg:w-1/2 flex-1 overflow-y-auto no-scrollbar bg-[#0f0f0f]">
        <div className="px-8 md:px-16 pt-6 pb-12 md:pt-8 md:pb-24 min-h-full flex flex-col">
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
                  <div className="w-[1px] h-3 bg-white/20 mx-2 hidden"></div>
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
                      <p className="text-xs text-slate-500 font-medium">
                        <span className="text-[#fbbf24]">{company.count} Questions</span> available
                      </p>
                    </div>
                  </div>


                  <Link
                    to={`/company/${company.slug}`}
                    className="text-[11px] font-bold uppercase tracking-widest text-slate-400 border border-white/10 px-5 py-2 hover:bg-white hover:text-black hover:border-white transition-all"
                  >
                    Practice
                  </Link>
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

          <footer className="mt-auto pb-8 flex items-center justify-end gap-8 text-[10px] uppercase tracking-widest text-slate-600 font-medium border-t border-white/5 pt-8">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link to="/help" className="hover:text-white transition-colors">Help</Link>
            <span className="opacity-40">© AimDSA 2026</span>
          </footer>
        </div>
      </main>
      </div>
    </div>
  );
};

export default CompanyList;
