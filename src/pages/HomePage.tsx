import { Link } from 'react-router-dom'
import { Calendar, BarChart3, Users, GitBranch, Trophy, TrendingUp, Target } from 'lucide-react'
import { useOwnerRankings } from '../hooks/useOwners'
import { useGroupMatches } from '../hooks/useMatches'
import { useTeams } from '../hooks/useTeams'
import LoadingSpinner from '../components/LoadingSpinner'
import { format, parseISO } from 'date-fns'

const navCards = [
  { to: '/fixtures', label: 'Fixtures', desc: 'All group & knockout matches', icon: Calendar, color: 'from-blue-600 to-blue-700' },
  { to: '/standings', label: 'Standings', desc: 'Team league table', icon: BarChart3, color: 'from-emerald-600 to-emerald-700' },
  { to: '/rankings', label: 'Rankings', desc: 'Owner leaderboard', icon: Users, color: 'from-violet-600 to-violet-700' },
  { to: '/bracket', label: 'Bracket', desc: 'Knockout tournament', icon: GitBranch, color: 'from-rose-600 to-rose-700' },
]

export default function HomePage() {
  const { data: rankings, isLoading: rankLoading } = useOwnerRankings()
  const { data: matches, isLoading: matchLoading } = useGroupMatches()
  const { data: teams } = useTeams()

  const recentResults = matches
    ?.filter(m => m.completed)
    .sort((a, b) => b.match_date.localeCompare(a.match_date) || b.match_time.localeCompare(a.match_time))
    .slice(0, 4) ?? []

  const upcoming = matches
    ?.filter(m => !m.completed)
    .sort((a, b) => a.match_date.localeCompare(b.match_date) || a.match_time.localeCompare(b.match_time))
    .slice(0, 4) ?? []

  const totalGoals = teams?.reduce((s, t) => s + t.goals_scored, 0) ?? 0
  const completedMatches = matches?.filter(m => m.completed).length ?? 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Hero */}
      <div className="relative overflow-hidden glass-card p-8 sm:p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-transparent to-violet-900/30 pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center">
              <Trophy size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">Fantasy World Cup</h1>
              <p className="text-indigo-300 font-semibold">2026 Tournament Tracker</p>
            </div>
          </div>
          <p className="text-slate-300 text-sm sm:text-base max-w-xl">
            Track all 48 teams, 72 group stage matches, and knockout fixtures. Live standings and owner rankings updated automatically.
          </p>

          {/* Quick stats */}
          <div className="flex flex-wrap gap-4 mt-6">
            {[
              { label: 'Teams', value: '48' },
              { label: 'Owners', value: '8' },
              { label: 'Matches Played', value: completedMatches.toString() },
              { label: 'Total Goals', value: totalGoals.toString() },
            ].map(s => (
              <div key={s.label} className="glass px-4 py-2 rounded-xl">
                <p className="text-slate-400 text-xs">{s.label}</p>
                <p className="text-white font-bold text-xl">{s.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {navCards.map(({ to, label, desc, icon: Icon, color }) => (
          <Link
            key={to}
            to={to}
            className="glass-card p-5 hover:scale-105 transition-transform group"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <Icon size={20} className="text-white" />
            </div>
            <h3 className="font-bold text-white text-sm sm:text-base">{label}</h3>
            <p className="text-slate-400 text-xs mt-0.5 hidden sm:block">{desc}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Owner Leaderboard */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white text-lg flex items-center gap-2">
              <TrendingUp size={18} className="text-indigo-400" />
              Owner Leaderboard
            </h2>
            <Link to="/rankings" className="text-xs text-indigo-400 hover:text-indigo-300">View all →</Link>
          </div>

          {rankLoading ? <LoadingSpinner text="Loading rankings..." /> : (
            <div className="space-y-2">
              {rankings?.map((r, i) => (
                <Link
                  key={r.id}
                  to={`/owners/${r.owner_id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0
                    ${i === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                      i === 1 ? 'bg-slate-400/20 text-slate-300' :
                      i === 2 ? 'bg-amber-700/20 text-amber-600' :
                      'bg-slate-700/30 text-slate-400'}`}>
                    {i + 1}
                  </span>
                  <span className="flex-1 font-semibold text-white text-sm">{r.owner?.name}</span>
                  <div className="text-right">
                    <p className="text-indigo-400 font-bold text-sm">{Number(r.total_points).toFixed(2)}</p>
                    <p className="text-slate-500 text-xs">pts</p>
                  </div>
                </Link>
              ))}
              {!rankings?.length && <p className="text-slate-500 text-sm text-center py-4">No rankings yet</p>}
            </div>
          )}
        </div>

        {/* Recent Results + Upcoming */}
        <div className="space-y-4">
          {/* Recent */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-white text-lg">Recent Results</h2>
              <Link to="/fixtures" className="text-xs text-indigo-400 hover:text-indigo-300">View all →</Link>
            </div>
            {matchLoading ? <LoadingSpinner /> : (
              <div className="space-y-2">
                {recentResults.map(m => (
                  <div key={m.id} className="flex items-center justify-between p-2.5 rounded-lg bg-white/5">
                    <div className="flex-1 text-right">
                      <p className="text-sm font-medium text-white">{m.home_team?.team_name}</p>
                      <p className="text-xs text-slate-500">{m.home_team?.owner?.name}</p>
                    </div>
                    <div className="px-3 text-center">
                      <p className="text-white font-bold text-sm">{m.home_score} — {m.away_score}</p>
                      <p className="text-xs text-slate-500">Grp {m.group_name}</p>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{m.away_team?.team_name}</p>
                      <p className="text-xs text-slate-500">{m.away_team?.owner?.name}</p>
                    </div>
                  </div>
                ))}
                {!recentResults.length && <p className="text-slate-500 text-sm text-center py-4">No results yet</p>}
              </div>
            )}
          </div>

          {/* Upcoming */}
          <div className="glass-card p-6">
            <h2 className="font-bold text-white text-lg mb-4 flex items-center gap-2">
              <Target size={18} className="text-emerald-400" />
              Upcoming Fixtures
            </h2>
            <div className="space-y-2">
              {upcoming.map(m => (
                <div key={m.id} className="flex items-center justify-between p-2.5 rounded-lg bg-white/5">
                  <div className="flex-1 text-right">
                    <p className="text-sm font-medium text-white">{m.home_team?.team_name}</p>
                  </div>
                  <div className="px-3 text-center">
                    <p className="text-slate-400 text-xs font-medium">{format(parseISO(m.match_date), 'MMM d')}</p>
                    <p className="text-slate-500 text-xs">{m.match_time}</p>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{m.away_team?.team_name}</p>
                  </div>
                </div>
              ))}
              {!upcoming.length && <p className="text-slate-500 text-sm text-center py-4">All matches played</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
