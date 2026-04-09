import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  History,
  Users,
  Settings,
  BrainCircuit,
  BarChart3,
  LogOut,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { User } from '../../types';

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any; label: string; active?: boolean; onClick?: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      'flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200',
      active ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30' : 'text-slate-500 hover:bg-slate-100'
    )}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

interface SidebarProps {
  currentUser: User;
  onLogout: () => void;
}

export default function Sidebar({ currentUser, onLogout }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col gap-8 shrink-0">
      <div className="flex items-center gap-2 px-2">
        <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-600/20">
          <BrainCircuit size={24} />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">TeamFlow</h1>
      </div>

      <nav className="flex flex-col gap-2 flex-1">
        <SidebarItem icon={LayoutDashboard} label="대시보드" active={path === '/'} onClick={() => navigate('/')} />
        <SidebarItem icon={History} label="회의 기록" active={path === '/history'} onClick={() => navigate('/history')} />
        <SidebarItem icon={BarChart3} label="통계/분석" active={path === '/analytics'} onClick={() => navigate('/analytics')} />
        <SidebarItem icon={Users} label="팀 관리" active={path === '/team'} onClick={() => navigate('/team')} />
        <SidebarItem icon={Settings} label="설정" active={path === '/settings'} onClick={() => navigate('/settings')} />
      </nav>

      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
        <div className="flex items-center gap-3 mb-3">
          <img src={currentUser.avatar} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="Profile" referrerPolicy="no-referrer" />
          <div>
            <p className="text-sm font-bold text-slate-900">{currentUser.name}</p>
            <p className="text-xs text-slate-500">{currentUser.role === 'leader' ? '팀 리더' : '팀원'}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full py-2 text-xs font-medium text-slate-600 hover:text-red-600 transition-colors flex items-center justify-center gap-1"
        >
          <LogOut size={14} />
          로그아웃
        </button>
      </div>
    </aside>
  );
}
