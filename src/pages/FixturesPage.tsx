import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { useGroupMatches } from '../hooks/useMatches'
import MatchCard from '../components/MatchCard'
import LoadingSpinner from '../components/LoadingSpinner'

export default function FixturesPage() {
  const { data: matches, isLoading, error } = useGroupMatches()
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedGroup, setSelectedGroup] = useState<string>('all')

  const dates = useMemo(() => {
    if (!matches) return []
    const set = new Set(matches.map(m => m.match_date))
    return Array.from(set).sort()
  }, [matches])

  const groups = useMemo(() => {
    if (!matches) return []
    const set = new Set(matches.map(m => m.group_name).filter(Boolean) as string[])
    return Array.from(set).sort()
  }, [matches])

  const activeDate = selectedDate ?? dates[0]

  const filtered = useMemo(() => {
    if (!matches) return []
    return matches.filter(m => {
      const dateOk = !activeDate || m.match_date === activeDate
      const groupOk = selectedGroup === 'all' || m.group_name === selectedGroup
      return dateOk && groupOk
    }).sort((a, b) => a.match_time.localeCompare(b.match_time))
  }, [matches, activeDate, selectedGroup])

  if (isLoading) return <LoadingSpinner text="Loading fixtures..." />
  if (error) return <div className="text-red-400 text-center py-16">Error loading fixtures</div>

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Group Stage Fixtures</h1>
        <p className="text-slate-400 text-sm mt-1">All 72 group stage matches</p>
      </div>

      {/* Group filter */}
      <div className="flex gap-2 flex-wrap mb-4">
        <button
          onClick={() => setSelectedGroup('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedGroup === 'all' ? 'bg-indigo-600 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}
        >
          All Groups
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

      {/* Date tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6 pb-2">
        {dates.map(date => {
          const d = parseISO(date)
          const hasCompleted = matches?.some(m => m.match_date === date && m.completed)
          return (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`flex-shrink-0 flex flex-col items-center px-3 py-2 rounded-xl text-xs font-medium transition-all min-w-[60px] ${
                activeDate === date
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              <span className="font-semibold">{format(d, 'MMM d')}</span>
              <span className="opacity-70">{format(d, 'EEE')}</span>
              {hasCompleted && <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-0.5"></span>}
            </button>
          )
        })}
      </div>

      {/* Match cards */}
      {activeDate && (
        <div>
          <h2 className="text-base font-semibold text-slate-300 mb-3">
            {format(parseISO(activeDate), 'EEEE, MMMM d, yyyy')}
          </h2>
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No matches for this selection</p>
            ) : (
              filtered.map(match => <MatchCard key={match.id} match={match} />)
            )}
          </div>
        </div>
      )}
    </div>
  )
}
