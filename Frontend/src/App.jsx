import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthenticateWithRedirectCallback } from '@clerk/clerk-react';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { InterviewProvider } from './context/InterviewContext';
import CompanyList from './components/CompanyList';
import QuestionList from './components/QuestionList';
import Auth from './components/Auth';
import EmailVerification from './components/EmailVerification';
import ProtectedRoute from './components/ProtectedRoute';
import Privacy from './components/Privacy';
import Terms from './components/Terms';
import Help from './components/Help';
import TargetTrack from './components/TargetTrack';
import ComingSoon from './components/ComingSoon';
import StartInterview from './components/StartInterview';
import InterviewWorkspace from './components/InterviewWorkspace';
import InterviewFeedback from './components/InterviewFeedback';
import InterviewResult from './components/InterviewResult';
import NotFound from './components/NotFound';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import Profile from './components/Profile';
import CommunityComingSoon from './components/CommunityComingSoon';
import Notifications from './components/Notifications';
import SheetDetail from './components/SheetDetail';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <DataProvider>
          <InterviewProvider>
            <Routes>
              <Route path="/login" element={<Auth />} />
              <Route path="/signup" element={<Auth />} />
              <Route path="/sso-callback" element={<AuthenticateWithRedirectCallback signInFallbackRedirectUrl="/" signUpFallbackRedirectUrl="/" />} />
              <Route path="/verify-email" element={<EmailVerification />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/help" element={<Help />} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/u/:username" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/target-track" element={<ProtectedRoute><TargetTrack /></ProtectedRoute>} />
              <Route path="/plan/:planName" element={<ProtectedRoute><TargetTrack /></ProtectedRoute>} />
              <Route path="/coming-soon" element={<ComingSoon />} />
              <Route path="/community" element={<ProtectedRoute><CommunityComingSoon /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Protected Routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <CompanyList />
                </ProtectedRoute>
              } />

              <Route path="/company/:companyName" element={
                <ProtectedRoute>
                  <QuestionList />
                </ProtectedRoute>
              } />

              <Route path="/sheets/:sheetId" element={
                <ProtectedRoute>
                  <SheetDetail />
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

              <Route path="/interview/result" element={
                <ProtectedRoute>
                  <InterviewResult />
                </ProtectedRoute>
              } />
              <Route path="/interview/feedback" element={
                <ProtectedRoute>
                  <InterviewFeedback />
                </ProtectedRoute>
              } />
              <Route path="/interview/:id/result" element={
                <ProtectedRoute>
                  <InterviewResult />
                </ProtectedRoute>
              } />
              <Route path="/interview/:id/feedback" element={
                <ProtectedRoute>
                  <InterviewFeedback />
                </ProtectedRoute>
              } />
              <Route path="/interview/:id" element={
                <InterviewWorkspace />
              } />

              {/* 404 - Not Found */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </InterviewProvider>
        </DataProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
