import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BrainCircuit, Mail, Lock, LogIn, Eye, EyeOff } from 'lucide-react';
import { login } from '../../store/authStore';
import { User } from '../../types';

interface LoginPageProps {
  setCurrentUser: (user: User | null) => void;
}

export default function LoginPage({ setCurrentUser }: LoginPageProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('이메일과 비밀번호를 입력해주세요.');
      return;
    }
    const user = login(email, password);
    if (user) {
      setCurrentUser(user);
      navigate('/', { replace: true });
    } else {
      setError('이메일 또는 비밀번호가 올바르지 않습니다.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-600 rounded-2xl shadow-lg shadow-brand-600/30 mb-4">
            <BrainCircuit size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">TeamFlow</h1>
          <p className="text-slate-400 mt-2">AI 기반 협업 인지·감성 분석 플랫폼</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-[32px] p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">로그인</h2>
          <p className="text-slate-500 text-sm mb-8">TeamFlow에 오신 것을 환영합니다.</p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">이메일</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="example@teamflow.kr"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">비밀번호</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="비밀번호를 입력하세요"
                  className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm font-medium bg-red-50 px-4 py-2 rounded-xl"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-brand-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20 hover:bg-brand-700 transition-all"
            >
              <LogIn size={18} />
              로그인
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500">
              아직 계정이 없으신가요?{' '}
              <Link to="/signup" className="text-brand-600 font-bold hover:text-brand-700 transition-colors">
                회원가입
              </Link>
            </p>
          </div>

          {/* Demo account hint */}
          <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-xs text-slate-400 font-medium mb-1">테스트 계정</p>
            <p className="text-xs text-slate-500">이메일: hong@teamflow.kr / 비밀번호: 1234</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
