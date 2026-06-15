import { useParams, Link } from 'react-router-dom'
import { useOwners } from '../hooks/useOwners'
import { useTeams } from '../hooks/useTeams'
import { useGroupMatches } from '../hooks/useMatches'
import LoadingSpinner from '../components/LoadingSpinner'
import { ArrowLeft, Trophy, TrendingUp } from 'lucide-react'

export default function OwnerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: owners, isLoading } = useOwners()
  const { data: teams } = useTeams()
  const { data: matches } = useGroupMatches()

  if (isLoading) return <LoadingSpinner text="Loading owner..." />

  const owner = owners?.find(o => o.id === id)
  if (!owner) return <div className="text-center py-16 text-slate-400">Owner not found</div>

  const ownerTeams = teams?.filter(t => t.owner_id === id) ?? []
  const totalPoints = ownerTeams.reduce((s, t) => s + Number(t.total_points), 0)
  const totalGD = ownerTeams.reduce((s, t) => s + t.goal_difference, 0)
  const totalGoals = ownerTeams.reduce((s, t) => s + t.goals_scored, 0)

  const ownerMatches = matches
    ?.filter(m => m.completed && (
      ownerTeams.some(t => t.id === m.home_team_id) ||
      ownerTeams.some(t => t.id === m.away_team_id)
    ))
    .sort((a, b) => b.match_date.localeCompare(a.match_date))
    .slice(0, 5) ?? []

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <Link to="/rankings" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Rankings
      </Link>

      {/* Header */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/40 flex items-center justify-center text-indigo-300 font-bold text-2xl flex-shrink-0">
            {owner.name[0]}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">{owner.name}</h1>
            <p className="text-slate-400 text-sm mt-1">{ownerTeams.length} teams owned</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-indigo-400">{totalPoints.toFixed(2)}</p>
            <p className="text-slate-400 text-xs">Total Points</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-white">{totalGoals}</p>
          <p className="text-slate-400 text-xs">Goals Scored</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className={`text-2xl font-bold ${totalGD > 0 ? 'text-green-400' : totalGD < 0 ? 'text-red-400' : 'text-white'}`}>
            {totalGD > 0 ? '+' : ''}{totalGD}
          </p>
          <p className="text-slate-400 text-xs">Goal Difference</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-white">{ownerMatches.length}</p>
          <p className="text-slate-400 text-xs">Matches Played</p>
        </div>
      </div>

      {/* Teams */}
      <div className="glass-card p-6 mb-6">
        <h2 className="font-bold text-white text-lg mb-4 flex items-center gap-2">
          <Trophy size={18} className="text-yellow-400" />
          Owned Teams
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ownerTeams
            .sort((a, b) => b.total_points - a.total_points)
            .map(t => (
              <Link
                key={t.id}
                to={`/teams/${t.id}`}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
              >
                <div>
                  <p className="font-semibold text-white text-sm">{t.team_name}</p>
                  <p className="text-xs text-slate-400">Pot {t.pot_number} · Group {(t as any).group_name}</p>
                </div>
                <p className="text-indigo-400 font-bold text-sm">{Number(t.total_points).toFixed(2)}</p>
              </Link>
            ))}
        </div>
      </div>

      {/* Recent matches */}
      {ownerMatches.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="font-bold text-white text-lg mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-blue-400" />
            Recent Results
          </h2>
          <div className="space-y-2">
            {ownerMatches.map(m => (
              <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 text-sm">
                <div className="flex-1 text-right">
                  <p className={`font-medium ${ownerTeams.some(t => t.id === m.home_team_id) ? 'text-indigo-300' : 'text-white'}`}>
                    {m.home_team?.team_name}
                  </p>
                </div>
                <div className="text-center px-2">
                  <p className="text-white font-bold">{m.home_score} — {m.away_score}</p>
                  <p className="text-xs text-slate-500">Grp {m.group_name}</p>
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${ownerTeams.some(t => t.id === m.away_team_id) ? 'text-indigo-300' : 'text-white'}`}>
                    {m.away_team?.team_name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
