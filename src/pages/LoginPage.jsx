import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { initiateLogin } from '../auth/pkce.js'
import { useAuth } from '../contexts/AuthContext.jsx'

export default function LoginPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user) navigate('/home', { replace: true })
  }, [user, navigate])

  const handleLogin = () => {
    setError(null)
    initiateLogin().catch((err) => {
      console.error('Login failed:', err)
      setError(err?.message ?? String(err))
    })
  }

  return (
    <div className="login-page">
      <h1>Music App</h1>
      <p>Stream, search, and manage your Spotify library.</p>
      <button className="btn btn-primary" onClick={handleLogin}>
        Login with Spotify
      </button>
      {error && <p style={{ color: 'red', marginTop: '1rem' }}>{error}</p>}
    </div>
  )
}
