import { useState } from 'react'
import { useBracketSlots, useUpdateBracketSlot } from '../hooks/useBracket'
import { useKnockoutMatches, useUpdateMatchScore } from '../hooks/useMatches'
import { useTeams } from '../hooks/useTeams'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { GitBranch, Check, X } from 'lucide-react'
import { format, parseISO } from 'date-fns'

function SlotCell({
  slotNum,
  onEdit,
  isAdmin,
}: {
  slotNum: number
  onEdit?: (slotNum: number) => void
  isAdmin: boolean
}) {
  const { data: slots } = useBracketSlots()
  const slot = slots?.find(s => s.slot_number === slotNum)

  return (
    <div
      className={`flex items-center justify-between px-3 py-2 rounded-lg border min-w-[140px] text-sm
        ${slot?.team ? 'bg-indigo-900/30 border-indigo-500/40 text-white' : 'bg-slate-800/50 border-slate-700/50 text-slate-500'}`}
    >
      <span className="truncate">{slot?.team?.team_name ?? `Slot ${slotNum}`}</span>
      {slot?.team && (
        <span className="text-xs text-slate-400 ml-1 flex-shrink-0">{slot.team.owner?.name}</span>
      )}
      {isAdmin && (
        <button
          onClick={() => onEdit?.(slotNum)}
          className="ml-2 text-xs text-slate-500 hover:text-indigo-400 flex-shrink-0"
        >
          ✎
        </button>
      )}
    </div>
  )
}

