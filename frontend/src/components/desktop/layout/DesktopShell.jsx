import React from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { LayoutGrid, BookOpen, Users, Video, ClipboardCheck, Settings, ChevronDown, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MasMark, MasWordmark } from '@/components/shared/Logo';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { useAuth } from '@/contexts/AuthContext';
import { PageTransition } from '@/components/shared/PageTransition';

const NAV = [
  { to: '/academy', icon: LayoutGrid, key: 'overview', exact: true },
  { to: '/academy/content', icon: BookOpen, key: 'content' },
  { to: '/academy/people', icon: Users, key: 'people' },
  { to: '/academy/live', icon: Video, key: 'liveClasses' },
  { to: '/academy/tests', icon: ClipboardCheck, key: 'testsGrading' },
  { to: '/academy/settings', icon: Settings, key: 'settings' },
];

export const DesktopShell = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  const isActive = (item) => item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--surface)]" data-testid="desktop-shell">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 flex flex-col bg-[var(--surface-container-low)] border-r border-[var(--outline)]/40">
        <div className="px-5 pt-6 pb-8 flex items-center gap-3">
          <MasMark size={42} />
          <MasWordmark />
        </div>

        <nav className="px-3 flex-1 space-y-1.5">
          {NAV.map(item => (
            <Link
              key={item.key}
              to={item.to}
              data-testid={`nav-${item.key}`}
              className={`sidebar-item ${isActive(item) ? 'active' : ''}`}
            >
              <item.icon size={18} />
              <span>{t(`nav.${item.key}`)}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4">
          <LanguageToggle />
        </div>

        <div className="p-3 border-t border-[var(--outline)]/40 flex items-center gap-3 cursor-pointer" onClick={() => navigate('/app-selector')}>
          <div className="w-10 h-10 rounded-full bg-[var(--brand-sage-soft)] text-[var(--brand-sage)] flex items-center justify-center font-bold text-sm">{user?.initials || 'MA'}</div>
          <div className="flex-1 leading-tight">
            <div className="font-bold text-sm">{user?.name || 'Markaz Admin'}</div>
            <div className="text-[11px] text-[var(--ink-soft)]">Administrator</div>
          </div>
          <button onClick={(e) => { e.stopPropagation(); logout(); navigate('/login'); }} data-testid="logout-btn" className="p-1.5 rounded hover:bg-[var(--surface-container)]">
            <LogOut size={14} className="text-[var(--ink-soft)]" />
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
    </div>
  );
};
