import { Meeting, User } from '../types';
import { getAllUsers } from './authStore';

const MEETINGS_KEY = 'teamflow_meetings';
const TEAM_KEY = 'teamflow_team';

function getDefaultMeetings(): Meeting[] {
  const users = getAllUsers();
  return [
    {
      id: 'm1',
      title: 'TeamFlow 신규 기능 기획 회의',
      date: '2026-03-24',
      time: '14:00',
      duration: '45분',
      participants: users.slice(0, 4),
      status: 'live',
      agenda: ['AI 퍼실리테이터 로직 고도화', 'UI/UX 디자인 피드백', '다음 주 마일스톤 점검'],
    },
    {
      id: 'm2',
      title: '마케팅 전략 수립 주간 회의',
      date: '2026-03-23',
      time: '10:00',
      duration: '60분',
      participants: users.slice(0, 3),
      status: 'completed',
      summary: 'SNS 광고 집행 예산 20% 증액 결정 및 인플루언서 리스트업 완료.',
      analysis: {
        summary: 'SNS 광고 집행 예산 20% 증액 결정 및 인플루언서 리스트업 완료.',
        decisions: ['SNS 광고 예산 20% 증액 승인', '인플루언서 마케팅 채널 확대', '다음 주까지 신규 채널 리스트업'],
        actionItems: [
          { id: 'a1', task: 'SNS 채널별 예산 재배분 계획 수립', assignee: '김영희', dueDate: '2026-03-28', completed: true },
          { id: 'a2', task: '인플루언서 후보 리스트 작성', assignee: '이철수', dueDate: '2026-03-30', completed: false },
        ],
        sentiment: '긍정적 - 전반적으로 활발한 논의',
        participationData: [
          { name: '홍길동', value: 35, color: '#0ea5e9' },
          { name: '김영희', value: 40, color: '#6366f1' },
          { name: '이철수', value: 25, color: '#8b5cf6' },
        ],
        emotionData: [
          { time: '10:00', positive: 60, neutral: 30, negative: 10 },
          { time: '10:15', positive: 50, neutral: 40, negative: 10 },
          { time: '10:30', positive: 70, neutral: 20, negative: 10 },
          { time: '10:45', positive: 65, neutral: 25, negative: 10 },
          { time: '11:00', positive: 75, neutral: 20, negative: 5 },
        ],
      },
    },
    {
      id: 'm3',
      title: '백엔드 아키텍처 리뷰',
      date: '2026-03-25',
      time: '15:00',
      duration: '30분',
      participants: users.slice(0, 4),
      status: 'upcoming',
      agenda: ['현재 아키텍처 현황 공유', 'DB 스키마 최적화 논의', 'API 엔드포인트 정리'],
    },
    {
      id: 'm4',
      title: '디자인 시스템 구축 회의',
      date: '2026-03-20',
      time: '11:00',
      duration: '50분',
      participants: users.slice(0, 4),
      status: 'completed',
      summary: '디자인 시스템 컴포넌트 우선순위 결정. 버튼, 입력 필드, 카드 컴포넌트부터 구현 예정.',
      analysis: {
        summary: '디자인 시스템 컴포넌트 우선순위 결정. 버튼, 입력 필드, 카드 컴포넌트부터 구현 예정.',
        decisions: ['버튼/입력/카드 컴포넌트 우선 개발', 'Tailwind CSS 기반 테마 시스템 채택', 'Figma 디자인 토큰 연동'],
        actionItems: [
          { id: 'a3', task: 'Figma 디자인 토큰 정의', assignee: '박민준', dueDate: '2026-03-25', completed: true },
          { id: 'a4', task: '기본 컴포넌트 라이브러리 초안', assignee: '홍길동', dueDate: '2026-03-28', completed: true },
        ],
        sentiment: '매우 긍정적 - 팀원 모두 적극 참여',
        participationData: [
          { name: '홍길동', value: 30, color: '#0ea5e9' },
          { name: '김영희', value: 25, color: '#6366f1' },
          { name: '이철수', value: 20, color: '#8b5cf6' },
          { name: '박민준', value: 25, color: '#ec4899' },
        ],
        emotionData: [
          { time: '11:00', positive: 70, neutral: 25, negative: 5 },
          { time: '11:10', positive: 80, neutral: 15, negative: 5 },
          { time: '11:20', positive: 75, neutral: 20, negative: 5 },
          { time: '11:30', positive: 85, neutral: 10, negative: 5 },
          { time: '11:40', positive: 80, neutral: 15, negative: 5 },
          { time: '11:50', positive: 90, neutral: 10, negative: 0 },
        ],
      },
    },
  ];
}

export function getMeetings(): Meeting[] {
  const stored = localStorage.getItem(MEETINGS_KEY);
  if (stored) return JSON.parse(stored);
  const defaults = getDefaultMeetings();
  localStorage.setItem(MEETINGS_KEY, JSON.stringify(defaults));
  return defaults;
}

export function saveMeetings(meetings: Meeting[]) {
  localStorage.setItem(MEETINGS_KEY, JSON.stringify(meetings));
}

export function getMeetingById(id: string): Meeting | undefined {
  return getMeetings().find(m => m.id === id);
}

export function updateMeeting(updated: Meeting) {
  const meetings = getMeetings();
  const idx = meetings.findIndex(m => m.id === updated.id);
  if (idx !== -1) {
    meetings[idx] = updated;
  } else {
    meetings.unshift(updated);
  }
  saveMeetings(meetings);
  return meetings;
}

export function getTeamMembers(): User[] {
  const stored = localStorage.getItem(TEAM_KEY);
  if (stored) return JSON.parse(stored);
  const users = getAllUsers();
  localStorage.setItem(TEAM_KEY, JSON.stringify(users));
  return users;
}

export function saveTeamMembers(members: User[]) {
  localStorage.setItem(TEAM_KEY, JSON.stringify(members));
}
