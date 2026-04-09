import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Video, Clock, Users, Plus, Trash2, ChevronRight, Mic, VideoIcon,
  ListChecks, UserPlus, Play, GripVertical,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Meeting, User } from '../types';
import { getMeetingById, updateMeeting, getTeamMembers } from '../store/dataStore';

export default function MeetingSetupPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [agendaItems, setAgendaItems] = useState<string[]>([]);
  const [newAgendaItem, setNewAgendaItem] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState<User[]>([]);
  const [allMembers, setAllMembers] = useState<User[]>([]);
  const [showInvite, setShowInvite] = useState(false);
  const [step, setStep] = useState<'agenda' | 'participants' | 'ready'>('agenda');

  useEffect(() => {
    if (!id) return;
    const m = getMeetingById(id);
    if (!m) {
      navigate('/');
      return;
    }
    setMeeting(m);
    setAgendaItems(m.agenda || []);
    setSelectedParticipants(m.participants || []);
    setAllMembers(getTeamMembers());
  }, [id]);

  if (!meeting) return null;

  const addAgendaItem = () => {
    if (!newAgendaItem.trim()) return;
    setAgendaItems([...agendaItems, newAgendaItem.trim()]);
    setNewAgendaItem('');
  };

  const removeAgendaItem = (index: number) => {
    setAgendaItems(agendaItems.filter((_, i) => i !== index));
  };

  const toggleParticipant = (user: User) => {
    const exists = selectedParticipants.find(p => p.id === user.id);
    if (exists) {
      setSelectedParticipants(selectedParticipants.filter(p => p.id !== user.id));
    } else {
      setSelectedParticipants([...selectedParticipants, user]);
    }
  };

  const handleStartMeeting = () => {
    const updated: Meeting = {
      ...meeting,
      status: 'live',
      agenda: agendaItems,
      participants: selectedParticipants,
    };
    updateMeeting(updated);
    navigate(`/meeting/${meeting.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      {/* Meeting Header */}
      <div className="data-card mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center">
            <Video size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{meeting.title}</h2>
            <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
              <span className="flex items-center gap-1"><Clock size={14} /> {meeting.date} {meeting.time}</span>
              <span>{meeting.duration}</span>
              <span className="flex items-center gap-1"><Users size={14} /> {selectedParticipants.length}명</span>
            </div>
          </div>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center gap-2 mt-6">
          {['agenda', 'participants', 'ready'].map((s, i) => (
            <React.Fragment key={s}>
              <button
                onClick={() => setStep(s as any)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  step === s ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                )}
              >
                <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
                  {i + 1}
                </span>
                {s === 'agenda' ? '안건 설정' : s === 'participants' ? '참가자 초대' : '회의 준비'}
              </button>
              {i < 2 && <ChevronRight size={16} className="text-slate-300" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step Content */}
      {step === 'agenda' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="data-card">
          <div className="flex items-center gap-2 mb-6">
            <ListChecks size={20} className="text-brand-500" />
            <h3 className="text-lg font-bold text-slate-900">안건 설정</h3>
          </div>

          <div className="space-y-3 mb-6">
            {agendaItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                <GripVertical size={16} className="text-slate-300" />
                <span className="w-8 h-8 bg-brand-100 text-brand-600 rounded-lg flex items-center justify-center text-sm font-bold shrink-0">
                  {i + 1}
                </span>
                <span className="flex-1 text-sm text-slate-700 font-medium">{item}</span>
                <button
                  onClick={() => removeAgendaItem(i)}
                  className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <input
              type="text"
              value={newAgendaItem}
              onChange={e => setNewAgendaItem(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addAgendaItem()}
              placeholder="새 안건을 입력하세요..."
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
            />
            <button
              onClick={addAgendaItem}
              className="px-4 py-3 bg-brand-600 text-white rounded-xl font-medium hover:bg-brand-700 transition-all"
            >
              <Plus size={18} />
            </button>
          </div>

          <div className="flex justify-end mt-8">
            <button
              onClick={() => setStep('participants')}
              className="px-6 py-3 bg-brand-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-brand-700 transition-all"
            >
              다음: 참가자 초대 <ChevronRight size={18} />
            </button>
          </div>
        </motion.div>
      )}

      {step === 'participants' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="data-card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <UserPlus size={20} className="text-brand-500" />
              <h3 className="text-lg font-bold text-slate-900">참가자 초대</h3>
            </div>
            <span className="text-sm text-slate-500">{selectedParticipants.length}명 선택됨</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {allMembers.map(member => {
              const isSelected = selectedParticipants.some(p => p.id === member.id);
              return (
                <button
                  key={member.id}
                  onClick={() => toggleParticipant(member)}
                  className={cn(
                    'flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left',
                    isSelected
                      ? 'border-brand-500 bg-brand-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  )}
                >
                  <img src={member.avatar} className="w-10 h-10 rounded-full" alt={member.name} referrerPolicy="no-referrer" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">{member.name}</p>
                    <p className="text-xs text-slate-500">{member.role === 'leader' ? '팀 리더' : '팀원'}</p>
                  </div>
                  <div className={cn(
                    'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all',
                    isSelected ? 'border-brand-500 bg-brand-500' : 'border-slate-300'
                  )}>
                    {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-between mt-8">
            <button
              onClick={() => setStep('agenda')}
              className="px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all"
            >
              이전
            </button>
            <button
              onClick={() => setStep('ready')}
              className="px-6 py-3 bg-brand-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-brand-700 transition-all"
            >
              다음: 회의 준비 <ChevronRight size={18} />
            </button>
          </div>
        </motion.div>
      )}

      {step === 'ready' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="data-card">
          <div className="flex items-center gap-2 mb-6">
            <Play size={20} className="text-brand-500" />
            <h3 className="text-lg font-bold text-slate-900">회의 준비 완료</h3>
          </div>

          {/* Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">안건 ({agendaItems.length}개)</h5>
              <ul className="space-y-2">
                {agendaItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="w-5 h-5 bg-brand-100 text-brand-600 rounded text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">{i + 1}</span>
                    {item}
                  </li>
                ))}
                {agendaItems.length === 0 && <li className="text-sm text-slate-400">안건이 설정되지 않았습니다</li>}
              </ul>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">참가자 ({selectedParticipants.length}명)</h5>
              <div className="space-y-2">
                {selectedParticipants.map(p => (
                  <div key={p.id} className="flex items-center gap-2">
                    <img src={p.avatar} className="w-7 h-7 rounded-full" alt={p.name} referrerPolicy="no-referrer" />
                    <span className="text-sm text-slate-700 font-medium">{p.name}</span>
                    {p.role === 'leader' && <span className="text-[10px] bg-brand-100 text-brand-600 px-1.5 py-0.5 rounded font-bold uppercase">Leader</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Camera / Mic Preview Placeholder */}
          <div className="bg-slate-900 rounded-2xl p-8 mb-8 flex flex-col items-center justify-center min-h-[200px]">
            <div className="flex gap-4 mb-4">
              <div className="w-16 h-16 bg-slate-700 rounded-2xl flex items-center justify-center text-slate-400">
                <VideoIcon size={32} />
              </div>
              <div className="w-16 h-16 bg-slate-700 rounded-2xl flex items-center justify-center text-slate-400">
                <Mic size={32} />
              </div>
            </div>
            <p className="text-slate-400 text-sm">카메라와 마이크가 준비되었습니다</p>
            <p className="text-slate-500 text-xs mt-1">회의에 입장하면 자동으로 활성화됩니다</p>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setStep('participants')}
              className="px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all"
            >
              이전
            </button>
            <button
              onClick={handleStartMeeting}
              className="px-8 py-3 bg-brand-600 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-brand-600/20 hover:bg-brand-700 transition-all text-lg"
            >
              <Play size={20} />
              회의 시작하기
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
