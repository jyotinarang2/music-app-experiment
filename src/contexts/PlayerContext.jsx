import { createContext, useContext } from 'react'
import { useSpotifyPlayer } from '../hooks/useSpotifyPlayer.js'

const PlayerContext = createContext(null)

export function PlayerProvider({ children }) {
  const player = useSpotifyPlayer()
  return <PlayerContext.Provider value={player}>{children}</PlayerContext.Provider>
}

export const usePlayer = () => useContext(PlayerContext)
