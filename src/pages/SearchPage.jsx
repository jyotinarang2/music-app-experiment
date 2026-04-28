import { useState, useCallback } from 'react'
import { search, playUri } from '../api/spotify.js'
import { usePlayer } from '../contexts/PlayerContext.jsx'

function msToTime(ms) {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const { deviceId } = usePlayer()

  const handleSearch = useCallback(async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    try { setResults(await search(query)) }
    finally { setLoading(false) }
  }, [query])

  const play = (uri) => { if (deviceId) playUri(deviceId, uri).catch(console.error) }

  return (
    <div>
      <div className="page-header"><h1>Search</h1></div>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          type="search"
          placeholder="Search for tracks, albums, artists..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </form>

      {loading && <div className="loading">Searching...</div>}

      {results && (
        <>
          {results.tracks?.items.length > 0 && (
            <div className="search-results-section">
              <h2>Tracks</h2>
              <div className="track-list">
                {results.tracks.items.map((track) => (
                  <div key={track.id} className="track-item" onClick={() => play(track.uri)}>
                    <img src={track.album.images.at(-1)?.url} alt="" />
                    <div className="track-item-info">
                      <div className="track-item-name">{track.name}</div>
                      <div className="track-item-sub">
                        {track.artists.map((a) => a.name).join(', ')} · {track.album.name}
                      </div>
                    </div>
                    <span className="track-item-duration">{msToTime(track.duration_ms)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.albums?.items.length > 0 && (
            <div className="search-results-section">
              <h2>Albums</h2>
              <div className="card-grid">
                {results.albums.items.map((album) => (
                  <div key={album.id} className="card" onClick={() => play(album.uri)}>
                    <img src={album.images[0]?.url} alt="" />
                    <div className="card-name">{album.name}</div>
                    <div className="card-sub">{album.artists.map((a) => a.name).join(', ')}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.artists?.items.length > 0 && (
            <div className="search-results-section">
              <h2>Artists</h2>
              <div className="card-grid">
                {results.artists.items.map((artist) => (
                  <div key={artist.id} className="card">
                    <img src={artist.images[0]?.url} alt="" style={{ borderRadius: '50%' }} />
                    <div className="card-name">{artist.name}</div>
                    <div className="card-sub">{artist.genres.slice(0, 2).join(', ')}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
