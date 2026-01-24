import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import CompanyList from './components/CompanyList';
import QuestionList from './components/QuestionList';
import Auth from './components/Auth';
import './App.css';

function AppContent() {
  const [selectedCompany, setSelectedCompany] = useState(null);
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      {selectedCompany ? (
        <QuestionList 
          company={selectedCompany} 
          onBack={() => setSelectedCompany(null)} 
        />
      ) : (
        <CompanyList onSelectCompany={setSelectedCompany} />
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
