import { usePlayer } from '../contexts/PlayerContext.jsx'

export default function Player() {
  const { currentTrack, isPaused, volume, togglePlay, nextTrack, prevTrack, setVolume } = usePlayer()

  return (
    <div className="player-bar">
      <div className="player-track">
        {currentTrack ? (
          <>
            <img src={currentTrack.album.images[0]?.url} alt={currentTrack.album.name} />
            <div className="player-track-info">
              <div className="player-track-name">{currentTrack.name}</div>
              <div className="player-track-artist">
                {currentTrack.artists.map((a) => a.name).join(', ')}
              </div>
            </div>
          </>
        ) : (
          <div className="player-track-info">
            <div className="player-track-name" style={{ color: 'var(--text-muted)' }}>
              No track playing
            </div>
          </div>
        )}
      </div>

      <div className="player-controls">
        <button className="player-btn" onClick={prevTrack} aria-label="Previous">⏮</button>
        <button className="player-btn play" onClick={togglePlay} aria-label={isPaused ? 'Play' : 'Pause'}>
          {isPaused ? '▶' : '⏸'}
        </button>
        <button className="player-btn" onClick={nextTrack} aria-label="Next">⏭</button>
      </div>

      <div className="player-volume">
        <span>🔊</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
        />
      </div>
    </div>
  )
}
