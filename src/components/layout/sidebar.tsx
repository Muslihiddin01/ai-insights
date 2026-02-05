'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Package, PackagePlus, PackageMinus,
  AlertTriangle, Brain, FileBarChart, Settings, Beaker,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Дашборд', icon: LayoutDashboard },
  { href: '/inventory', label: 'Инвентарь', icon: Package },
  { href: '/receive', label: 'Приёмка', icon: PackagePlus },
  { href: '/consume', label: 'Расход', icon: PackageMinus },
  { href: '/alerts', label: 'Оповещения', icon: AlertTriangle },
  { href: '/reports', label: 'Отчёты', icon: FileBarChart },
  { href: '/ai-insights', label: 'AI Аналитика', icon: Brain },
  { href: '/settings', label: 'Настройки', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <Beaker className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-lg font-bold leading-none">OLYMP</h1>
          <p className="text-xs text-muted-foreground">Inventory AI</p>
        </div>
      </div>

      <nav className="space-y-1 p-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 border-t p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            СБ
          </div>
          <div>
            <p className="text-sm font-medium">Сериков Б.</p>
            <p className="text-xs text-muted-foreground">Склад Алматы-1</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
