import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Runs an async function, tracks loading/error, and can refresh itself.
 * refreshMs: poll interval. It also refreshes when the tab becomes visible again,
 * which gives the dashboard automatic updates.
 */
export function useAsync(fn, deps = [], { refreshMs } = {}) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const fnRef = useRef(fn)
  fnRef.current = fn
  const alive = useRef(true)
  const ticket = useRef(0)

  const run = useCallback(async (silent) => {
    const mine = ++ticket.current
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const data = await fnRef.current()
      if (alive.current && mine === ticket.current) setState({ data, loading: false, error: null })
    } catch (e) {
      if (alive.current && mine === ticket.current)
        setState((s) => ({ ...s, loading: false, error: e.message || 'Something went wrong' }))
    }
  }, [])

  useEffect(() => {
    alive.current = true
    return () => { alive.current = false }
  }, [])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { run(false) }, deps)

  useEffect(() => {
    if (!refreshMs) return undefined
    const t = setInterval(() => run(true), refreshMs)
    const onVisible = () => document.visibilityState === 'visible' && run(true)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refreshMs, run])

  return { ...state, reload: () => run(true), reloadWithSpinner: () => run(false) }
}

export function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}
