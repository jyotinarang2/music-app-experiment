import { useEffect, useRef, useState } from 'react'
import { getToken, isExpired, refreshToken } from '../auth/pkce.js'

export function useSpotifyPlayer() {
  const [isReady, setIsReady] = useState(false)
  const [deviceId, setDeviceId] = useState(null)
  const [playerState, setPlayerState] = useState(null)
  const [volume, setVolumeState] = useState(0.5)
  const playerRef = useRef(null)

  useEffect(() => {
    window.onSpotifyWebPlaybackSDKReady = () => {
      const player = new window.Spotify.Player({
        name: 'Music App',
        getOAuthToken: async (cb) => cb(isExpired() ? await refreshToken() : getToken()),
        volume: 0.5,
      })

      player.addListener('ready', ({ device_id }) => {
        setDeviceId(device_id)
        setIsReady(true)
      })
      player.addListener('player_state_changed', setPlayerState)
      player.connect()
      playerRef.current = player
    }

    const script = document.createElement('script')
    script.src = 'https://sdk.scdn.co/spotify-player.js'
    document.body.appendChild(script)

    return () => { playerRef.current?.disconnect() }
  }, [])

  const togglePlay = () => playerRef.current?.togglePlay()
  const nextTrack = () => playerRef.current?.nextTrack()
  const prevTrack = () => playerRef.current?.previousTrack()
  const setVolume = (v) => { playerRef.current?.setVolume(v); setVolumeState(v) }

  return {
    isReady,
    deviceId,
    currentTrack: playerState?.track_window?.current_track ?? null,
    isPaused: playerState?.paused ?? true,
    volume,
    togglePlay,
    nextTrack,
    prevTrack,
    setVolume,
  }
}
