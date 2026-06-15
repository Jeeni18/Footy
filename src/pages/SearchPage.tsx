import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, Users, Trophy } from 'lucide-react'
import { useTeams } from '../hooks/useTeams'
import { useOwners } from '../hooks/useOwners'
import { useGroupMatches } from '../hooks/useMatches'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const { data: teams } = useTeams()
  const { data: owners } = useOwners()
  const { data: matches } = useGroupMatches()

  const q = query.toLowerCase().trim()

  const filteredTeams = useMemo(() =>
    !q ? [] : (teams ?? []).filter(t => t.team_name.toLowerCase().includes(q)).slice(0, 8),
    [teams, q]
  )

  const filteredOwners = useMemo(() =>
    !q ? [] : (owners ?? []).filter(o => o.name.toLowerCase().includes(q)).slice(0, 8),
    [owners, q]
  )

  const filteredMatches = useMemo(() =>
    !q ? [] : (matches ?? []).filter(m =>
      m.home_team?.team_name.toLowerCase().includes(q) ||
      m.away_team?.team_name.toLowerCase().includes(q) ||
      m.venue?.toLowerCase().includes(q)
    ).slice(0, 6),
    [matches, q]
  )

  const hasResults = filteredTeams.length > 0 || filteredOwners.length > 0 || filteredMatches.length > 0

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">Search</h1>

      <div className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search teams, owners, venues..."
          autoFocus
          className="w-full bg-slate-800 border border-slate-700 rounded-2xl pl-11 pr-4 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors text-base"
        />
      </div>

      {!q && (
        <div className="text-center py-12 text-slate-500">
          <Search size={40} className="mx-auto mb-3 opacity-30" />
          <p>Start typing to search</p>
        </div>
      )}

      {q && !hasResults && (
        <div className="text-center py-12 text-slate-500">
          <p>No results for "<span className="text-slate-300">{query}</span>"</p>
        </div>
      )}

      {filteredTeams.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Trophy size={12} /> Teams
          </h2>
          <div className="space-y-2">
            {filteredTeams.map(t => (
              <Link
                key={t.id}
                to={`/teams/${t.id}`}
                className="flex items-center justify-between p-3 glass-card hover:border-indigo-500/40 transition-all"
              >
                <div>
                  <p className="font-semibold text-white">{t.team_name}</p>
                  <p className="text-xs text-slate-400">Pot {t.pot_number} · Group {(t as any).group_name} · {t.owner?.name}</p>
                </div>
                <p className="text-indigo-400 font-bold">{Number(t.total_points).toFixed(2)} pts</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {filteredOwners.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Users size={12} /> Owners
          </h2>
          <div className="space-y-2">
            {filteredOwners.map(o => (
              <Link
                key={o.id}
                to={`/owners/${o.id}`}
                className="flex items-center gap-3 p-3 glass-card hover:border-indigo-500/40 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold">
                  {o.name[0]}
                </div>
                <p className="font-semibold text-white">{o.name}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {filteredMatches.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Matches</h2>
          <div className="space-y-2">
            {filteredMatches.map(m => (
              <div key={m.id} className="flex items-center gap-3 p-3 glass-card">
                <div className="flex-1 text-right">
                  <p className="text-sm font-medium text-white">{m.home_team?.team_name}</p>
                </div>
                <div className="text-center px-2">
                  {m.completed
                    ? <p className="text-white font-bold">{m.home_score}–{m.away_score}</p>
                    : <p className="text-slate-400 text-sm">vs</p>
                  }
                  <p className="text-xs text-slate-500">Grp {m.group_name}</p>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{m.away_team?.team_name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
