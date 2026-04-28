import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getUserPlaylists, createPlaylist } from '../api/spotify.js'
import { useAuth } from '../contexts/AuthContext.jsx'

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState([])
  const [newName, setNewName] = useState('')
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    getUserPlaylists()
      .then((data) => setPlaylists(data.items))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    const playlist = await createPlaylist(user.id, newName.trim())
    setPlaylists((prev) => [playlist, ...prev])
    setNewName('')
  }

  if (loading) return <div className="loading">Loading playlists...</div>

  return (
    <div>
      <div className="page-header"><h1>Playlists</h1></div>

      <form className="create-playlist-form" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="New playlist name..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">Create</button>
      </form>

      <div className="playlist-grid">
        {playlists.map((pl) => (
          <Link key={pl.id} to={`/playlists/${pl.id}`} className="card">
            <img src={pl.images?.[0]?.url} alt="" style={{ background: 'var(--surface-hover)' }} />
            <div className="card-name">{pl.name}</div>
            <div className="card-sub">{pl.tracks.total} tracks</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
