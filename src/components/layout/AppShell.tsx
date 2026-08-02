import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Avatar } from '../common/Avatar';
import { useAuth } from '../../hooks/useAuth';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '⌂' },
  { to: '/profile', label: 'Profile', icon: '◑' },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[var(--color-paper)] lg:flex">
      <aside className="flex flex-col justify-between border-b border-[var(--color-line)] bg-[var(--color-ink)] px-5 py-6 lg:h-screen lg:w-60 lg:border-b-0 lg:border-r">
        <div>
          <div className="mb-8 flex items-center gap-2 px-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white font-display text-sm text-[var(--color-ink)]">
              E
            </span>
            <span className="font-display text-lg text-white">Envoy</span>
          </div>
          <nav className="flex gap-1 lg:flex-col">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden lg:block">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-white"
          >
            <span aria-hidden="true">⎋</span>
            Log out
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-[var(--color-line)] bg-[var(--color-paper-raised)] px-6 py-3.5">
          <div />
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium leading-tight text-[var(--color-ink)]">{user.name}</p>
              <p className="text-xs leading-tight text-[var(--color-ink-faint)]">{user.email}</p>
            </div>
            <Avatar name={user.name} color={user.avatarColor} size="sm" />
            <button
              onClick={handleLogout}
              className="ml-1 text-xs font-medium text-[var(--color-ink-faint)] hover:text-[var(--color-seal)] lg:hidden"
            >
              Log out
            </button>
          </div>
        </header>
        <main className="px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
