import { useState } from 'react';
import CompanyList from './components/CompanyList';
import QuestionList from './components/QuestionList';
import './App.css';

function App() {
  const [selectedCompany, setSelectedCompany] = useState(null);

  return (
    <div className="min-h-screen bg-gray-50">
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

export default App;
