import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Video, BarChart3, Smile, CheckCircle2, Plus, Clock, MoreVertical,
} from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import { cn } from '../lib/utils';
import { Meeting, User } from '../types';
import { getMeetings, saveMeetings, getTeamMembers } from '../store/dataStore';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newMeetingTitle, setNewMeetingTitle] = useState('');
  const [newMeetingAgenda, setNewMeetingAgenda] = useState('');
  const [newMeetingDate, setNewMeetingDate] = useState(new Date().toISOString().split('T')[0]);
  const [newMeetingTime, setNewMeetingTime] = useState('14:00');
  const [newMeetingDuration, setNewMeetingDuration] = useState('60');

  useEffect(() => {
    setMeetings(getMeetings());
  }, []);

  const completedMeetings = meetings.filter(m => m.status === 'completed');
  const totalActionItems = completedMeetings.reduce((sum, m) => sum + (m.analysis?.actionItems?.length || 0), 0);
  const completedActionItems = completedMeetings.reduce(
    (sum, m) => sum + (m.analysis?.actionItems?.filter(a => a.completed).length || 0), 0
  );

  const handleCreateMeeting = () => {
    if (!newMeetingTitle.trim()) return;
    const teamMembers = getTeamMembers();
    const newMeeting: Meeting = {
      id: `m${Date.now()}`,
      title: newMeetingTitle,
      date: newMeetingDate,
      time: newMeetingTime,
      duration: `${newMeetingDuration}분`,
      participants: teamMembers,
      status: 'upcoming',
      agenda: newMeetingAgenda.split('\n').filter(a => a.trim() !== ''),
    };
    const updated = [newMeeting, ...meetings];
    setMeetings(updated);
    saveMeetings(updated);
    setShowCreateModal(false);
    setNewMeetingTitle('');
    setNewMeetingAgenda('');
    // Navigate to setup page
    navigate(`/meeting/setup/${newMeeting.id}`);
  };

  const handleJoinMeeting = (meeting: Meeting) => {
    if (meeting.status === 'live') {
      navigate(`/meeting/${meeting.id}`);
    } else {
      navigate(`/meeting/setup/${meeting.id}`);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-8"
      >
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="이번 주 회의" value={`${meetings.length}회`} trend="+2회" icon={Video} color="bg-blue-500" />
          <StatCard label="평균 참여도" value="84%" trend="+5%" icon={BarChart3} color="bg-indigo-500" />
          <StatCard label="팀 심리적 안정감" value="매우 높음" icon={Smile} color="bg-emerald-500" />
          <StatCard label="완료된 액션 아이템" value={`${completedActionItems}/${totalActionItems}`} trend={totalActionItems > 0 ? `${Math.round((completedActionItems / totalActionItems) * 100)}%` : '0%'} icon={CheckCircle2} color="bg-amber-500" />
        </div>

        {/* Meetings List */}
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-slate-900">진행 중 및 예정된 회의</h3>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl font-medium shadow-lg shadow-brand-600/20 hover:bg-brand-700 transition-all"
            >
              <Plus size={18} />
              새 회의 생성
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {meetings.filter(m => m.status !== 'completed').map(m => (
              <div key={m.id} className="data-card flex items-center justify-between group">
                <div className="flex items-center gap-6">
                  <div className={cn(
                    'w-12 h-12 rounded-2xl flex items-center justify-center',
                    m.status === 'live' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'
                  )}>
                    <Video size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">{m.title}</h4>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Clock size={14} /> {m.date} {m.time && `${m.time}`} | {m.duration}
                      </span>
                      <div className="flex -space-x-2">
                        {m.participants.slice(0, 4).map(p => (
                          <img key={p.id} src={p.avatar} className="w-6 h-6 rounded-full border-2 border-white" alt={p.name} referrerPolicy="no-referrer" />
                        ))}
                        {m.participants.length > 4 && (
                          <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] text-slate-600 font-bold">
                            +{m.participants.length - 4}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={cn('status-badge', `status-${m.status}`)}>
                    {m.status === 'live' ? '진행 중' : '예정'}
                  </span>
                  <button
                    onClick={() => handleJoinMeeting(m)}
                    className="px-6 py-2 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-all"
                  >
                    {m.status === 'live' ? '참여하기' : '준비하기'}
                  </button>
                </div>
              </div>
            ))}
            {meetings.filter(m => m.status !== 'completed').length === 0 && (
              <div className="data-card text-center py-12 text-slate-400">
                <Video size={48} className="mx-auto mb-4 opacity-30" />
                <p className="font-medium">예정된 회의가 없습니다</p>
                <p className="text-sm mt-1">새 회의를 생성해 보세요</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Create Meeting Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[32px] w-full max-w-lg overflow-hidden flex flex-col shadow-2xl p-8"
            >
              <h3 className="text-2xl font-bold text-slate-900 mb-6">새 회의 생성</h3>

              <div className="space-y-4 mb-8">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">회의 제목</label>
                  <input
                    type="text"
                    value={newMeetingTitle}
                    onChange={e => setNewMeetingTitle(e.target.value)}
                    placeholder="예: 주간 마케팅 싱크"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">날짜</label>
                    <input
                      type="date"
                      value={newMeetingDate}
                      onChange={e => setNewMeetingDate(e.target.value)}
                      className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">시간</label>
                    <input
                      type="time"
                      value={newMeetingTime}
                      onChange={e => setNewMeetingTime(e.target.value)}
                      className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">소요 시간</label>
                    <select
                      value={newMeetingDuration}
                      onChange={e => setNewMeetingDuration(e.target.value)}
                      className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    >
                      <option value="15">15분</option>
                      <option value="30">30분</option>
                      <option value="45">45분</option>
                      <option value="60">60분</option>
                      <option value="90">90분</option>
                      <option value="120">120분</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">안건 (줄바꿈으로 구분)</label>
                  <textarea
                    value={newMeetingAgenda}
                    onChange={e => setNewMeetingAgenda(e.target.value)}
                    placeholder="1. 지난주 성과 리뷰&#10;2. 이번주 목표 설정"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none h-32 resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all"
                >
                  취소
                </button>
                <button
                  onClick={handleCreateMeeting}
                  className="flex-1 py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-600/20"
                >
                  생성하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
