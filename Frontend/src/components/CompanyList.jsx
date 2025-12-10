import { useState, useMemo } from 'react';
import { getAllCompanies, formatCompanyName } from '../utils/csvParser';

const CompanyList = ({ onSelectCompany }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const companies = getAllCompanies();

  const filteredCompanies = useMemo(() => {
    return companies.filter(company =>
      formatCompanyName(company).toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, companies]);

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      {/* LeetCode-style Header */}
      <div className="border-b border-gray-700 bg-[#282828]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center gap-3 mb-2">
            {/* <div className="text-2xl font-bold">
              <span className="text-white">Leet</span>
              <span className="text-[#ffa116]">Code</span>
            </div> */}
          </div>
          <h2 className="text-xl font-medium text-white mb-1">Company Interview Questions</h2>
          <p className="text-gray-400 text-sm">{companies.length} companies</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="flex items-center gap-3 bg-[#282828] rounded-lg px-4 py-3 border border-gray-700 focus-within:border-[#ffa116] transition-colors">
            <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                className="text-gray-500 hover:text-gray-300 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          {searchTerm && (
            <div className="mt-3 text-sm text-gray-400">
              {filteredCompanies.length} {filteredCompanies.length === 1 ? 'company' : 'companies'} found
            </div>
          )}
        </div>

        {/* Companies Grid */}
        {filteredCompanies.length === 0 ? (
          <div className="text-center py-12">
            <svg className="w-12 h-12 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-medium text-white mb-1">No companies found</h3>
            <p className="text-gray-500 text-sm">Try a different search term</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredCompanies.map((company) => (
              <button
                key={company}
                onClick={() => onSelectCompany(company)}
                className="bg-[#282828] hover:bg-[#333333] border border-gray-700 rounded-lg p-4 transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#3a3a3a] rounded-lg flex items-center justify-center text-[#ffa116] text-sm font-bold">
                    {formatCompanyName(company).charAt(0)}
                  </div>
                  <span className="text-white font-medium group-hover:text-[#ffa116] transition-colors">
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
