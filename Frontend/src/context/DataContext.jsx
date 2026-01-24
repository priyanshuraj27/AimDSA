import { createContext, useContext, useState, useCallback } from 'react';
import api from '../services/api';

const DataContext = createContext(null);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [companies, setCompanies] = useState([]);
  const [questionsCache, setQuestionsCache] = useState({}); // { companySlug: questions[] }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all companies if not already loaded
  const getCompanies = useCallback(async (force = false) => {
    if (companies.length > 0 && !force) return companies;
    
    setLoading(true);
    try {
      const response = await api.getAllCompanies();
      const sortedCompanies = response.data.sort();
      setCompanies(sortedCompanies);
      return sortedCompanies;
    } catch (err) {
      setError(err.message);
      console.error('Error fetching companies:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [companies]);

  // Fetch questions for a specific company
  // We can cache based on filters too, but for simplicity let's cache the raw list 
  // and let the component handle filtering if it's client-side, 
  // OR we just cache the most recent request for that company.
  // Given the previous implementation, let's cache by company + query params key if possible,
  // or just simplify and let the component fetch if filters change, but cache the "default" view.
  // Actually, the previous implementation fetched on every render/change. 
  // Let's implement a smarter fetch that checks cache for the *exact same* params?
  // For now, let's keep it simple: Cache the 'all' list or just handle request states globally.
  // A better approach for this scale: passing the fetch function to the component but managing global loading state here?
  // No, let's cache the company list strictly (since that's heavy and static) and maybe questions if we can.
  
  // Revised approach for Questions: 
  // Since questions depend on many filters (difficulty, period, search), caching everything might be complex.
  // However, we can at least ensure we don't re-fetch COMPLETED status every time if simple.
  // For now, let's stick to caching Companies primarily, and maybe the "initial" load of questions for a company.

  return (
    <DataContext.Provider value={{ 
      companies, 
      getCompanies, 
      loading, 
      error,
      // We can expose setCompanies or other helpers if needed
    }}>
      {children}
    </DataContext.Provider>
  );
};
