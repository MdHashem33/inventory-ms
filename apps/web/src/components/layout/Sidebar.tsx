'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Tag, Truck, Users, ClipboardList, Sparkles, Package2 } from 'lucide-react';
import { User } from '@/types';
import { useUiStore } from '@/stores/ui.store';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'MANAGER', 'STAFF'] },
  { href: '/items', label: 'Inventory', icon: Package, roles: ['ADMIN', 'MANAGER', 'STAFF'] },
  { href: '/categories', label: 'Categories', icon: Tag, roles: ['ADMIN', 'MANAGER', 'STAFF'] },
  { href: '/suppliers', label: 'Suppliers', icon: Truck, roles: ['ADMIN', 'MANAGER', 'STAFF'] },
  { href: '/ai-insights', label: 'AI Insights', icon: Sparkles, roles: ['ADMIN', 'MANAGER', 'STAFF'] },
  { href: '/audit', label: 'Audit Log', icon: ClipboardList, roles: ['ADMIN', 'MANAGER'] },
  { href: '/users', label: 'Users', icon: Users, roles: ['ADMIN'] },
];

export function Sidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const { sidebarOpen } = useUiStore();

  return (
    <aside className={cn('bg-white border-r flex flex-col transition-all duration-200 z-10', sidebarOpen ? 'w-56' : 'w-0 overflow-hidden lg:w-14')}>
      <div className="h-14 flex items-center px-4 border-b gap-2 shrink-0">
        <Package2 className="h-6 w-6 text-primary shrink-0" />
        {sidebarOpen && <span className="font-bold text-sm">Inventory MS</span>}
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {navItems.filter(i => i.roles.includes(user.role)).map(item => (
          <Link key={item.href} href={item.href}
            className={cn('flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              pathname.startsWith(item.href) ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-slate-100 hover:text-foreground')}>
            <item.icon className="h-4 w-4 shrink-0" />
            {sidebarOpen && <span>{item.label}</span>}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
