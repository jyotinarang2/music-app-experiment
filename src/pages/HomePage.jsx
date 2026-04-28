import { useAuth } from '../contexts/AuthContext.jsx'
import { usePlayer } from '../contexts/PlayerContext.jsx'

export default function HomePage() {
  const { user } = useAuth()
  const { currentTrack, isReady } = usePlayer()

  return (
    <div>
      <div className="home-welcome">
        <h1>Hello, {user?.display_name?.split(' ')[0] ?? 'there'}</h1>
        <p>What do you want to listen to today?</p>
      </div>

      {!isReady && (
        <div className="home-sdk-notice">
          Web Playback SDK initializing. Requires a Spotify Premium account for in-browser playback.
        </div>
      )}

      {currentTrack && (
        <div>
          <h2>Now Playing</h2>
          <div className="track-item" style={{ background: 'var(--surface)', borderRadius: 8, marginTop: 12 }}>
            <img src={currentTrack.album.images[0]?.url} alt="" />
            <div className="track-item-info">
              <div className="track-item-name">{currentTrack.name}</div>
              <div className="track-item-sub">
                {currentTrack.artists.map((a) => a.name).join(', ')} · {currentTrack.album.name}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
