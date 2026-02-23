import { User } from '@/types';

const ACCESS_TOKEN_KEY = 'access_token';
const USER_KEY = 'user_session';

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return document.cookie.split('; ').find(r => r.startsWith(`${ACCESS_TOKEN_KEY}=`))?.split('=')[1] ?? null;
}

export function setClientSession(user: User, accessToken: string) {
  const exp15m = new Date(Date.now() + 15 * 60 * 1000).toUTCString();
  const exp7d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${ACCESS_TOKEN_KEY}=${accessToken}; expires=${exp15m}; path=/; SameSite=Lax`;
  document.cookie = `${USER_KEY}=${encodeURIComponent(JSON.stringify(user))}; expires=${exp7d}; path=/; SameSite=Lax`;
}

export function clearClientSession() {
  document.cookie = `${ACCESS_TOKEN_KEY}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  document.cookie = `${USER_KEY}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

export function getClientUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = document.cookie.split('; ').find(r => r.startsWith(`${USER_KEY}=`))?.split('=').slice(1).join('=');
  if (!raw) return null;
  try { return JSON.parse(decodeURIComponent(raw)) as User; } catch { return null; }
}
