# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # Install dependencies
npm run dev       # Dev server at http://localhost:5173
npm run build     # Production build → dist/
npm run preview   # Preview production build
npm run lint      # ESLint (flat config, ESLint 9)
```

## Environment Setup

Copy `.env.example` to `.env` and fill in your Spotify app's client ID:
```
VITE_SPOTIFY_CLIENT_ID=your_client_id
```

In the Spotify Developer Dashboard, add `http://localhost:5173/callback` as a Redirect URI. **Spotify Premium is required** for the Web Playback SDK (in-browser audio streaming).

## Architecture

### Auth Flow (`src/auth/pkce.js`)
OAuth 2.0 PKCE. `initiateLogin()` generates a random verifier (saved in `sessionStorage`), derives its SHA-256 challenge, and redirects to Spotify's `/authorize`. After Spotify redirects to `/callback`, `exchangeCode(code)` POSTs to `/api/token` with the verifier. Tokens (`access_token`, `refresh_token`, expiry timestamp) are stored in `localStorage`. `isExpired()` uses a 60-second buffer before actual expiry. The verifier lives in `sessionStorage` only during the OAuth round-trip to avoid replay attacks.

### API Layer (`src/api/spotify.js`)
Single `req()` helper that prepends `https://api.spotify.com/v1`, attaches the Bearer token (auto-refreshing via `refreshToken()` if expired), and throws on non-2xx. All exported functions are thin wrappers over `req()`.

**Playing audio requires two steps:**
1. `transferPlayback(deviceId)` — moves Spotify's active device to the SDK player
2. `playUri(deviceId, uri)` — for `spotify:track:*` URIs sends `{ uris: [...] }`; for album/playlist URIs sends `{ context_uri }` for continuous queue playback

### State Management
Two React contexts, both initialized in `App.jsx` wrapping all routes:

- **`AuthContext`** (`src/contexts/AuthContext.jsx`) — holds the `user` object from `/me`, bootstrapped on mount if a token exists. Exposes `login(user)` and `logout()`.
- **`PlayerContext`** (`src/contexts/PlayerContext.jsx`) — thin wrapper around `useSpotifyPlayer`, exposes `{ isReady, deviceId, currentTrack, isPaused, volume, togglePlay, nextTrack, prevTrack, setVolume }`.

### Web Playback SDK (`src/hooks/useSpotifyPlayer.js`)
Dynamically injects the SDK `<script>` on mount and initializes `window.Spotify.Player` inside `window.onSpotifyWebPlaybackSDKReady`. The `getOAuthToken` callback auto-refreshes if the token is expired. `deviceId` becomes available in the `ready` event and is required for all `playUri` / `transferPlayback` calls. State comes from the `player_state_changed` listener.

### Routing (`src/App.jsx`)
React Router v6 with nested layout routes:

```
/              → LoginPage (redirects to /home if already authed)
/callback      → CallbackPage (exchanges code → token, then → /home)
<ProtectedRoute>           (redirects to / if no user in AuthContext)
  <Layout>                 (sidebar + persistent Player bar at bottom)
    /home                  → HomePage
    /search                → SearchPage
    /playlists             → PlaylistsPage
    /playlists/:id         → PlaylistDetailPage
    /stats                 → StatsPage
```

`ProtectedRoute` renders `<Outlet />` when a user exists, otherwise `<Navigate to="/" />`. `Layout` uses CSS grid (`app-layout`) with areas: `sidebar | main` on top, `player` spanning full width on bottom.

### Styling (`src/index.css`)
Single global stylesheet using CSS custom properties (`--bg`, `--surface`, `--primary`, etc.). No CSS modules or CSS-in-JS. Class names follow a flat BEM-lite convention (e.g. `.track-item`, `.track-item-name`, `.player-bar`).
