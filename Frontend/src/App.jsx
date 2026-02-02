import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import CompanyList from './components/CompanyList';
import QuestionList from './components/QuestionList';
import Auth from './components/Auth';
import EmailVerification from './components/EmailVerification';
import ProtectedRoute from './components/ProtectedRoute';
import Privacy from './components/Privacy';
import Terms from './components/Terms';
import Help from './components/Help';
import TargetTrack from './components/TargetTrack';
import StartInterview from './components/StartInterview';
import InterviewWorkspace from './components/InterviewWorkspace';
import InterviewFeedback from './components/InterviewFeedback';
import SSOCallback from './components/SSOCallback';
import './App.css';
import { SignedIn, SignedOut, SignInButton, UserButton, AuthenticateWithRedirectCallback } from '@clerk/clerk-react';

function App() {
  return (
    <Router>
      <AuthProvider>
        <DataProvider>
          <Routes>
            <Route path="/login" element={<Auth />} />
            <Route path="/signup" element={<Auth />} />
            <Route path="/verify-email" element={<EmailVerification />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/help" element={<Help />} />
            <Route path="/target-track" element={<TargetTrack />} />
            <Route path="/sso-callback" element={
              <>
                <SSOCallback />
                <AuthenticateWithRedirectCallback />
              </>
            } />
            
            {/* Protected Routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <CompanyList />
              </ProtectedRoute>
            } />
            
            <Route path="/:companyName" element={
              <ProtectedRoute>
                <QuestionList />
              </ProtectedRoute>
            } />
            
            <Route path="/start-interview" element={
              <ProtectedRoute>
                <StartInterview />
              </ProtectedRoute>
            } />
            
            <Route path="/interview" element={
              <InterviewWorkspace />
            } />

            <Route path="/interview/feedback" element={
              <ProtectedRoute>
                <InterviewFeedback />
              </ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
