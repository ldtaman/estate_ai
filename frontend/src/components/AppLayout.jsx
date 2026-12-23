import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import {
  AudioWaveform,
  Bell,
  Building2,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Plus,
  Puzzle,
  Search,
  UserCog,
  Users,
} from 'lucide-react'
import { api, clearAccessToken, getAccessToken } from '../lib/api'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { to: '/leads', label: 'Leads', icon: Users },
  { to: '/reports', label: 'Call Reports & Analysis', icon: AudioWaveform },
  { to: '/visits', label: 'Visits & Calendar', icon: CalendarDays },
  { to: '/users', label: 'Users & Owners', icon: UserCog },
  { to: '/integrations', label: 'Integrations', icon: Puzzle },
]

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'EC'
}

export default function AppLayout({
  title,
  breadcrumb = 'EstateConnect AI',
  children,
}) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  useEffect(() => {
    if (!getAccessToken()) return
    let active = true
    api
      .get('/auth/me')
      .then(({ data }) => {
        if (active) setUser(data)
      })
      .catch(() => {
        // Keep layout usable even when backend is offline during UI preview
      })
    return () => {
      active = false
    }
  }, [])

  function handleLogout() {
    clearAccessToken()
    navigate('/login')
  }

  const displayName = user?.name || 'Aarav Verma'
  const displayRole = user?.role === 'admin' ? 'Admin' : 'Owner'

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {/* Fixed Left Sidebar (240px) */}
      <aside className="w-[240px] shrink-0 bg-surface-container border-r border-outline-variant h-screen flex flex-col justify-between sticky top-0">
        <div className="flex flex-col gap-6 p-4">
          {/* Brand */}
          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-2 py-1"
          >
            <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Building2 className="w-[18px] h-[18px]" />
            </div>
            <span className="font-headline text-[15px] leading-[22px] font-semibold text-on-surface">
              EstateConnect AI
            </span>
          </Link>

          {/* Navigation */}
          <nav aria-label="Main navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-2.5 px-2.5 py-2 rounded-lg font-label text-[13px] leading-[18px] font-semibold transition-colors duration-150',
                    isActive
                      ? 'bg-primary-container/60 text-on-primary-container'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface',
                  ].join(' ')
                }
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom User Profile Card */}
        <div className="p-4 border-t border-outline-variant">
          <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-surface-container-low">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-[12px] font-semibold shrink-0">
                {getInitials(displayName)}
              </div>
              <div className="min-w-0">
                <p className="font-label text-[13px] leading-[18px] font-semibold text-on-surface truncate">
                  {displayName}
                </p>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-primary-container text-on-primary-container font-label text-[11px] leading-[14px] font-semibold">
                  {displayRole}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className="text-on-surface-variant hover:text-on-surface p-1.5 rounded-lg hover:bg-surface-container cursor-pointer transition-colors"
            >
              <LogOut className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar (64px) */}
        <header className="h-16 bg-surface-container border-b border-outline-variant px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex flex-col min-w-0">
            <span className="font-body text-[12px] leading-[16px] text-on-surface-variant truncate">
              {breadcrumb}
            </span>
            <h1 className="font-headline text-[18px] leading-[26px] tracking-[-0.2px] font-semibold text-on-surface truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="relative hidden md:flex items-center w-64">
              <Search
                aria-hidden="true"
                className="w-[16px] h-[16px] text-on-surface-variant absolute left-3 pointer-events-none"
              />
              <input
                type="search"
                placeholder="Search leads, campaigns..."
                className="w-full rounded-lg border border-outline-variant bg-surface pl-9 pr-3 py-1.5 font-body text-[13px] leading-[19px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="hidden xl:flex items-center">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-[12px] leading-[16px] tracking-[0.3px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-success" />
                Google Calendar Connected
              </span>
            </div>

            <Link
              to="/campaigns"
              className="inline-flex items-center justify-center gap-1 px-3.5 py-1.5 rounded-lg bg-primary text-on-primary font-label text-[13px] leading-[18px] font-semibold hover:opacity-95 transition-opacity shadow-sm shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Campaign</span>
            </Link>

            <button
              type="button"
              aria-label="Notifications"
              className="relative p-2 rounded-lg border border-outline-variant bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
            </button>
          </div>
        </header>

        <main className="p-6 flex flex-col gap-6">{children}</main>
      </div>
    </div>
  )
}
