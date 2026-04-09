import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3, TrendingUp, Users, Clock, CheckCircle2, Smile,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie,
} from 'recharts';
import StatCard from '../components/ui/StatCard';
import { Meeting } from '../types';
import { getMeetings } from '../store/dataStore';

const COLORS = ['#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b'];

export default function AnalyticsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);

  useEffect(() => {
    setMeetings(getMeetings());
  }, []);

  const completed = meetings.filter(m => m.status === 'completed');
  const totalMeetings = meetings.length;
  const avgDuration = completed.length > 0
    ? Math.round(completed.reduce((s, m) => s + parseInt(m.duration) || 0, 0) / completed.length)
    : 0;
  const totalActionItems = completed.reduce((s, m) => s + (m.analysis?.actionItems?.length || 0), 0);
  const completedItems = completed.reduce((s, m) => s + (m.analysis?.actionItems?.filter(a => a.completed).length || 0), 0);

  // Weekly meeting trend (mock)
  const weeklyTrend = [
    { week: '1주차', count: 3 },
    { week: '2주차', count: 5 },
    { week: '3주차', count: 4 },
    { week: '4주차', count: completed.length || 2 },
  ];

  // Participation by member across all meetings
  const memberParticipation: Record<string, number[]> = {};
  completed.forEach(m => {
    m.analysis?.participationData?.forEach(p => {
      if (!memberParticipation[p.name]) memberParticipation[p.name] = [];
      memberParticipation[p.name].push(p.value);
    });
  });
  const avgParticipation = Object.entries(memberParticipation).map(([name, values], i) => ({
    name,
    avgValue: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
    color: COLORS[i % COLORS.length],
  }));

  // Emotion trend across meetings
  const emotionTrend = completed.map(m => {
    const data = m.analysis?.emotionData || [];
    const avgPos = data.length > 0 ? Math.round(data.reduce((s, d) => s + d.positive, 0) / data.length) : 50;
    const avgNeg = data.length > 0 ? Math.round(data.reduce((s, d) => s + d.negative, 0) / data.length) : 10;
    return {
      meeting: m.title.length > 10 ? m.title.slice(0, 10) + '...' : m.title,
      긍정: avgPos,
      부정: avgNeg,
    };
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-8"
    >
      <div>
        <h3 className="text-2xl font-bold text-slate-900">통계/분석 대시보드</h3>
        <p className="text-slate-500 mt-1">팀의 회의 현황과 협업 품질을 한눈에 확인하세요.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="전체 회의 수" value={`${totalMeetings}회`} icon={BarChart3} color="bg-blue-500" />
        <StatCard label="평균 회의 시간" value={`${avgDuration}분`} icon={Clock} color="bg-indigo-500" />
        <StatCard label="액션 아이템 완료율" value={totalActionItems > 0 ? `${Math.round((completedItems / totalActionItems) * 100)}%` : '0%'} trend={`${completedItems}/${totalActionItems}`} icon={CheckCircle2} color="bg-emerald-500" />
        <StatCard label="팀 평균 긍정률" value={emotionTrend.length > 0 ? `${Math.round(emotionTrend.reduce((s, e) => s + e.긍정, 0) / emotionTrend.length)}%` : '0%'} icon={Smile} color="bg-amber-500" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="data-card">
          <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-brand-500" /> 주간 회의 횟수 추이
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="회의 수" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="data-card">
          <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Users size={16} className="text-brand-500" /> 팀원별 평균 참여도
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={avgParticipation} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={60} />
                <Tooltip />
                <Bar dataKey="avgValue" name="평균 참여율 (%)" radius={[0, 8, 8, 0]}>
                  {avgParticipation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="data-card">
        <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Smile size={16} className="text-brand-500" /> 회의별 감정 트렌드
        </h4>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={emotionTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="meeting" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="긍정" stroke="#10b981" strokeWidth={3} dot />
              <Line type="monotone" dataKey="부정" stroke="#ef4444" strokeWidth={3} dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}
