import { Link } from 'react-router-dom'
import { useOwnerRankings } from '../hooks/useOwners'
import { useTeams } from '../hooks/useTeams'
import LoadingSpinner from '../components/LoadingSpinner'
import { Crown, TrendingUp } from 'lucide-react'

export default function RankingsPage() {
  const { data: rankings, isLoading } = useOwnerRankings()
  const { data: teams } = useTeams()

  if (isLoading) return <LoadingSpinner text="Loading rankings..." />

  const getOwnerTeams = (ownerId: string) =>
    teams?.filter(t => t.owner_id === ownerId) ?? []

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Crown size={24} className="text-yellow-400" />
          Owner Rankings
        </h1>
        <p className="text-slate-400 text-sm mt-1">Sorted by total points across all owned teams</p>
      </div>

      <div className="space-y-3">
        {rankings?.map((r, i) => {
          const ownerTeams = getOwnerTeams(r.owner_id)
          return (
            <Link
              key={r.id}
              to={`/owners/${r.owner_id}`}
              className={`glass-card p-5 flex items-center gap-4 hover:border-indigo-500/40 transition-all block
                ${i === 0 ? 'border-yellow-500/30' : ''}`}
            >
              {/* Rank */}
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold flex-shrink-0
                ${i === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                  i === 1 ? 'bg-slate-400/20 text-slate-300' :
                  i === 2 ? 'bg-amber-700/20 text-amber-600' :
                  'bg-slate-700/30 text-slate-400'}`}>
                {i + 1}
              </div>

              {/* Name & teams */}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-white text-base">{r.owner?.name}</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {ownerTeams.slice(0, 6).map(t => (
                    <span key={t.id} className="text-xs bg-slate-700/50 text-slate-300 px-2 py-0.5 rounded">
                      {t.team_name}
                    </span>
                  ))}
                  {ownerTeams.length > 6 && (
                    <span className="text-xs text-slate-500">+{ownerTeams.length - 6} more</span>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="text-right flex-shrink-0">
                <p className="text-2xl font-bold text-indigo-400">{Number(r.total_points).toFixed(2)}</p>
                <p className="text-xs text-slate-400">points</p>
                <p className={`text-xs font-medium mt-0.5 ${r.goal_difference > 0 ? 'text-green-400' : r.goal_difference < 0 ? 'text-red-400' : 'text-slate-500'}`}>
                  GD: {r.goal_difference > 0 ? '+' : ''}{r.goal_difference}
                </p>
              </div>
            </Link>
          )
        })}

        {!rankings?.length && (
          <div className="text-center py-16 text-slate-500">
            <TrendingUp size={40} className="mx-auto mb-3 opacity-30" />
            <p>Rankings will appear once matches are played</p>
          </div>
        )}
      </div>
    </div>
  )
}
