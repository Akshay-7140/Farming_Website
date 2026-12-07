import { useMemo } from 'react'
import { useAsync } from './useAsync'
import { api } from '../services/api'

/** Users and customers keyed by id, for turning foreign keys into names. */
export function useLookups() {
  const { data, loading } = useAsync(() => api.lookups(), [])
  return useMemo(() => {
    const users = data?.users || []
    const customers = data?.customers || []
    const uMap = Object.fromEntries(users.map((u) => [u.id, u]))
    const cMap = Object.fromEntries(customers.map((c) => [c.id, c]))
    return {
      loading,
      users,
      customers,
      userName: (id) => uMap[id]?.name || '—',
      customerName: (id) => cMap[id]?.company || cMap[id]?.name || '—',
    }
  }, [data, loading])
}
