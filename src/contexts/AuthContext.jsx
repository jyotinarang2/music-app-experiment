import { createContext, useContext, useEffect, useState } from 'react'
import { getToken, clearTokens } from '../auth/pkce.js'
import { getMe } from '../api/spotify.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!getToken()) { setLoading(false); return }
    getMe().then(setUser).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const logout = () => { clearTokens(); setUser(null) }
  const login = (userData) => setUser(userData)

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
