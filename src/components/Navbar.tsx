import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Trophy, Calendar, BarChart3, Users, GitBranch, Search, LogOut, Shield } from 'lucide-react'
import { useState } from 'react'

const navLinks = [
  { to: '/', label: 'Home', icon: Trophy },
  { to: '/fixtures', label: 'Fixtures', icon: Calendar },
  { to: '/standings', label: 'Standings', icon: BarChart3 },
  { to: '/rankings', label: 'Rankings', icon: Users },
  { to: '/bracket', label: 'Bracket', icon: GitBranch },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { user, role, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-white">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Trophy size={16} className="text-white" />
            </div>
            <span className="hidden sm:block">Fantasy WC 2026</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all
                  ${pathname === to
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <Link to="/search" className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
              <Search size={18} />
            </Link>
            {user ? (
              <div className="flex items-center gap-2">
                {role === 'admin' && (
                  <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/20 text-amber-400 text-xs font-medium">
                    <Shield size={12} />
                    Admin
                  </div>
                )}
                <button
                  onClick={signOut}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/10 transition-all"
                >
                  <LogOut size={15} />
                  <span className="hidden sm:block">Sign out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-all"
              >
                Sign in
              </Link>
            )}

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white"
              onClick={() => setMenuOpen(o => !o)}
            >
              <div className="space-y-1">
                <span className="block w-5 h-0.5 bg-current"></span>
                <span className="block w-5 h-0.5 bg-current"></span>
                <span className="block w-5 h-0.5 bg-current"></span>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-3 border-t border-white/10 pt-3">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium mb-1 transition-all
                  ${pathname === to
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
