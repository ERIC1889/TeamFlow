import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  FileText, BarChart3, Smile, CheckCircle2, BrainCircuit,
  Clock, Users, ChevronLeft, Download, Link2, ArrowLeft,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar,
} from 'recharts';
import { cn } from '../lib/utils';
import { Meeting } from '../types';
import { getMeetingById, updateMeeting } from '../store/dataStore';

const COLORS = ['#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899'];

export default function MeetingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'contribution' | 'emotion'>('summary');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    const m = getMeetingById(id);
    if (!m) { navigate('/history'); return; }
    setMeeting(m);
  }, [id]);

  if (!meeting) return null;

  const analysis = meeting.analysis;

  const handleToggleActionItem = (itemId: string) => {
    if (!analysis) return;
    const updated = {
      ...meeting,
      analysis: {
        ...analysis,
        actionItems: analysis.actionItems.map(a =>
          a.id === itemId ? { ...a, completed: !a.completed } : a
        ),
      },
    };
    setMeeting(updated);
    updateMeeting(updated);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tabs = [
    { key: 'summary', label: '회의록', icon: FileText },
    { key: 'contribution', label: '기여도 리포트', icon: BarChart3 },
    { key: 'emotion', label: '감정 분석', icon: Smile },
  ] as const;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto"
    >
      {/* Back + Header */}
      <button
        onClick={() => navigate('/history')}
        className="flex items-center gap-2 text-slate-500 hover:text-brand-600 transition-colors mb-6 text-sm font-medium"
      >
        <ArrowLeft size={16} /> 회의 기록으로 돌아가기
      </button>

      <div className="data-card mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-brand-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-brand-600/20">
              <BrainCircuit size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{meeting.title}</h2>
              <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                <span className="flex items-center gap-1"><Clock size={14} /> {meeting.date} {meeting.time}</span>
                <span>{meeting.duration}</span>
                <span className="flex items-center gap-1"><Users size={14} /> {meeting.participants.length}명 참여</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyLink}
              className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all flex items-center gap-2"
            >
              <Link2 size={16} />
              {copied ? '복사됨!' : '링크 복사'}
            </button>
            <button className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all flex items-center gap-2">
              <Download size={16} />
              PDF 저장
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all',
              activeTab === tab.key
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20'
                : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200'
            )}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'summary' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="data-card">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">AI 회의 요약</h4>
            <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {analysis?.summary || '요약을 생성할 수 없습니다.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="data-card">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">결정 사항</h4>
              <ul className="space-y-2">
                {analysis?.decisions?.map((d, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 size={16} className="text-green-500 mt-0.5 shrink-0" />
                    {d}
                  </li>
                )) || <li className="text-sm text-slate-400">결정된 사항이 없습니다.</li>}
              </ul>
            </div>
            <div className="data-card">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">팀 분위기</h4>
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center gap-3">
                <Smile className="text-emerald-500" size={24} />
                <div>
                  <p className="text-sm font-bold text-emerald-700">{analysis?.sentiment || '분석 없음'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="data-card">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">액션 아이템</h4>
            <div className="space-y-3">
              {analysis?.actionItems?.map((item, i) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleActionItem(item.id)}
                      className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center transition-all',
                        item.completed ? 'bg-green-500 text-white' : 'bg-white text-brand-600 shadow-sm border border-slate-200'
                      )}
                    >
                      {item.completed ? <CheckCircle2 size={16} /> : <span className="text-sm font-bold">{i + 1}</span>}
                    </button>
                    <div>
                      <p className={cn('text-sm font-bold', item.completed ? 'text-slate-400 line-through' : 'text-slate-900')}>
                        {item.task}
                      </p>
                      <p className="text-[10px] text-slate-500">담당자: {item.assignee}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-brand-600 bg-brand-50 px-2 py-1 rounded uppercase">
                    DUE: {item.dueDate}
                  </span>
                </div>
              )) || <p className="text-sm text-slate-400">할 일이 정의되지 않았습니다.</p>}
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'contribution' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="data-card">
              <h4 className="text-sm font-bold text-slate-900 mb-4">참가자별 발언 비율</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analysis?.participationData || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, value }) => `${name} ${value}%`}
                    >
                      {(analysis?.participationData || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="data-card">
              <h4 className="text-sm font-bold text-slate-900 mb-4">발언량 비교</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis?.participationData || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {(analysis?.participationData || []).map((entry, index) => (
                        <Cell key={`bar-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="data-card">
            <h4 className="text-sm font-bold text-slate-900 mb-4">참가자별 상세</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {meeting.participants.map((p, i) => {
                const pData = analysis?.participationData?.find(pd => pd.name === p.name);
                return (
                  <div key={p.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                    <img src={p.avatar} className="w-12 h-12 rounded-full mx-auto mb-2 border-2 border-white shadow-sm" alt={p.name} referrerPolicy="no-referrer" />
                    <p className="text-sm font-bold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.role === 'leader' ? '팀 리더' : '팀원'}</p>
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <p className="text-2xl font-bold" style={{ color: COLORS[i % COLORS.length] }}>
                        {pData?.value || 0}%
                      </p>
                      <p className="text-[10px] text-slate-400">발언 점유율</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'emotion' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="data-card">
            <h4 className="text-sm font-bold text-slate-900 mb-4">회의 중 감정 변화 추이</h4>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analysis?.emotionData || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="positive" name="긍정" stroke="#10b981" strokeWidth={3} dot />
                  <Line type="monotone" dataKey="neutral" name="중립" stroke="#6366f1" strokeWidth={3} dot />
                  <Line type="monotone" dataKey="negative" name="부정" stroke="#ef4444" strokeWidth={3} dot />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(() => {
              const data = analysis?.emotionData || [];
              const avgPos = data.length > 0 ? Math.round(data.reduce((s, d) => s + d.positive, 0) / data.length) : 0;
              const avgNeu = data.length > 0 ? Math.round(data.reduce((s, d) => s + d.neutral, 0) / data.length) : 0;
              const avgNeg = data.length > 0 ? Math.round(data.reduce((s, d) => s + d.negative, 0) / data.length) : 0;
              return [
                { label: '평균 긍정', value: `${avgPos}%`, color: 'emerald', icon: '😊' },
                { label: '평균 중립', value: `${avgNeu}%`, color: 'indigo', icon: '😐' },
                { label: '평균 부정', value: `${avgNeg}%`, color: 'red', icon: '😟' },
              ].map((item, i) => (
                <div key={i} className="data-card text-center">
                  <span className="text-4xl mb-2 block">{item.icon}</span>
                  <p className="text-3xl font-bold text-slate-900">{item.value}</p>
                  <p className="text-sm text-slate-500 mt-1">{item.label}</p>
                </div>
              ));
            })()}
          </div>

          <div className="data-card">
            <h4 className="text-sm font-bold text-slate-900 mb-4">전체 분위기 분석</h4>
            <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                  <BrainCircuit size={24} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-800 mb-1">AI 분위기 진단</p>
                  <p className="text-sm text-emerald-700 leading-relaxed">
                    {analysis?.sentiment || '이 회의의 전반적인 분위기는 긍정적이었으며, 참가자들 간의 건설적인 토론이 이루어졌습니다.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
