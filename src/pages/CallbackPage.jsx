import { useState, useEffect, useRef } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { exchangeCode } from '../auth/pkce.js'
import { getMe } from '../api/spotify.js'
import { useAuth } from '../contexts/AuthContext.jsx'

export default function CallbackPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const ran = useRef(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    const code = new URLSearchParams(window.location.search).get('code')
    if (!code) { navigate('/', { replace: true }); return }

    exchangeCode(code)
      .then(() => getMe())
      .then((user) => {
        login(user)
        setReady(true)
      })
      .catch(() => navigate('/', { replace: true }))
  }, [navigate, login])

  if (ready) return <Navigate to="/home" replace />
  return <div className="loading">Connecting to Spotify...</div>
}
