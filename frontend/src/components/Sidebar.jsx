import { NavLink } from "react-router-dom";

export default function Sidebar({ logo = "RideApp", navItems = [], userName, onSignOut }) {
  return (
    <aside className="flex flex-col h-screen w-64 bg-white border-r border-gray-200">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">{logo}</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`
            }
          >
            {item.icon && <span className="w-5 h-5">{item.icon}</span>}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User info + sign out */}
      <div className="px-4 py-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold flex-shrink-0">
              {userName ? userName.charAt(0).toUpperCase() : "?"}
            </div>
            <span className="text-sm font-medium text-gray-700 truncate">
              {userName || "Guest"}
            </span>
          </div>
          <button
            onClick={onSignOut}
            className="text-xs font-medium text-red-500 hover:text-red-600 transition-colors flex-shrink-0"
          >
            Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}
