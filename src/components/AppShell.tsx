import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Code2, LayoutDashboard, LogOut, Menu, Moon, PlugZap, Sun, X } from 'lucide-react'
import { Logo } from './ui'
import { logout } from '../api/auth'
import { useTheme } from '../lib/useTheme'
import { useDataSource } from '../lib/dataSource'
import { cn } from '../lib/cn'
import type { User } from '../types'

const NAV = [
  { to: '/dashboard', label: 'Reviews', icon: LayoutDashboard },
  { to: '/install', label: 'Setup', icon: PlugZap },
]

async function signOutOfServer() {
  try {
    await logout()
  } finally {
    // full reload so no signed-in state survives
    window.location.assign('/')
  }
}

interface ShellProps {
  user: User
  /** Defaults to ending the server session. */
  onSignOut?: () => void
  signOutLabel?: string
  notice?: string
  /** Extra sidebar link, used by the demo. */
  extraLink?: { to: string; label: string }
}

function Sidebar({ user, extraLink, onNavigate, onSignOut = signOutOfServer, signOutLabel = 'Sign out' }: ShellProps & { onNavigate?: () => void }) {
  const { base } = useDataSource()

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 py-5"><Logo /></div>
      <nav className="flex-1 space-y-1 px-2" aria-label="Main">
        {[...NAV, ...(extraLink ? [{ ...extraLink, icon: Code2 }] : [])].map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={`${base}${to}`}
            onClick={onNavigate}
            className={({ isActive }) => cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
              isActive ? 'bg-brand/10 text-brand' : 'text-muted hover:bg-subtle hover:text-fg',
            )}
          >
            <Icon className="h-4 w-4" aria-hidden /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-3 border-t border-line p-4">
        <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full bg-subtle" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{user.name || user.githubUsername}</p>
          <p className="truncate text-xs text-muted">@{user.githubUsername}</p>
        </div>
        <button onClick={onSignOut} aria-label={signOutLabel} title={signOutLabel} className="rounded-md p-2 text-muted hover:bg-subtle hover:text-fg">
          <LogOut className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}

export default function AppShell(props: ShellProps) {
  const [drawer, setDrawer] = useState(false)
  const { dark, toggle } = useTheme()

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-line bg-surface lg:block">
        <Sidebar {...props} />
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-line bg-surface">
            <button onClick={() => setDrawer(false)} aria-label="Close menu" className="absolute right-3 top-5 rounded-md p-1 text-muted">
              <X className="h-4 w-4" aria-hidden />
            </button>
            <Sidebar {...props} onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-bg/85 px-4 backdrop-blur sm:px-8">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="rounded-md p-2 text-muted hover:bg-subtle lg:hidden">
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <span className="hidden lg:block" />
          <button onClick={toggle} aria-label={dark ? 'Use light theme' : 'Use dark theme'} className="rounded-md p-2 text-muted hover:bg-subtle hover:text-fg">
            {dark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
          </button>
        </header>
        {props.notice && <p role="note" className="border-b border-line bg-brand/10 px-4 py-2 text-center text-sm text-brand sm:px-8">{props.notice}</p>}
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
