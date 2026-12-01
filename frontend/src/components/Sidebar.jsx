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
    <aside className="flex flex-col h-screen w-64 bg-card border-r border-line">

      {/* Logo */}
      <div className="px-6 py-5 border-b border-line">
        <h1 className="text-xl font-extrabold tracking-tight text-brand-500">
          {logo}
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">

        {navItems.map((section, index) => (
          <div key={section.title || index}>

            {/* Section Heading */}
            {section.title && (
              <p className="px-3 mb-2 text-xs font-bold uppercase tracking-wider text-muted">
                {section.title}
              </p>
            )}

            {/* Section Links */}
            <div className="space-y-1">
              {(section.items || []).map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-brand-50 text-brand-700"
                        : "text-muted hover:bg-page hover:text-ink"
                    }`
                  }
                >
                  {item.icon && (
                    <span className="w-5 h-5">{item.icon}</span>
                  )}
                  {item.label}
                </NavLink>
              ))}
            </div>

          </div>
        ))}

      </nav>

      {/* User info, theme toggle, sign out */}
      <div className="px-4 py-4 border-t border-line">

        <div className="flex items-center gap-2 min-w-0 mb-3">
          <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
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
