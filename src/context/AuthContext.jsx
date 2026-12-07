import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'

const AuthCtx = createContext(null)
const TOKEN_KEY = 'cf_access'
const REFRESH_KEY = 'cf_refresh'

// What each role may do. Pages and buttons read from here, and the Django
// permission classes will enforce the same rules on the server.
const PERMISSIONS = {
  Admin: { delete: true, team: true, reports: true, manageRoles: true },
  Manager: { delete: true, team: true, reports: true, manageRoles: false },
  'Sales Representative': { delete: false, team: false, reports: false, manageRoles: false },
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) { setBooting(false); return }
    api.auth.me(token)
      .then(setUser)
      .catch(() => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(REFRESH_KEY) })
      .finally(() => setBooting(false))
  }, [])

  const startSession = useCallback((res) => {
    localStorage.setItem(TOKEN_KEY, res.access)
    localStorage.setItem(REFRESH_KEY, res.refresh)
    setUser(res.user)
    return res.user
  }, [])

  const login = useCallback(async (email, password) => startSession(await api.auth.login(email, password)), [startSession])
  const register = useCallback(async (data) => startSession(await api.auth.register(data)), [startSession])
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user, booting, login, register, logout, setUser,
      can: (action) => Boolean(user && PERMISSIONS[user.role]?.[action]),
    }),
    [user, booting, login, register, logout],
  )
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
