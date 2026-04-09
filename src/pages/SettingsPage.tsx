import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, Bot, Shield } from 'lucide-react';
import { cn } from '../lib/utils';

export default function SettingsPage() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [aiStrictness, setAiStrictness] = useState('medium');

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex flex-col gap-6 max-w-3xl"
    >
      <div className="mb-4">
        <h3 className="text-2xl font-bold text-slate-900">환경 설정</h3>
        <p className="text-slate-500 mt-1">TeamFlow 플랫폼 및 AI 퍼실리테이터 설정을 관리합니다.</p>
      </div>

      <div className="data-card flex flex-col gap-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
            <Bell size={24} />
          </div>
          <div className="flex-1">
            <h4 className="text-lg font-bold text-slate-900">알림 설정</h4>
            <p className="text-sm text-slate-500">회의 시작 전 및 AI 리포트 생성 시 알림을 받습니다.</p>
          </div>
          <button
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            className={cn(
              'w-12 h-6 rounded-full transition-colors relative',
              notificationsEnabled ? 'bg-brand-500' : 'bg-slate-200'
            )}
          >
            <div className={cn(
              'w-4 h-4 bg-white rounded-full absolute top-1 transition-transform',
              notificationsEnabled ? 'translate-x-7' : 'translate-x-1'
            )} />
          </button>
        </div>

        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shrink-0">
            <Bot size={24} />
          </div>
          <div className="flex-1">
            <h4 className="text-lg font-bold text-slate-900">AI 퍼실리테이터 개입 수준</h4>
            <p className="text-sm text-slate-500">AI가 회의에 개입하는 빈도와 엄격함을 설정합니다.</p>
          </div>
          <select
            value={aiStrictness}
            onChange={e => setAiStrictness(e.target.value)}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none"
          >
            <option value="low">낮음 (최소 개입)</option>
            <option value="medium">보통 (권장)</option>
            <option value="high">높음 (적극적 개입)</option>
          </select>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
            <Shield size={24} />
          </div>
          <div className="flex-1">
            <h4 className="text-lg font-bold text-slate-900">데이터 프라이버시</h4>
            <p className="text-sm text-slate-500">회의 데이터 분석 및 AI 학습 활용 동의 설정입니다.</p>
          </div>
          <button className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all">
            권한 관리
          </button>
        </div>
      </div>
    </motion.div>
  );
}
