import { NavLink, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/', label: 'Home', icon: 'home' },
  { path: '/history', label: 'History', icon: 'history' },
  { path: '/settings', label: 'Settings', icon: 'settings' },
]

export default function Sidebar() {
  const location = useLocation()

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 flex flex-col bg-surface-container z-20">
      {/* Logo */}
      <div className="p-8">
        <div className="font-mono text-xl tracking-tighter text-white font-bold mb-1">
          Shrink<span className="text-primary-container">Cast</span>
        </div>
        <div className="text-[0.6875rem] font-label uppercase tracking-[0.05em] text-on-surface-variant">
          Kinetic Lab v1.0
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 mt-4">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path === '/' && location.pathname.startsWith('/results'))
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-6 py-4 transition-all duration-200 active:scale-[0.98] ${
                isActive
                  ? 'text-primary-container border-r-2 border-primary-container bg-background font-bold'
                  : 'text-on-surface-variant hover:text-white hover:bg-background'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="font-body text-sm">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      {/* System Status */}
      <div className="p-6 mt-auto">
        <div className="bg-surface-container-high rounded-xl p-4 border border-outline-variant/30">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
            <span className="text-[0.6875rem] font-mono text-primary-container">SYSTEM READY</span>
          </div>
          <div className="text-[0.625rem] font-mono text-on-surface-variant">
            CPU: 12% | RAM: 1.2GB
          </div>
        </div>
      </div>
    </aside>
  )
}
