'use client';

import { Menu, LogOut } from 'lucide-react';
import { User } from '@/types';
import { useUiStore } from '@/stores/ui.store';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api/auth';
import { clearClientSession, getAccessToken } from '@/lib/auth/session';
import { toast } from 'sonner';

export function Navbar({ user }: { user: User }) {
  const { toggleSidebar } = useUiStore();
  const router = useRouter();

  const handleLogout = async () => {
    try { const t = getAccessToken(); if (t) await authApi.logout(t); } catch {}
    clearClientSession();
    router.push('/login');
    toast.success('Logged out');
  };

  const roleColors: Record<string, string> = { ADMIN: 'bg-red-100 text-red-700', MANAGER: 'bg-blue-100 text-blue-700', STAFF: 'bg-green-100 text-green-700' };

  return (
    <header className="h-14 border-b bg-white flex items-center justify-between px-4">
      <button onClick={toggleSidebar} className="p-2 rounded-lg hover:bg-slate-100 lg:hidden">
        <Menu className="h-4 w-4" />
      </button>
      <div className="flex-1" />
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="text-sm">
            <p className="font-medium leading-none">{user.name}</p>
            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${roleColors[user.role]}`}>{user.role}</span>
          </div>
        </div>
        <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-slate-100 text-muted-foreground" title="Logout">
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
