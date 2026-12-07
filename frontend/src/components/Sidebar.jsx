
import { NavLink } from "react-router-dom";
import useTheme from "../hooks/useTheme";

export default function Sidebar({
  logo = "RideApp",
  navItems = [],
  userName,
  onSignOut
}) {
  const { theme, toggle } = useTheme();

  return (
    <aside className="flex flex-col h-screen w-64 shrink-0 bg-card border-r border-line">

      {/* Logo - matching Login page */}
      <div className="px-6 py-5 border-b border-line">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 text-white flex items-center justify-center shadow-sm">
            <span className="material-icons text-2xl">
              local_taxi
            </span>
          </div>

          <span className="text-xl font-bold bg-gradient-to-r from-blue-800 via-blue-700 to-indigo-800 bg-clip-text text-transparent">
            {logo === "RideApp" ? "RideNow" : logo}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">

        {navItems.map((section, index) => (
          <div key={section.title || index}>

            {section.title && (
              <p className="px-3 mb-2 text-xs uppercase tracking-wider text-muted">
                {section.title}
              </p>
            )}

            <div className="space-y-1">
              {(section.items || []).map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-blue-800 via-blue-700 to-indigo-800 text-white shadow-md"
                        : "text-muted hover:bg-page hover:text-ink"
                    }`
                  }
                >
                  {item.icon && (
                    <span className="w-5 h-5 flex items-center justify-center">
                      {item.icon}
                    </span>
                  )}
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}

      </nav>

      {/* User info and controls */}
      <div className="px-4 py-4 border-t border-line">

        <div className="flex items-center gap-2 min-w-0 mb-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 text-white flex items-center justify-center text-sm font-bold shrink-0">
            {userName ? userName.charAt(0).toUpperCase() : "?"}
          </div>

          <span className="text-sm font-medium text-ink truncate">
            {userName || "Guest"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={toggle}
            className="text-xs font-medium text-muted hover:text-ink transition-colors"
          >
            {theme === "dark" ? "☀ Light" : "🌙 Dark"}
          </button>

          <button
            onClick={onSignOut}
            className="text-xs font-semibold text-bad hover:opacity-80 transition-opacity"
          >
            Sign out
          </button>
        </div>

      </div>
    </aside>
  );
}