function KnockoutMatchCard({ match }: { match: any }) {
  const { role } = useAuth()
  const update = useUpdateMatchScore()
  const [home, setHome] = useState(match.home_score?.toString() ?? '')
  const [away, setAway] = useState(match.away_score?.toString() ?? '')
  const [extraTime, setExtraTime] = useState(match.extra_time_or_penalties ?? false)
  const [saving, setSaving] = useState(false)

  const isAdmin = role === 'admin'

  async function handleSave() {
    const h = parseInt(home)
    const a = parseInt(away)
    if (isNaN(h) || isNaN(a)) return
    setSaving(true)
    try {
      await update.mutateAsync({ matchId: match.id, homeScore: h, awayScore: a, extraTime, completed: true })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="match-card p-4 mb-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-slate-500">{format(parseISO(match.match_date), 'MMM d')} · {match.match_time}</span>
        <div className="flex items-center gap-1">
          {match.completed && <span className="text-xs text-green-400 flex items-center gap-1"><Check size={10} /> Final</span>}
          {match.extra_time_or_penalties && match.completed && <span className="text-xs text-amber-400">AET/P</span>}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex-1 text-right">
          <p className="text-sm font-semibold text-white truncate">{match.home_team?.team_name ?? 'TBD'}</p>
          {match.home_team?.owner && <p className="text-xs text-slate-500">{match.home_team.owner.name}</p>}
        </div>

        {isAdmin ? (
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <input type="number" min="0" value={home} onChange={e => setHome(e.target.value)}
              className="w-10 text-center bg-slate-800 border border-slate-600 rounded py-1 text-white text-sm focus:outline-none focus:border-indigo-500" />
            <span className="text-slate-400">—</span>
            <input type="number" min="0" value={away} onChange={e => setAway(e.target.value)}
              className="w-10 text-center bg-slate-800 border border-slate-600 rounded py-1 text-white text-sm focus:outline-none focus:border-indigo-500" />
          </div>
        ) : (
          <div className="px-3 flex-shrink-0 text-center">
            {match.completed
              ? <p className="text-white font-bold">{match.home_score}–{match.away_score}</p>
              : <p className="text-slate-500 text-sm">vs</p>}
          </div>
        )}

        <div className="flex-1">
          <p className="text-sm font-semibold text-white truncate">{match.away_team?.team_name ?? 'TBD'}</p>
          {match.away_team?.owner && <p className="text-xs text-slate-500">{match.away_team.owner.name}</p>}
        </div>
      </div>

      {isAdmin && (
        <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between gap-2 flex-wrap">
          <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
            <input type="checkbox" checked={extraTime} onChange={e => setExtraTime(e.target.checked)}
              className="accent-indigo-500 rounded" />
            Extra Time / Penalties
          </label>
          <button onClick={handleSave} disabled={saving}
            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs rounded-lg transition-all">
            {saving ? 'Saving...' : match.completed ? 'Update' : 'Save'}
          </button>
        </div>
      )}

      <p className="text-xs text-slate-600 mt-1.5">{match.venue}</p>
    </div>
  )
}

function SlotEditModal({
  slotNum,
  onClose,
}: {
  slotNum: number
  onClose: () => void
}) {
  const { data: teams } = useTeams()
  const updateSlot = useUpdateBracketSlot()
  const { data: slots } = useBracketSlots()
  const [search, setSearch] = useState('')

  const current = slots?.find(s => s.slot_number === slotNum)
  const filtered = (teams ?? []).filter(t =>
    t.team_name.toLowerCase().includes(search.toLowerCase())
  ).slice(0, 12)

  async function select(teamId: string | null) {
    await updateSlot.mutateAsync({ slotNumber: slotNum, teamId })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="glass-card p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-white">Assign Team to Slot {slotNum}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={18} /></button>
        </div>

        <input
          type="text"
          placeholder="Search team..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          autoFocus
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 mb-3"
        />

        <div className="space-y-1 max-h-64 overflow-y-auto">
          {current?.team && (
            <button onClick={() => select(null)}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors">
              ✕ Clear slot
            </button>
          )}
          {filtered.map(t => (
            <button
              key={t.id}
              onClick={() => select(t.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors
                ${current?.team_id === t.id ? 'bg-indigo-600/30 text-indigo-300' : 'text-slate-200 hover:bg-white/10'}`}
            >
              <span className="font-medium">{t.team_name}</span>
              <span className="text-slate-400 ml-2 text-xs">P{t.pot_number} · {t.owner?.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const ROUND_STAGES: Record<string, { label: string; slotRange: [number, number] }> = {
  round_of_32: { label: 'Round of 32', slotRange: [1, 32] },
  round_of_16: { label: 'Round of 16', slotRange: [33, 48] },
  quarterfinal: { label: 'Quarterfinals', slotRange: [49, 56] },
  semifinal: { label: 'Semifinals', slotRange: [57, 60] },
  final: { label: 'Final', slotRange: [61, 62] },
}

export default function BracketPage() {
  const { role } = useAuth()
  const { isLoading: slotsLoading } = useBracketSlots()
  const { data: knockoutMatches, isLoading: matchesLoading } = useKnockoutMatches()
  const [editingSlot, setEditingSlot] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<string>('round_of_32')

  const isAdmin = role === 'admin'

  if (slotsLoading || matchesLoading) return <LoadingSpinner text="Loading bracket..." />

  const stageMatches = knockoutMatches?.filter(m => m.stage === activeTab) ?? []

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <GitBranch size={24} className="text-indigo-400" />
          Knockout Bracket
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Teams advance through 5 rounds. {isAdmin ? 'Click ✎ to assign teams to slots.' : ''}
        </p>
      </div>

      {/* Round tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6 pb-1">
        {Object.entries(ROUND_STAGES).map(([key, { label }]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${activeTab === key ? 'bg-indigo-600 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bracket slots (left panel) */}
        <div className="glass-card p-5">
          <h2 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider text-slate-400">
            {ROUND_STAGES[activeTab]?.label} Slots
          </h2>
          {activeTab === 'round_of_32' ? (
            <div className="space-y-1.5">
              {Array.from({ length: 32 }, (_, i) => i + 1).map(n => (
                <SlotCell key={n} slotNum={n} onEdit={setEditingSlot} isAdmin={isAdmin} />
              ))}
            </div>
          ) : (
            <div className="text-slate-400 text-sm py-8 text-center">
              <p>Winners advance automatically based on bracket results.</p>
              <p className="mt-2 text-slate-500 text-xs">Admins can manually assign teams to slots via Round of 32.</p>
            </div>
          )}
        </div>

        {/* Knockout match scores (right panel) */}
        <div>
          <h2 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider text-slate-400">
            {ROUND_STAGES[activeTab]?.label} Matches
          </h2>
          {stageMatches.length === 0 ? (
            <div className="glass-card p-8 text-center text-slate-500">
              <GitBranch size={32} className="mx-auto mb-3 opacity-30" />
              <p>No matches scheduled for this round yet</p>
            </div>
          ) : (
            <div>
              {stageMatches.map(m => (
                <KnockoutMatchCard key={m.id} match={m} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bracket bonus info */}
      <div className="mt-6 glass-card p-4 border-amber-500/20">
        <p className="text-amber-400 text-sm font-medium">Bracket Bonus</p>
        <p className="text-slate-400 text-xs mt-1">
          Each team earns +1 bonus point for every bracket slot they appear in. The bonus accumulates across all rounds.
        </p>
      </div>

      {editingSlot !== null && (
        <SlotEditModal slotNum={editingSlot} onClose={() => setEditingSlot(null)} />
      )}
    </div>
  )
}
