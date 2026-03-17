import { NavLink } from 'react-router-dom'

export default function Navbar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
    }`

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-blue-600">NewsAgg</span>
        </div>
        <div className="flex gap-2">
          <NavLink to="/" className={linkClass} end>
            Feed
          </NavLink>
          <NavLink to="/sources" className={linkClass}>
            Sources
          </NavLink>
        </div>
      </div>
    </nav>
  )
}
