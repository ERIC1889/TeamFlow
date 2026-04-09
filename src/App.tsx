import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import DashboardPage from './pages/DashboardPage';
import MeetingSetupPage from './pages/MeetingSetupPage';
import MeetingPage from './pages/MeetingPage';
import MeetingDetailPage from './pages/MeetingDetailPage';
import HistoryPage from './pages/HistoryPage';
import AnalyticsPage from './pages/AnalyticsPage';
import TeamPage from './pages/TeamPage';
import SettingsPage from './pages/SettingsPage';
import { getCurrentUser } from './store/authStore';
import { User } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes */}
        <Route
          path="/login"
          element={currentUser ? <Navigate to="/" replace /> : <LoginPage setCurrentUser={setCurrentUser} />}
        />
        <Route
          path="/signup"
          element={currentUser ? <Navigate to="/" replace /> : <SignupPage setCurrentUser={setCurrentUser} />}
        />

        {/* Protected routes */}
        <Route element={<AppLayout currentUser={currentUser} setCurrentUser={setCurrentUser} />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/meeting/setup/:id" element={<MeetingSetupPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/history/:id" element={<MeetingDetailPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* Meeting page (full screen, no sidebar) */}
        <Route
          path="/meeting/:id"
          element={currentUser ? <MeetingPage /> : <Navigate to="/login" replace />}
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to={currentUser ? '/' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
