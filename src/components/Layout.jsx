import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import Player from './Player.jsx'

export default function Layout() {
  const { user, logout } = useAuth()

  return (
    <div className="app-layout">
      <nav className="sidebar">
        <div className="sidebar-logo">Music App</div>
        <NavLink to="/home">Home</NavLink>
        <NavLink to="/search">Search</NavLink>
        <NavLink to="/playlists">Playlists</NavLink>
        <NavLink to="/stats">Stats</NavLink>
        <div className="sidebar-spacer" />
        <div className="sidebar-user">
          <span>{user?.display_name}</span>
          <button className="btn-logout" onClick={logout}>Logout</button>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
      <Player />
    </div>
  )
}
