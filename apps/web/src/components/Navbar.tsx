import type { CSSProperties } from 'react';
import RetroButton from './RetroButton';

export type TabId = 'explore' | 'map' | 'eats' | 'profile' | 'admin';
export type UserRole = 'student' | 'moderator';
export type Theme = 'day' | 'night';

export interface NavItem {
  id: TabId;
  label: string;
  path: `/${TabId}`;
  moderatorOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'explore', label: 'Explore', path: '/explore' },
  { id: 'map', label: 'Map', path: '/map' },
  { id: 'eats', label: 'Eats', path: '/eats' },
  { id: 'profile', label: 'Profile', path: '/profile' },
  { id: 'admin', label: 'Admin', path: '/admin', moderatorOnly: true },
];

interface NavbarProps {
  appName: string;
  activeTab: TabId;
  role: UserRole;
  onNavigate: (path: `/${TabId}`) => void;
  onRoleChange: (role: UserRole) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

function TabIcon({ id }: { id: TabId }) {
  const cls = 'h-5 w-5 shrink-0';
  switch (id) {
    case 'explore':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={cls}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" />
        </svg>
      );
    case 'map':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={cls}
          aria-hidden="true"
        >
          <path d="M12 21s-6-5.6-6-10a6 6 0 1 1 12 0c0 4.4-6 10-6 10Z" />
          <circle cx="12" cy="11" r="2.2" />
        </svg>
      );
    case 'eats':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={cls}
          aria-hidden="true"
        >
          <path d="M4 3v7a4 4 0 0 0 4 4v7" />
          <path d="M8 3v7" />
          <path d="M16 3v18" />
          <path d="M20 3v6a4 4 0 0 1-4 4" />
        </svg>
      );
    case 'profile':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={cls}
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
    case 'admin':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={cls}
          aria-hidden="true"
        >
          <path d="M12 3 5 6v6c0 5 3.2 8.4 7 9 3.8-.6 7-4 7-9V6l-7-3Z" />
          <path d="m9.5 12 1.8 1.8 3.5-3.8" />
        </svg>
      );
  }
}

export default function Navbar({
  appName,
  activeTab,
  role,
  onNavigate,
  onRoleChange,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const visibleItems = NAV_ITEMS.filter((item) => !item.moderatorOnly || role === 'moderator');
  const links = visibleItems.map((item) => (
    <a
      key={item.id}
      href={item.path}
      aria-current={activeTab === item.id ? 'page' : undefined}
      className="nav-link"
      onClick={(event) => {
        event.preventDefault();
        onNavigate(item.path);
      }}
    >
      <TabIcon id={item.id} />
      <span>{item.label}</span>
    </a>
  ));
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a
            className="brand"
            href="/explore"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('/explore');
            }}
          >
            <span className="brand-mark pixel-text" aria-hidden="true">
              CQ
            </span>
            <h1>{appName}</h1>
          </a>
          <nav aria-label="Primary navigation" className="desktop-nav">
            {links}
          </nav>
          <div className="header-controls">
            <div className="role-preview" role="group" aria-label="Active role preview">
              <RetroButton
                variant={role === 'student' ? 'primary' : 'neutral'}
                aria-pressed={role === 'student'}
                onClick={() => onRoleChange('student')}
              >
                Student
              </RetroButton>
              <RetroButton
                variant={role === 'moderator' ? 'primary' : 'neutral'}
                aria-pressed={role === 'moderator'}
                onClick={() => onRoleChange('moderator')}
              >
                Mod
              </RetroButton>
            </div>
            <RetroButton
              className="theme-toggle"
              variant="neutral"
              onClick={onToggleTheme}
              aria-pressed={theme === 'night'}
              aria-label={'Switch to ' + (theme === 'day' ? 'night' : 'day') + ' mode'}
            >
              {theme === 'day' ? 'Night' : 'Day'} mode
            </RetroButton>
          </div>
        </div>
      </header>
      <nav
        aria-label="Mobile navigation"
        className="mobile-nav"
        style={{ '--tab-count': visibleItems.length } as CSSProperties}
      >
        {links}
      </nav>
    </>
  );
}
