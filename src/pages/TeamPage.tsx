import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserPlus, Trash2, Mail, MessageSquare } from 'lucide-react';
import { cn } from '../lib/utils';
import { User } from '../types';
import { getTeamMembers, saveTeamMembers } from '../store/dataStore';
import { getCurrentUser } from '../store/authStore';

export default function TeamPage() {
  const currentUser = getCurrentUser();
  const [teamMembers, setTeamMembers] = useState<User[]>([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<'leader' | 'member'>('member');

  useEffect(() => {
    setTeamMembers(getTeamMembers());
  }, []);

  const handleRemoveMember = (id: string) => {
    const updated = teamMembers.filter(m => m.id !== id);
    setTeamMembers(updated);
    saveTeamMembers(updated);
  };

  const handleInvite = () => {
    if (!inviteName.trim()) return;
    const newUser: User = {
      id: `u${Date.now()}`,
      name: inviteName,
      avatar: `https://picsum.photos/seed/${Date.now()}/100/100`,
      role: inviteRole,
    };
    const updated = [...teamMembers, newUser];
    setTeamMembers(updated);
    saveTeamMembers(updated);
    setShowInviteModal(false);
    setInviteName('');
    setInviteRole('member');
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col gap-6"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold text-slate-900">팀원 목록</h3>
          <button
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl font-medium shadow-lg shadow-brand-600/20 hover:bg-brand-700 transition-all"
          >
            <UserPlus size={18} />
            팀원 초대
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teamMembers.map(member => (
            <div key={member.id} className="data-card flex flex-col items-center text-center relative group">
              {member.id !== currentUser?.id && (
                <button
                  onClick={() => handleRemoveMember(member.id)}
                  className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={18} />
                </button>
              )}
              <img src={member.avatar} alt={member.name} className="w-20 h-20 rounded-full mb-4 border-4 border-slate-50 shadow-sm" referrerPolicy="no-referrer" />
              <h4 className="text-lg font-bold text-slate-900">{member.name}</h4>
              <span className={cn(
                'mt-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider',
                member.role === 'leader' ? 'bg-brand-100 text-brand-600' : 'bg-slate-100 text-slate-600'
              )}>
                {member.role === 'leader' ? 'Leader' : 'Member'}
              </span>
              <div className="mt-6 w-full pt-4 border-t border-slate-100 flex justify-center gap-4">
                <button className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all"><Mail size={18} /></button>
                <button className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all"><MessageSquare size={18} /></button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Invite Modal */}
      <AnimatePresence>
        {showInviteModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[32px] w-full max-w-md overflow-hidden flex flex-col shadow-2xl p-8"
            >
              <h3 className="text-2xl font-bold text-slate-900 mb-6">팀원 초대</h3>
              <div className="space-y-4 mb-8">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">이름</label>
                  <input
                    type="text"
                    value={inviteName}
                    onChange={e => setInviteName(e.target.value)}
                    placeholder="예: 최지우"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">역할</label>
                  <select
                    value={inviteRole}
                    onChange={e => setInviteRole(e.target.value as 'leader' | 'member')}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value="member">팀원 (Member)</option>
                    <option value="leader">리더 (Leader)</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setShowInviteModal(false)} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all">취소</button>
                <button onClick={handleInvite} className="flex-1 py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-600/20">초대하기</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
