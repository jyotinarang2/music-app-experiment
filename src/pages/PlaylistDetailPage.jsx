import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getPlaylist, removeFromPlaylist, playUri } from '../api/spotify.js'
import { usePlayer } from '../contexts/PlayerContext.jsx'

function msToTime(ms) {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function PlaylistDetailPage() {
  const { id } = useParams()
  const [playlist, setPlaylist] = useState(null)
  const [loading, setLoading] = useState(true)
  const { deviceId } = usePlayer()

  useEffect(() => {
    getPlaylist(id).then(setPlaylist).catch(console.error).finally(() => setLoading(false))
  }, [id])

  const removeTrack = async (uri) => {
    await removeFromPlaylist(id, [uri])
    setPlaylist((prev) => ({
      ...prev,
      tracks: {
        ...prev.tracks,
        items: prev.tracks.items.filter((item) => item.track?.uri !== uri),
      },
    }))
  }

  const play = (uri) => { if (deviceId) playUri(deviceId, uri).catch(console.error) }

  if (loading) return <div className="loading">Loading...</div>
  if (!playlist) return <div className="error">Playlist not found</div>

  return (
    <div>
      <div className="playlist-detail-header">
        <img src={playlist.images?.[0]?.url} alt="" style={{ background: 'var(--surface-hover)' }} />
        <div className="playlist-detail-info">
          <h1>{playlist.name}</h1>
          <p>{playlist.tracks.total} tracks</p>
          <div style={{ marginTop: 16 }}>
            <button className="btn btn-primary" onClick={() => play(playlist.uri)}>Play</button>
          </div>
        </div>
      </div>

      <div className="track-list">
        {playlist.tracks.items.map(({ track }, i) =>
          track && (
            <div key={`${track.id}-${i}`} className="track-item" onClick={() => play(track.uri)}>
              <img src={track.album.images.at(-1)?.url} alt="" />
              <div className="track-item-info">
                <div className="track-item-name">{track.name}</div>
                <div className="track-item-sub">{track.artists.map((a) => a.name).join(', ')}</div>
              </div>
              <span className="track-item-duration">{msToTime(track.duration_ms)}</span>
              <button
                className="btn btn-outline"
                style={{ marginLeft: 8, fontSize: '0.75rem' }}
                onClick={(e) => { e.stopPropagation(); removeTrack(track.uri) }}
              >
                Remove
              </button>
            </div>
          )
        )}
      </div>
    </div>
  )
}
