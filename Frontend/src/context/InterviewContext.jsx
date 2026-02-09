import React, { createContext, useContext, useState } from 'react';

const InterviewContext = createContext();

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within InterviewProvider');
  }
  return context;
};

export const InterviewProvider = ({ children }) => {
  const [interviewSession, setInterviewSession] = useState({
    isActive: false,
    hasCompleted: false,
    company: null,
    difficulty: null,
  });

  const startInterview = (company, difficulty) => {
    setInterviewSession({
      isActive: true,
      hasCompleted: false,
      company,
      difficulty,
    });
  };

  const endInterview = () => {
    setInterviewSession(prev => ({
      ...prev,
      isActive: false,
      hasCompleted: true,
    }));
  };

  const resetInterview = () => {
    setInterviewSession({
      isActive: false,
      hasCompleted: false,
      company: null,
      difficulty: null,
    });
  };

  return (
    <InterviewContext.Provider 
      value={{ 
        interviewSession, 
        startInterview, 
        endInterview, 
        resetInterview 
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
};
