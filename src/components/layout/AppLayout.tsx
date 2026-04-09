import React from 'react';
import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { getCurrentUser, logout } from '../../store/authStore';
import { User } from '../../types';

interface AppLayoutProps {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
}

export default function AppLayout({ currentUser, setCurrentUser }: AppLayoutProps) {
  const navigate = useNavigate();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar currentUser={currentUser} onLogout={handleLogout} />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
