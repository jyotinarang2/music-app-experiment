import { getToken, isExpired, refreshToken } from '../auth/pkce.js'

async function token() {
  if (isExpired()) return refreshToken()
  return getToken()
}

async function req(path, opts = {}) {
  const res = await fetch(`https://api.spotify.com/v1${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${await token()}`,
      'Content-Type': 'application/json',
      ...opts.headers,
    },
  })
  if (!res.ok) throw new Error(`Spotify ${res.status}: ${path}`)
  return res.status === 204 ? null : res.json()
}

export const getMe = () => req('/me')

export const search = (q, types = ['track', 'album', 'artist'], limit = 20) =>
  req(`/search?q=${encodeURIComponent(q)}&type=${types.join(',')}&limit=${limit}`)

export const getTopTracks = (range = 'medium_term', limit = 20) =>
  req(`/me/top/tracks?time_range=${range}&limit=${limit}`)

export const getTopArtists = (range = 'medium_term', limit = 20) =>
  req(`/me/top/artists?time_range=${range}&limit=${limit}`)

export const getUserPlaylists = () => req('/me/playlists?limit=50')

export const getPlaylist = (id) => req(`/playlists/${id}`)

export const createPlaylist = (userId, name) =>
  req(`/users/${userId}/playlists`, {
    method: 'POST',
    body: JSON.stringify({ name, public: false }),
  })

export const addToPlaylist = (id, uris) =>
  req(`/playlists/${id}/tracks`, { method: 'POST', body: JSON.stringify({ uris }) })

export const removeFromPlaylist = (id, uris) =>
  req(`/playlists/${id}/tracks`, {
    method: 'DELETE',
    body: JSON.stringify({ tracks: uris.map((uri) => ({ uri })) }),
  })

export const transferPlayback = (deviceId) =>
  req('/me/player', {
    method: 'PUT',
    body: JSON.stringify({ device_ids: [deviceId], play: true }),
  })

export const playUri = (deviceId, uri) =>
  req(`/me/player/play?device_id=${deviceId}`, {
    method: 'PUT',
    body: JSON.stringify(
      uri.startsWith('spotify:track:') ? { uris: [uri] } : { context_uri: uri }
    ),
  })
