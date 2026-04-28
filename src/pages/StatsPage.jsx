import { useState, useEffect } from 'react'
import { getTopTracks, getTopArtists } from '../api/spotify.js'

const RANGES = [
  { key: 'short_term', label: 'Last 4 weeks' },
  { key: 'medium_term', label: '6 months' },
  { key: 'long_term', label: 'All time' },
]

export default function StatsPage() {
  const [range, setRange] = useState('medium_term')
  const [tracks, setTracks] = useState([])
  const [artists, setArtists] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([getTopTracks(range), getTopArtists(range)])
      .then(([t, a]) => { setTracks(t.items); setArtists(a.items) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [range])

  return (
    <div>
      <div className="page-header"><h1>Your Stats</h1></div>

      <div className="time-range-tabs">
        {RANGES.map(({ key, label }) => (
          <button
            key={key}
            className={`tab-btn${range === key ? ' active' : ''}`}
            onClick={() => setRange(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
          <div className="stats-section">
            <h2>Top Tracks</h2>
            <div className="top-list">
              {tracks.map((track, i) => (
                <div key={track.id} className="top-item">
                  <span className="top-item-rank">{i + 1}</span>
                  <img src={track.album.images.at(-1)?.url} alt="" />
                  <div className="top-item-info">
                    <div className="top-item-name">{track.name}</div>
                    <div className="top-item-sub">{track.artists.map((a) => a.name).join(', ')}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="stats-section">
            <h2>Top Artists</h2>
            <div className="top-list">
              {artists.map((artist, i) => (
                <div key={artist.id} className="top-item">
                  <span className="top-item-rank">{i + 1}</span>
                  <img src={artist.images.at(-1)?.url} alt="" style={{ borderRadius: '50%' }} />
                  <div className="top-item-info">
                    <div className="top-item-name">{artist.name}</div>
                    <div className="top-item-sub">{artist.genres.slice(0, 2).join(', ')}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
