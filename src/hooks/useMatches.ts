import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getGroupMatches, getKnockoutMatches, updateMatchScore } from '../lib/api'

export function useGroupMatches() {
  return useQuery({ queryKey: ['matches', 'group'], queryFn: getGroupMatches })
}

export function useKnockoutMatches() {
  return useQuery({ queryKey: ['matches', 'knockout'], queryFn: getKnockoutMatches })
}

export function useUpdateMatchScore() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ matchId, homeScore, awayScore, extraTime, completed }: {
      matchId: string; homeScore: number; awayScore: number; extraTime: boolean; completed: boolean
    }) => updateMatchScore(matchId, homeScore, awayScore, extraTime, completed),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['matches'] })
      qc.invalidateQueries({ queryKey: ['teams'] })
      qc.invalidateQueries({ queryKey: ['owner_rankings'] })
    },
  })
}
