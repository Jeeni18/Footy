import { useParams, Link } from 'react-router-dom'
import { useTeam } from '../hooks/useTeams'
import { useGroupMatches } from '../hooks/useMatches'
import LoadingSpinner from '../components/LoadingSpinner'
import { ArrowLeft, Target, Shield, TrendingUp } from 'lucide-react'
import { format, parseISO } from 'date-fns'

export default function TeamDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: team, isLoading } = useTeam(id!)
  const { data: matches } = useGroupMatches()

  if (isLoading) return <LoadingSpinner text="Loading team..." />
  if (!team) return <div className="text-center py-16 text-slate-400">Team not found</div>

  const teamMatches = matches
    ?.filter(m => m.completed && (m.home_team_id === team.id || m.away_team_id === team.id))
    .sort((a, b) => b.match_date.localeCompare(a.match_date)) ?? []

  const potColors: Record<number, string> = {
    1: 'from-yellow-600 to-yellow-700',
    2: 'from-blue-600 to-blue-700',
    3: 'from-green-600 to-green-700',
    4: 'from-purple-600 to-purple-700',
    5: 'from-red-600 to-red-700',
    6: 'from-pink-600 to-pink-700',
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <Link to="/standings" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Standings
      </Link>

      {/* Header */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${potColors[team.pot_number] || 'from-slate-600 to-slate-700'} flex items-center justify-center text-white font-bold text-xl flex-shrink-0`}>
            {team.team_name.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">{team.team_name}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-lg">Pot {team.pot_number}</span>
              <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-lg">Group {(team as any).group_name}</span>
              <Link to={`/owners/${team.owner_id}`} className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded-lg hover:bg-indigo-500/30 transition-colors">
                {team.owner?.name}
              </Link>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-indigo-400">{Number(team.total_points).toFixed(2)}</p>
            <p className="text-slate-400 text-xs">Total Points</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="glass-card p-4 text-center">
          <div className="w-9 h-9 rounded-xl bg-green-500/20 flex items-center justify-center mx-auto mb-2">
            <Target size={18} className="text-green-400" />
          </div>
          <p className="text-2xl font-bold text-white">{team.goals_scored}</p>
          <p className="text-slate-400 text-xs">Goals Scored</p>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="w-9 h-9 rounded-xl bg-red-500/20 flex items-center justify-center mx-auto mb-2">
            <Shield size={18} className="text-red-400" />
          </div>
          <p className="text-2xl font-bold text-white">{team.goals_conceded}</p>
          <p className="text-slate-400 text-xs">Goals Conceded</p>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center mx-auto mb-2">
            <TrendingUp size={18} className="text-blue-400" />
          </div>
          <p className={`text-2xl font-bold ${team.goal_difference > 0 ? 'text-green-400' : team.goal_difference < 0 ? 'text-red-400' : 'text-white'}`}>
            {team.goal_difference > 0 ? '+' : ''}{team.goal_difference}
          </p>
          <p className="text-slate-400 text-xs">Goal Difference</p>
        </div>
      </div>

      {/* Match history */}
      <div className="glass-card p-6">
        <h2 className="font-bold text-white text-lg mb-4">Match History</h2>
        {teamMatches.length === 0 ? (
          <p className="text-slate-500 text-center py-8">No matches played yet</p>
        ) : (
          <div className="space-y-2">
            {teamMatches.map(m => {
              const isHome = m.home_team_id === team.id
              const opponent = isHome ? m.away_team : m.home_team
              const teamScore = isHome ? m.home_score : m.away_score
              const oppScore = isHome ? m.away_score : m.home_score
              const result = teamScore! > oppScore! ? 'W' : teamScore! < oppScore! ? 'L' : 'D'
              return (
                <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                  <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0
                    ${result === 'W' ? 'bg-green-500/20 text-green-400' :
                      result === 'L' ? 'bg-red-500/20 text-red-400' :
                      'bg-slate-500/20 text-slate-400'}`}>
                    {result}
                  </span>
                  <div className="flex-1 text-sm">
                    <span className="text-white font-medium">{isHome ? 'vs' : '@'} {opponent?.team_name}</span>
                    <span className="text-slate-500 text-xs ml-2">Grp {m.group_name}</span>
                  </div>
                  <span className="text-white font-bold text-sm">
                    {isHome ? `${m.home_score}–${m.away_score}` : `${m.away_score}–${m.home_score}`}
                  </span>
                  <span className="text-slate-500 text-xs">{format(parseISO(m.match_date), 'MMM d')}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
