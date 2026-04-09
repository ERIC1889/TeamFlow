import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { History, CheckCircle2, Video } from 'lucide-react';
import { Meeting } from '../types';
import { getMeetings } from '../store/dataStore';

export default function HistoryPage() {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);

  useEffect(() => {
    setMeetings(getMeetings().filter(m => m.status === 'completed'));
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex flex-col gap-6"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-2xl font-bold text-slate-900">과거 회의 아카이브</h3>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/analytics')}
            className="px-4 py-2 bg-brand-600 text-white rounded-xl text-sm font-medium hover:bg-brand-700 transition-all"
          >
            통계/분석 대시보드
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {meetings.map(m => (
          <div key={m.id} className="data-card">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
                  <History size={28} />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-slate-900">{m.title}</h4>
                  <p className="text-sm text-slate-500">{m.date} {m.time && `${m.time}`} | {m.duration} | {m.participants.length}명 참여</p>
                </div>
              </div>
              <button
                onClick={() => navigate(`/history/${m.id}`)}
                className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
              >
                리포트 보기
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">AI 요약</h5>
                <p className="text-sm text-slate-700 leading-relaxed">{m.summary || m.analysis?.summary || '요약 없음'}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">주요 결정 사항</h5>
                <ul className="text-sm text-slate-700 space-y-1">
                  {(m.analysis?.decisions || []).slice(0, 3).map((d, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-green-500 mt-1 shrink-0" />
                      {d}
                    </li>
                  ))}
                  {(!m.analysis?.decisions || m.analysis.decisions.length === 0) && (
                    <li className="text-slate-400">기록 없음</li>
                  )}
                </ul>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">팀 분위기</h5>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 w-[75%]"></div>
                  </div>
                  <span className="text-xs font-bold text-emerald-600">75% 긍정</span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {meetings.length === 0 && (
          <div className="data-card text-center py-12 text-slate-400">
            <Video size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-medium">완료된 회의가 없습니다</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
