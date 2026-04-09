import { AuthUser, User } from '../types';

const USERS_KEY = 'teamflow_users';
const CURRENT_USER_KEY = 'teamflow_current_user';

const DEFAULT_USERS: AuthUser[] = [
  { id: '1', name: '홍길동', email: 'hong@teamflow.kr', password: '1234', avatar: 'https://picsum.photos/seed/user1/100/100', role: 'leader' },
  { id: '2', name: '김영희', email: 'kim@teamflow.kr', password: '1234', avatar: 'https://picsum.photos/seed/user2/100/100', role: 'member' },
  { id: '3', name: '이철수', email: 'lee@teamflow.kr', password: '1234', avatar: 'https://picsum.photos/seed/user3/100/100', role: 'member' },
  { id: '4', name: '박민준', email: 'park@teamflow.kr', password: '1234', avatar: 'https://picsum.photos/seed/user4/100/100', role: 'member' },
];

function getUsers(): AuthUser[] {
  const stored = localStorage.getItem(USERS_KEY);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
  return DEFAULT_USERS;
}

function saveUsers(users: AuthUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function login(email: string, password: string): User | null {
  const users = getUsers();
  const found = users.find(u => u.email === email && u.password === password);
  if (!found) return null;
  const { password: _, ...user } = found;
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  return user;
}

export function signup(name: string, email: string, password: string, role: 'leader' | 'member'): User | null {
  const users = getUsers();
  if (users.find(u => u.email === email)) return null;
  const newUser: AuthUser = {
    id: `u${Date.now()}`,
    name,
    email,
    password,
    avatar: `https://picsum.photos/seed/${Date.now()}/100/100`,
    role,
  };
  users.push(newUser);
  saveUsers(users);
  const { password: _, ...user } = newUser;
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  return user;
}

export function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

export function getCurrentUser(): User | null {
  const stored = localStorage.getItem(CURRENT_USER_KEY);
  if (stored) return JSON.parse(stored);
  return null;
}

export function getAllUsers(): User[] {
  return getUsers().map(({ password: _, ...u }) => u);
}
