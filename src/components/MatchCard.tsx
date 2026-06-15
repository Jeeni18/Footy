import { useState } from 'react'
import { Check, Clock, MapPin } from 'lucide-react'
import type { Match } from '../types'
import { useAuth } from '../context/AuthContext'
import { useUpdateMatchScore } from '../hooks/useMatches'

interface MatchCardProps {
  match: Match
}

export default function MatchCard({ match }: MatchCardProps) {
  const { role } = useAuth()
  const updateScore = useUpdateMatchScore()
  const [homeInput, setHomeInput] = useState(match.home_score?.toString() ?? '')
  const [awayInput, setAwayInput] = useState(match.away_score?.toString() ?? '')
  const [extraTime, setExtraTime] = useState(match.extra_time_or_penalties)
  const [saving, setSaving] = useState(false)

  const isKnockout = match.stage !== 'group'
  const homeTeam = match.home_team
  const awayTeam = match.away_team

  if (!homeTeam || !awayTeam) {
    return (
      <div className="match-card p-4 opacity-50">
        <p className="text-slate-400 text-sm text-center">Teams TBD</p>
      </div>
    )
  }

  async function handleSave() {
    const h = parseInt(homeInput)
    const a = parseInt(awayInput)
    if (isNaN(h) || isNaN(a) || h < 0 || a < 0) return
    setSaving(true)
    try {
      await updateScore.mutateAsync({
        matchId: match.id,
        homeScore: h,
        awayScore: a,
        extraTime,
        completed: true,
      })
    } finally {
      setSaving(false)
    }
  }

  const potBadgeColor = (pot: number) => {
    const colors = ['', 'bg-yellow-500/20 text-yellow-400', 'bg-blue-500/20 text-blue-400', 'bg-green-500/20 text-green-400', 'bg-purple-500/20 text-purple-400', 'bg-red-500/20 text-red-400', 'bg-pink-500/20 text-pink-400']
    return colors[pot] || 'bg-slate-500/20 text-slate-400'
  }

  return (
    <div className={`match-card p-4 ${match.completed ? 'border-green-500/20' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {match.group_name && (
            <span className="text-xs font-semibold bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded">
              Group {match.group_name}
            </span>
          )}
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Clock size={11} />
            {match.match_time}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {match.completed && (
            <span className="flex items-center gap-1 text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded">
              <Check size={11} /> Final
            </span>
          )}
          {match.extra_time_or_penalties && match.completed && (
            <span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">AET/P</span>
          )}
        </div>
      </div>

      {/* Teams + Score */}
      <div className="flex items-center gap-3">
        {/* Home Team */}
        <div className="flex-1 text-right">
          <p className="font-semibold text-white text-sm sm:text-base">{homeTeam.team_name}</p>
          <p className="text-xs text-slate-500">
            <span className={`text-xs px-1.5 py-0.5 rounded ${potBadgeColor(homeTeam.pot_number)}`}>P{homeTeam.pot_number}</span>
            {' '}
            <span className="text-slate-400">{homeTeam.owner?.name}</span>
          </p>
        </div>

        {/* Score */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {role === 'admin' && !match.completed ? (
            <>
              <input
                type="number"
                min="0"
                value={homeInput}
                onChange={e => setHomeInput(e.target.value)}
                className="w-12 text-center bg-slate-800 border border-slate-600 rounded-lg py-1.5 text-white text-lg font-bold focus:outline-none focus:border-indigo-500"
              />
              <span className="text-slate-400 font-bold text-lg">—</span>
              <input
                type="number"
                min="0"
                value={awayInput}
                onChange={e => setAwayInput(e.target.value)}
                className="w-12 text-center bg-slate-800 border border-slate-600 rounded-lg py-1.5 text-white text-lg font-bold focus:outline-none focus:border-indigo-500"
              />
            </>
          ) : role === 'admin' && match.completed ? (
            <>
              <input
                type="number"
                min="0"
                value={homeInput}
                onChange={e => setHomeInput(e.target.value)}
                className="w-12 text-center bg-slate-800 border border-slate-600 rounded-lg py-1.5 text-white text-lg font-bold focus:outline-none focus:border-indigo-500"
              />
              <span className="text-slate-400 font-bold">—</span>
              <input
                type="number"
                min="0"
                value={awayInput}
                onChange={e => setAwayInput(e.target.value)}
                className="w-12 text-center bg-slate-800 border border-slate-600 rounded-lg py-1.5 text-white text-lg font-bold focus:outline-none focus:border-indigo-500"
              />
            </>
          ) : (
            <div className="flex items-center gap-2 px-3">
              {match.completed ? (
                <span className="text-2xl font-bold text-white">
                  {match.home_score} — {match.away_score}
                </span>
              ) : (
                <span className="text-sm text-slate-500 font-medium">vs</span>
              )}
            </div>
          )}
        </div>

        {/* Away Team */}
        <div className="flex-1">
          <p className="font-semibold text-white text-sm sm:text-base">{awayTeam.team_name}</p>
          <p className="text-xs text-slate-500">
            <span className={`text-xs px-1.5 py-0.5 rounded ${potBadgeColor(awayTeam.pot_number)}`}>P{awayTeam.pot_number}</span>
            {' '}
            <span className="text-slate-400">{awayTeam.owner?.name}</span>
          </p>
        </div>
      </div>

      {/* Admin controls */}
      {role === 'admin' && (
        <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between flex-wrap gap-2">
          {isKnockout && (
            <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={extraTime}
                onChange={e => setExtraTime(e.target.checked)}
                className="rounded border-slate-600 bg-slate-800 accent-indigo-500"
              />
              Match decided in Extra Time/Penalties
            </label>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="ml-auto px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-all"
          >
            {saving ? 'Saving...' : match.completed ? 'Update Score' : 'Save Score'}
          </button>
        </div>
      )}

      {/* Venue */}
      {match.venue && (
        <p className="mt-2 text-xs text-slate-600 flex items-center gap-1">
          <MapPin size={10} />
          {match.venue}
        </p>
      )}
    </div>
  )
}
