export interface User {
  id: string;
  name: string;
  avatar: string;
  role: 'leader' | 'member';
}

export interface AuthUser extends User {
  email: string;
  password: string;
}

export interface Message {
  id: string;
  userId: string;
  userName: string;
  text: string;
  translatedText?: string;
  timestamp: number;
  sentiment?: 'positive' | 'neutral' | 'negative';
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time?: string;
  duration: string;
  participants: User[];
  status: 'upcoming' | 'live' | 'completed';
  summary?: string;
  agenda?: string[];
  agendaTimeAllocation?: Record<string, number>;
  analysis?: MeetingAnalysis;
}

export interface MeetingAnalysis {
  summary: string;
  decisions: string[];
  actionItems: ActionItem[];
  sentiment: string;
  participationData?: ParticipationData[];
  emotionData?: EmotionData[];
  messages?: Message[];
}

export interface ParticipationData {
  name: string;
  value: number;
  color: string;
}

export interface EmotionData {
  time: string;
  positive: number;
  neutral: number;
  negative: number;
}

export interface ActionItem {
  id: string;
  task: string;
  assignee: string;
  dueDate: string;
  completed: boolean;
}
