import { useState, useEffect, useMemo } from 'react';
import { loadCompanyData, formatCompanyName } from '../utils/csvParser';

const QuestionList = ({ company, onBack }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [completedQuestions, setCompletedQuestions] = useState(() => {
    const saved = localStorage.getItem(`completed-${company}`);
    return saved ? JSON.parse(saved) : [];
  });
  const [highlightedQuestion, setHighlightedQuestion] = useState(null);

  const periods = [
    { value: 'all', label: 'All Time', icon: '🌟' },
    { value: 'thirty-days', label: '30 Days', icon: '🔥' },
    { value: 'three-months', label: '3 Months', icon: '📅' },
    { value: 'six-months', label: '6 Months', icon: '📊' },
    { value: 'more-than-six-months', label: '6+ Months', icon: '📚' }
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const data = await loadCompanyData(company, selectedPeriod);
      setQuestions(data);
      setLoading(false);
    };
    fetchData();
  }, [company, selectedPeriod]);

  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const matchesDifficulty = selectedDifficulty === 'all' || q.Difficulty === selectedDifficulty;
      const matchesSearch = q.Title?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesDifficulty && matchesSearch;
    });
  }, [questions, selectedDifficulty, searchTerm]);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy':
        return 'text-[#00b8a3]';
      case 'Medium':
        return 'text-[#ffc01e]';
      case 'Hard':
        return 'text-[#ef4743]';
      default:
        return 'text-gray-400';
    }
  };

  const toggleQuestionStatus = (questionId) => {
    const newCompleted = completedQuestions.includes(questionId)
      ? completedQuestions.filter(id => id !== questionId)
      : [...completedQuestions, questionId];
    setCompletedQuestions(newCompleted);
    localStorage.setItem(`completed-${company}`, JSON.stringify(newCompleted));
  };

  const selectRandomQuestion = () => {
    const incompleteQuestions = filteredQuestions.filter(
      q => !completedQuestions.includes(q.ID)
    );
    if (incompleteQuestions.length === 0) {
      alert('All questions are completed! 🎉');
      return;
    }
    const randomQuestion = incompleteQuestions[Math.floor(Math.random() * incompleteQuestions.length)];
    window.open(randomQuestion.URL, '_blank');
  };

  const difficultyStats = useMemo(() => {
    const stats = { Easy: 0, Medium: 0, Hard: 0 };
    filteredQuestions.forEach(q => {
      if (stats[q.Difficulty] !== undefined) stats[q.Difficulty]++;
    });
    return stats;
  }, [filteredQuestions]);

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      {/* LeetCode-style Header */}
      <div className="border-b border-gray-700 bg-[#282828]">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-3 text-xs sm:text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to companies
          </button>
          <div className="flex items-start justify-between flex-wrap gap-2 sm:gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-white mb-2">{formatCompanyName(company)}</h1>
              <div className="flex items-center gap-2 sm:gap-5 text-xs sm:text-sm flex-wrap">
                <span className="text-gray-400">{filteredQuestions.length} questions</span>
                <span className="flex items-center gap-1.5">
                  <span className="text-[#00b8a3] font-medium">{difficultyStats.Easy}</span>
                  <span className="text-gray-500 hidden sm:inline">Easy</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-[#ffc01e] font-medium">{difficultyStats.Medium}</span>
                  <span className="text-gray-500 hidden sm:inline">Medium</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-[#ef4743] font-medium">{difficultyStats.Hard}</span>
                  <span className="text-gray-500 hidden sm:inline">Hard</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        {/* Filters */}
        <div className="mb-4 sm:mb-6 flex flex-col gap-3">
          {/* Search Bar */}
          <div className="flex-1 flex items-center gap-3 bg-[#282828] rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-700 focus-within:border-[#ffa116] transition-colors">
            <svg className="w-4 sm:w-5 h-4 sm:h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-gray-500 text-sm"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-gray-500 hover:text-gray-300 transition-colors"
              >
                <svg className="w-4 sm:w-5 h-4 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          
          {/* Time Period and Difficulty Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 sm:px-4 py-2.5 sm:py-3 bg-[#282828] border border-gray-700 rounded-lg focus:outline-none focus:border-[#ffa116] text-white text-xs sm:text-sm min-w-[150px] sm:min-w-[180px]"
            >
              {periods.map(period => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
            
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 sm:px-4 py-2.5 sm:py-3 bg-[#282828] border border-gray-700 rounded-lg focus:outline-none focus:border-[#ffa116] text-white text-xs sm:text-sm min-w-[130px] sm:min-w-[140px]"
            >
              <option value="all">All Difficulty</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            {/* Random Question Button */}
            <button
              onClick={selectRandomQuestion}
              title="Pick random incomplete question"
              className="px-3 py-2.5 sm:py-3 bg-[#282828] hover:bg-[#3a3a3a] border border-gray-700 hover:border-[#ffa116] text-[#ffa116] rounded-lg transition-all flex items-center justify-center group"
            >
              <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        {/* Questions Table */}
        {loading ? (
          <div className="text-center py-8 sm:py-12">
            <div className="inline-block w-8 h-8 border-2 border-gray-700 border-t-[#ffa116] rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-400 text-xs sm:text-sm">Loading questions...</p>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="text-center py-8 sm:py-12">
            <svg className="w-10 sm:w-12 h-10 sm:h-12 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-base sm:text-lg font-medium text-white mb-1">No questions found</h3>
            <p className="text-gray-500 text-xs sm:text-sm">Try adjusting your filters or search term</p>
          </div>
        ) : (

          <div className="bg-[#282828] border border-gray-700 rounded-lg overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="px-3 sm:px-6 py-3 sm:py-4 text-left font-medium text-gray-400 uppercase tracking-wider w-12 sm:w-20">Status</th>
                  <th className="px-3 sm:px-6 py-3 sm:py-4 text-left font-medium text-gray-400 uppercase tracking-wider">Title</th>
                  <th className="px-3 sm:px-6 py-3 sm:py-4 text-left font-medium text-gray-400 uppercase tracking-wider w-20 sm:w-24">Difficulty</th>
                  <th className="hidden sm:table-cell px-6 py-4 text-left font-medium text-gray-400 uppercase tracking-wider">Acceptance</th>
                  <th className="hidden md:table-cell px-6 py-4 text-left font-medium text-gray-400 uppercase tracking-wider">Frequency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredQuestions.map((question, index) => {
                  const isCompleted = completedQuestions.includes(question.ID);
                  return (
                    <tr 
                      key={index} 
                      className="hover:bg-[#2b2b2b] transition-colors"
                    >
                      <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <button
                          onClick={() => toggleQuestionStatus(question.ID)}
                          className="w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center"
                          style={{
                            borderColor: isCompleted ? '#00b8a3' : '#4a5568',
                            backgroundColor: isCompleted ? '#00b8a3' : 'transparent'
                          }}
                        >
                          {isCompleted && (
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                      </td>
                      <td className="px-3 sm:px-6 py-3 sm:py-4">
                        <div className="flex items-center gap-1 sm:gap-3">
                          <span className={`font-medium text-xs sm:text-sm min-w-fit ${isCompleted ? 'text-gray-600 line-through' : 'text-gray-500'}`}>
                            {question.ID}.
                          </span>
                          <a
                            href={question.URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`hover:text-[#ffa116] transition-colors break-words ${
                              isCompleted ? 'text-gray-500 line-through' : 'text-white'
                            }`}
                          >
                            {question.Title}
                          </a>
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <span className={`text-xs sm:text-sm font-medium ${getDifficultyColor(question.Difficulty)}`}>
                          {question.Difficulty}
                        </span>
                      </td>
                      <td className="hidden sm:table-cell px-6 py-4 whitespace-nowrap text-gray-400">
                        {question['Acceptance %']}
                      </td>
                      <td className="hidden md:table-cell px-6 py-4 whitespace-nowrap text-gray-400">
                        {question['Frequency %']}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionList;
