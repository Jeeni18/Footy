import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTeams } from '../hooks/useTeams'
import LoadingSpinner from '../components/LoadingSpinner'

export default function StandingsPage() {
  const { data: teams, isLoading } = useTeams()
  const [selectedGroup, setSelectedGroup] = useState('all')

  const groups = useMemo(() => {
    if (!teams) return []
    const set = new Set(teams.map(t => (t as any).group_name as string).filter(Boolean))
    return Array.from(set).sort()
  }, [teams])

  const sorted = useMemo(() => {
    if (!teams) return []
    return [...teams]
      .filter(t => selectedGroup === 'all' || (t as any).group_name === selectedGroup)
      .sort((a, b) => b.total_points - a.total_points || b.goal_difference - a.goal_difference)
  }, [teams, selectedGroup])

  if (isLoading) return <LoadingSpinner text="Loading standings..." />

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Team Standings</h1>
        <p className="text-slate-400 text-sm mt-1">Sorted by points, then goal difference</p>
      </div>

      {/* Group filter */}
      <div className="flex gap-2 flex-wrap mb-6">
        <button
          onClick={() => setSelectedGroup('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedGroup === 'all' ? 'bg-indigo-600 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}
        >
          All
        </button>
        {groups.map(g => (
          <button
            key={g}
            onClick={() => setSelectedGroup(g)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedGroup === g ? 'bg-indigo-600 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}
          >
            Group {g}
          </button>
        ))}
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 text-xs uppercase tracking-wider">
                <th className="text-left px-4 py-3 font-medium">#</th>
                <th className="text-left px-4 py-3 font-medium">Team</th>
                <th className="text-center px-3 py-3 font-medium">Grp</th>
                <th className="text-center px-3 py-3 font-medium">Pot</th>
                <th className="text-center px-3 py-3 font-medium">Owner</th>
                <th className="text-center px-3 py-3 font-medium">Pts</th>
                <th className="text-center px-3 py-3 font-medium hidden sm:table-cell">GS</th>
                <th className="text-center px-3 py-3 font-medium hidden sm:table-cell">GC</th>
                <th className="text-center px-3 py-3 font-medium">GD</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((team, i) => (
                <tr
                  key={team.id}
                  className={`border-b border-white/5 hover:bg-white/5 transition-colors ${i < 3 ? 'relative' : ''}`}
                >
                  <td className="px-4 py-3">
                    <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold
                      ${i === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        i === 1 ? 'bg-slate-400/20 text-slate-300' :
                        i === 2 ? 'bg-amber-700/20 text-amber-600' :
                        'text-slate-500'}`}>
                      {i + 1}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/teams/${team.id}`} className="font-semibold text-white hover:text-indigo-400 transition-colors">
                      {team.team_name}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-center text-slate-400">{(team as any).group_name}</td>
                  <td className="px-3 py-3 text-center">
                    <span className="text-xs bg-slate-700/50 text-slate-300 px-2 py-0.5 rounded">P{team.pot_number}</span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <Link to={`/owners/${team.owner_id}`} className="text-slate-300 hover:text-indigo-400 text-xs">
                      {team.owner?.name}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-center font-bold text-indigo-400">{Number(team.total_points).toFixed(2)}</td>
                  <td className="px-3 py-3 text-center text-slate-300 hidden sm:table-cell">{team.goals_scored}</td>
                  <td className="px-3 py-3 text-center text-slate-300 hidden sm:table-cell">{team.goals_conceded}</td>
                  <td className="px-3 py-3 text-center">
                    <span className={`font-semibold ${team.goal_difference > 0 ? 'text-green-400' : team.goal_difference < 0 ? 'text-red-400' : 'text-slate-400'}`}>
                      {team.goal_difference > 0 ? '+' : ''}{team.goal_difference}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {sorted.length === 0 && (
          <div className="text-center py-12 text-slate-500">No standings data yet</div>
        )}
      </div>
    </div>
  )
}
