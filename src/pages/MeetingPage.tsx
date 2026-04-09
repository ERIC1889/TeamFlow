import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Mic, MicOff, Video, VideoOff, PhoneOff, Monitor, MonitorOff,
  BrainCircuit, BarChart3, Smile, AlertCircle, MessageSquare,
  ChevronRight, Languages, Users,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import { cn, formatTime } from '../lib/utils';
import { Meeting, Message, ParticipationData, EmotionData } from '../types';
import { getMeetingById, updateMeeting } from '../store/dataStore';
import { getCurrentUser } from '../store/authStore';
import { getFacilitatorAdvice, analyzeMeetingContext, analyzeSentiment, translateText } from '../lib/gemini';

const COLORS = ['#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899'];

export default function MeetingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [participation, setParticipation] = useState<ParticipationData[]>([]);
  const [emotions, setEmotions] = useState<EmotionData[]>([]);
  const [facilitatorMessage, setFacilitatorMessage] = useState('회의를 시작합니다. 오늘의 안건을 확인해주세요.');

  const [isMuted, setIsMuted] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState('ko');
  const [showPanel, setShowPanel] = useState(true);

  // Stream refs (persist across renders, never cause re-render)
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Video element callback refs — bind stream whenever the element mounts
  const setLocalVideoEl = useCallback((el: HTMLVideoElement | null) => {
    if (el && localStreamRef.current) {
      el.srcObject = localStreamRef.current;
    }
  }, [isVideoOn]);

  const setLocalPipEl = useCallback((el: HTMLVideoElement | null) => {
    if (el && localStreamRef.current) {
      el.srcObject = localStreamRef.current;
    }
  }, [isVideoOn, isScreenSharing]);

  const setScreenVideoEl = useCallback((el: HTMLVideoElement | null) => {
    if (el && screenStreamRef.current) {
      el.srcObject = screenStreamRef.current;
    }
  }, [isScreenSharing]);

  // Load meeting
  useEffect(() => {
    if (!id) return;
    const m = getMeetingById(id);
    if (!m) { navigate('/'); return; }
    setMeeting(m);
    setFacilitatorMessage(`"${m.title}" 회의를 시작합니다. 첫 번째 안건부터 논의해 주세요.`);
  }, [id]);

  // Scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Speech Recognition
  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      const recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'ko-KR';
      recognition.onresult = (event: any) => {
        const last = event.results.length - 1;
        handleSendMessage(event.results[last][0].transcript);
      };
      recognition.onerror = () => {};
      recognitionRef.current = recognition;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      localStreamRef.current?.getTracks().forEach(t => t.stop());
      screenStreamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  // --- Camera ---
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      localStreamRef.current = stream;
      setIsVideoOn(true); // triggers re-render → callback refs will bind the stream
    } catch (err) {
      console.error('카메라 접근 실패:', err);
    }
  };

  const stopCamera = () => {
    localStreamRef.current?.getTracks().forEach(t => t.stop());
    localStreamRef.current = null;
    setIsVideoOn(false);
  };

  // --- Screen share ---
  const startScreenShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      screenStreamRef.current = stream;
      stream.getVideoTracks()[0].onended = () => stopScreenShare();
      setIsScreenSharing(true);
    } catch (err) {
      console.error('화면 공유 실패:', err);
    }
  };

  const stopScreenShare = () => {
    screenStreamRef.current?.getTracks().forEach(t => t.stop());
    screenStreamRef.current = null;
    setIsScreenSharing(false);
  };

  // --- Mic ---
  const toggleMic = () => {
    if (isMuted) {
      try { recognitionRef.current?.start(); } catch {}
      setIsMuted(false);
    } else {
      try { recognitionRef.current?.stop(); } catch {}
      setIsMuted(true);
    }
  };

  // --- Participation & Emotion ---
  useEffect(() => {
    if (!meeting) return;
    const counts: Record<string, number> = {};
    meeting.participants.forEach(p => (counts[p.id] = 0));
    messages.forEach(m => {
      if (counts[m.userId] !== undefined) counts[m.userId] += m.text.length;
    });
    const totalChars = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    setParticipation(
      meeting.participants.map((u, i) => ({
        name: u.name,
        value: Math.max(5, Math.round((counts[u.id] / totalChars) * 100)),
        color: COLORS[i % COLORS.length],
      }))
    );
    const recent = messages.slice(-10);
    let pos = 0, neu = 0, neg = 0;
    recent.forEach(m => {
      if (m.sentiment === 'positive') pos++;
      else if (m.sentiment === 'negative') neg++;
      else neu++;
    });
    const total = recent.length || 1;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setEmotions(prev => [
      ...prev.slice(-9),
      { time: now, positive: Math.round((pos / total) * 100), neutral: Math.round((neu / total) * 100), negative: Math.round((neg / total) * 100) },
    ]);
  }, [messages, meeting]);

  // --- Send message ---
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || !currentUser) return;
    const messageId = Date.now().toString();
    const newMessage: Message = {
      id: messageId, userId: currentUser.id, userName: currentUser.name,
      text, timestamp: Date.now(), sentiment: 'neutral',
    };
    setMessages(prev => [...prev, newMessage]);
    setTranscript(prev => prev + `\n${currentUser.name}: ${text}`);

    if (preferredLanguage !== 'ko') {
      translateText(text, preferredLanguage).then(translated => {
        setMessages(prev => prev.map(m => (m.id === messageId ? { ...m, translatedText: translated } : m)));
      });
    }
    analyzeSentiment(text).then(sentiment => {
      setMessages(prev => prev.map(m => (m.id === messageId ? { ...m, sentiment } : m)));
    });
    setMessages(prev => {
      if (prev.length % 4 === 0) {
        getFacilitatorAdvice(transcript + `\n${currentUser.name}: ${text}`, meeting?.agenda?.join(', ') || '').then(advice => {
          if (advice) {
            if (preferredLanguage !== 'ko') {
              translateText(advice, preferredLanguage).then(t => setFacilitatorMessage(t));
            } else {
              setFacilitatorMessage(advice);
            }
          }
        });
      }
      return prev;
    });
  };

  // --- End meeting ---
  const handleEndMeeting = async () => {
    setIsAnalyzing(true);
    try { recognitionRef.current?.stop(); } catch {}
    setIsMuted(true);
    stopCamera();
    stopScreenShare();

    const analysis = await analyzeMeetingContext(transcript || 'No transcript available.', preferredLanguage);
    if (meeting) {
      const updatedMeeting: Meeting = {
        ...meeting, status: 'completed',
        summary: analysis?.summary || '요약 없음',
        analysis: {
          summary: analysis?.summary || '요약 없음',
          decisions: analysis?.decisions || [],
          actionItems: (analysis?.actionItems || []).map((a: any, i: number) => ({
            id: `ai${Date.now()}_${i}`, task: a.task, assignee: a.assignee, dueDate: a.dueDate, completed: false,
          })),
          sentiment: analysis?.sentiment || '분석 없음',
          participationData: participation, emotionData: emotions, messages,
        },
      };
      updateMeeting(updatedMeeting);
      setIsAnalyzing(false);
      navigate(`/history/${meeting.id}`);
    }
  };

  if (!meeting || !currentUser) return null;

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-900 overflow-hidden">
      {/* Top Bar */}
      <div className="h-14 bg-slate-800 border-b border-slate-700 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white">
            <BrainCircuit size={18} />
          </div>
          <h1 className="text-white font-bold text-sm">{meeting.title}</h1>
          <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs font-bold rounded-full flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
            LIVE
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-xs flex items-center gap-1">
            <Users size={14} /> {meeting.participants.length}명
          </span>
          <button
            onClick={() => setShowPanel(!showPanel)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
              showPanel ? 'bg-brand-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            )}
          >
            {showPanel ? 'AI 패널 숨기기' : 'AI 패널 보기'}
          </button>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Video Area */}
        <div className="flex-1 flex flex-col p-4 gap-4 min-w-0">
          {/* Main Video Display */}
          <div className="flex-1 relative rounded-2xl overflow-hidden bg-slate-800 min-h-0">
            {/* Screen share — always rendered, visibility toggled */}
            <video
              ref={setScreenVideoEl}
              autoPlay
              playsInline
              muted
              className={cn(
                'absolute inset-0 w-full h-full object-contain bg-black',
                isScreenSharing ? 'block' : 'hidden'
              )}
            />

            {/* Camera — shown as main when NOT screen sharing */}
            <video
              ref={setLocalVideoEl}
              autoPlay
              playsInline
              muted
              className={cn(
                'absolute inset-0 w-full h-full object-cover',
                !isScreenSharing && isVideoOn ? 'block' : 'hidden'
              )}
              style={{ transform: 'scaleX(-1)' }}
            />

            {/* No video placeholder */}
            {!isScreenSharing && !isVideoOn && (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="w-24 h-24 bg-brand-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4">
                  {currentUser.name[0]}
                </div>
                <p className="text-slate-400 text-sm">카메라가 꺼져 있습니다</p>
                <p className="text-slate-500 text-xs mt-1">아래 버튼으로 카메라를 켜주세요</p>
              </div>
            )}

            {/* Name badge */}
            <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur-md rounded-full text-white text-sm font-medium z-10">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              {currentUser.name} (나)
              {isScreenSharing && <span className="text-[10px] bg-blue-500 px-1.5 py-0.5 rounded">화면 공유 중</span>}
            </div>

            {/* PIP self-view during screen share */}
            {isScreenSharing && isVideoOn && (
              <div className="absolute top-4 right-4 w-48 h-36 rounded-xl overflow-hidden shadow-2xl border-2 border-slate-600 z-10">
                <video
                  ref={setLocalPipEl}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  style={{ transform: 'scaleX(-1)' }}
                />
                <div className="absolute bottom-1 left-2 text-white text-[10px] font-medium bg-black/40 px-1.5 py-0.5 rounded">
                  {currentUser.name}
                </div>
              </div>
            )}
          </div>

          {/* Participant thumbnails */}
          <div className="flex gap-3 h-24 shrink-0 overflow-x-auto">
            {meeting.participants.filter(p => p.id !== currentUser.id).map(u => (
              <div key={u.id} className="w-36 h-full rounded-xl overflow-hidden bg-slate-800 border border-slate-700 relative shrink-0">
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-10 h-10 bg-slate-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {u.name[0]}
                  </div>
                </div>
                <div className="absolute bottom-1 left-2 text-white text-[10px] font-medium bg-black/40 px-1.5 py-0.5 rounded flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                  {u.name}
                </div>
              </div>
            ))}
          </div>

          {/* Controls Bar */}
          <div className="bg-slate-800 rounded-2xl p-3 flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-3">
              <button
                onClick={toggleMic}
                className={cn(
                  'p-3 rounded-xl transition-all flex flex-col items-center gap-1',
                  isMuted ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-slate-700 text-white hover:bg-slate-600'
                )}
              >
                {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
                <span className="text-[10px]">{isMuted ? '음소거' : '마이크'}</span>
              </button>
              <button
                onClick={() => isVideoOn ? stopCamera() : startCamera()}
                className={cn(
                  'p-3 rounded-xl transition-all flex flex-col items-center gap-1',
                  !isVideoOn ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-slate-700 text-white hover:bg-slate-600'
                )}
              >
                {!isVideoOn ? <VideoOff size={20} /> : <Video size={20} />}
                <span className="text-[10px]">{isVideoOn ? '카메라' : '카메라 꺼짐'}</span>
              </button>
              <button
                onClick={() => isScreenSharing ? stopScreenShare() : startScreenShare()}
                className={cn(
                  'p-3 rounded-xl transition-all flex flex-col items-center gap-1',
                  isScreenSharing ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30' : 'bg-slate-700 text-white hover:bg-slate-600'
                )}
              >
                {isScreenSharing ? <MonitorOff size={20} /> : <Monitor size={20} />}
                <span className="text-[10px]">{isScreenSharing ? '공유 중지' : '화면 공유'}</span>
              </button>
            </div>

            <button
              onClick={handleEndMeeting}
              disabled={isAnalyzing}
              className="px-6 py-3 bg-red-500 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-red-600 transition-all disabled:opacity-50"
            >
              {isAnalyzing ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <PhoneOff size={18} />
              )}
              {isAnalyzing ? '분석 중...' : '회의 종료'}
            </button>

            <div className="flex items-center gap-3">
              <div className="relative group">
                <button className="p-3 bg-slate-700 text-white rounded-xl hover:bg-slate-600 transition-all">
                  <Languages size={20} />
                </button>
                <div className="absolute bottom-full right-0 mb-2 w-44 bg-slate-800 rounded-xl shadow-xl border border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all overflow-hidden z-50">
                  <div className="p-2">
                    <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 py-1.5">번역 언어</h5>
                    {[
                      { code: 'ko', label: '한국어 (원문)' },
                      { code: 'en', label: 'English' },
                      { code: 'ja', label: '日本語' },
                      { code: 'zh', label: '中文' },
                      { code: 'es', label: 'Español' },
                    ].map(lang => (
                      <button
                        key={lang.code}
                        onClick={() => setPreferredLanguage(lang.code)}
                        className={cn(
                          'w-full text-left px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                          preferredLanguage === lang.code ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-slate-700'
                        )}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right AI Panel */}
        {showPanel && (
          <div className="w-[380px] bg-slate-50 border-l border-slate-200 flex flex-col shrink-0 overflow-hidden">
            {/* AI Facilitator */}
            <div className="bg-brand-600 p-5 text-white relative overflow-hidden shrink-0">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                  <BrainCircuit size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-sm">AI 퍼실리테이터</h4>
                  <p className="text-[10px] text-brand-100 uppercase tracking-wider">Real-time Coaching</p>
                </div>
              </div>
              <p className="text-xs leading-relaxed bg-white/10 p-3 rounded-xl border border-white/10 italic">
                "{facilitatorMessage}"
              </p>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
              {/* Participation */}
              <div className="bg-white p-4 rounded-xl border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <BarChart3 size={14} className="text-brand-500" /> 발언 점유율
                </h4>
                <div className="h-36">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={participation} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={5} dataKey="value">
                        {participation.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  {participation.map((p, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                      <span className="text-[10px] text-slate-600 font-medium">{p.name}: {p.value}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Emotion */}
              <div className="bg-white p-4 rounded-xl border border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Smile size={14} className="text-brand-500" /> 팀 감정 흐름
                </h4>
                <div className="h-36">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={emotions}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="time" hide />
                      <YAxis hide />
                      <Tooltip />
                      <Line type="monotone" dataKey="positive" stroke="#10b981" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="negative" stroke="#ef4444" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chat */}
              <div className="bg-white p-4 rounded-xl border border-slate-100 flex flex-col flex-1 min-h-[300px]">
                <h4 className="text-xs font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <MessageSquare size={14} className="text-brand-500" /> 실시간 대화
                </h4>
                <div className="flex-1 overflow-y-auto flex flex-col gap-3 mb-3 pr-1">
                  {messages.length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-8">메시지를 입력하거나 마이크로 말하세요</p>
                  )}
                  {messages.map(m => (
                    <div key={m.id} className={cn('flex flex-col gap-0.5', m.userId === currentUser.id ? 'items-end' : 'items-start')}>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-slate-500">{m.userName}</span>
                        <span className="text-[10px] text-slate-400">{formatTime(m.timestamp)}</span>
                      </div>
                      <div className={cn(
                        'px-3 py-2 rounded-2xl text-xs max-w-[85%]',
                        m.userId === currentUser.id ? 'bg-brand-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-800 rounded-tl-none'
                      )}>
                        {m.translatedText ? (
                          <div className="flex flex-col gap-0.5">
                            <span>{m.translatedText}</span>
                            <span className={cn('text-[9px] opacity-60', m.userId === currentUser.id ? 'text-brand-100' : 'text-slate-400')}>{m.text}</span>
                          </div>
                        ) : m.text}
                      </div>
                      {m.sentiment === 'positive' && (
                        <span className="text-[9px] text-emerald-500 font-medium flex items-center gap-0.5"><Smile size={9} /> 긍정</span>
                      )}
                      {m.sentiment === 'negative' && (
                        <span className="text-[9px] text-red-500 font-medium flex items-center gap-0.5"><AlertCircle size={9} /> 부정</span>
                      )}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="메시지를 입력하세요..."
                    className="w-full pl-3 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        handleSendMessage(e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                  <button className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-600 hover:text-brand-700">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
