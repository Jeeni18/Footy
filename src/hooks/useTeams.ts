import { useQuery } from '@tanstack/react-query'
import { getTeams, getTeam } from '../lib/api'

export function useTeams() {
  return useQuery({ queryKey: ['teams'], queryFn: getTeams })
}

export function useTeam(id: string) {
  return useQuery({ queryKey: ['teams', id], queryFn: () => getTeam(id), enabled: !!id })
}
