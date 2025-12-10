import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const formatCompanyName = (slug) => {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const CompanyList = ({ onSelectCompany }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();

  useEffect(() => {
    document.title = 'AIM DSA - Home';
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await api.getAllCompanies();
      setCompanies(response.data.sort());
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCompanies = useMemo(() => {
    return companies.filter(company =>
      formatCompanyName(company).toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, companies]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center">
        <div className="text-white">Loading companies...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      {/* LeetCode-style Header */}
      <div className="border-b border-gray-700 bg-[#282828]">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-[#ffa116] text-lg sm:text-xl">👤</span>
              <span className="text-white text-sm sm:text-base">{user?.username}</span>
            </div>
            <button
              onClick={logout}
              className="text-xs sm:text-sm text-gray-400 hover:text-[#ffa116] transition-colors"
            >
              Logout
            </button>
          </div>
          <h2 className="text-lg sm:text-xl font-medium text-white mb-1">Company Interview Questions</h2>
          <p className="text-gray-400 text-xs sm:text-sm">{companies.length} companies</p>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="flex items-center gap-3 bg-[#282828] rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-700 focus-within:border-[#ffa116] transition-colors">
            <svg className="w-4 sm:w-5 h-4 sm:h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-gray-500 text-sm"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-gray-500 hover:text-gray-300 transition-colors flex-shrink-0"
              >
                <svg className="w-4 sm:w-5 h-4 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          {searchTerm && (
            <div className="mt-2 text-xs sm:text-sm text-gray-400">
              {filteredCompanies.length} {filteredCompanies.length === 1 ? 'company' : 'companies'} found
            </div>
          )}
        </div>

        {/* Companies Grid */}
        {filteredCompanies.length === 0 ? (
          <div className="text-center py-8 sm:py-12">
            <svg className="w-10 sm:w-12 h-10 sm:h-12 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-base sm:text-lg font-medium text-white mb-1">No companies found</h3>
            <p className="text-gray-500 text-xs sm:text-sm">Try a different search term</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
            {filteredCompanies.map((company) => (
              <button
                key={company}
                onClick={() => onSelectCompany(company)}
                className="bg-[#282828] hover:bg-[#333333] border border-gray-700 rounded-lg p-3 sm:p-4 transition-all text-left group"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 sm:w-10 h-8 sm:h-10 bg-[#3a3a3a] rounded-lg flex items-center justify-center text-[#ffa116] text-xs sm:text-sm font-bold flex-shrink-0">
                    {formatCompanyName(company).charAt(0)}
                  </div>
                  <span className="text-white text-sm sm:text-base font-medium group-hover:text-[#ffa116] transition-colors truncate">
                    {formatCompanyName(company)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyList;
