import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, AlertCircle } from 'lucide-react';

const TITLES: Record<string, string> = {
  '/': '내 대시보드',
  '/history': '회의 기록',
  '/analytics': '통계/분석 대시보드',
  '/team': '팀 관리',
  '/settings': '설정',
};

interface HeaderProps {
  meetingTitle?: string;
  isLive?: boolean;
  onSearch?: (query: string) => void;
}

export default function Header({ meetingTitle, isLive, onSearch }: HeaderProps) {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const path = location.pathname;

  const title = meetingTitle || TITLES[path] || '내 대시보드';

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
        {isLive && <span className="status-badge status-live">Live</span>}
      </div>
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              onSearch?.(e.target.value);
            }}
            placeholder="회의, 팀원 검색..."
            className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-brand-500 w-64 transition-all"
          />
        </div>
        <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative">
          <div className="absolute top-2 right-2 w-2 h-2 bg-brand-500 rounded-full border-2 border-white"></div>
          <AlertCircle size={20} />
        </button>
      </div>
    </header>
  );
}
