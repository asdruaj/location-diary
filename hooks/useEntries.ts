import { fetchLocalEntries } from '@/lib/sqlite/queries'
import { useQuery } from '@tanstack/react-query'

export const useEntries = () => {
  const { isLoading, data: entries, error } = useQuery({
    queryKey: ['entries'],
    queryFn: fetchLocalEntries,
  })

  return { entries, isLoading, error }
}
