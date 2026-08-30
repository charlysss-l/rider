import { Outlet, useNavigate } from "react-router-dom";
import { Sidebar } from "../components";
import { useAuth } from "../context/AuthContext";
import { navigation } from "../config/navigation";

export default function DashboardLayout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const navItems = navigation[user?.role] || [];

  const handleSignOut = () => {
    logoutUser();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        logo="RideApp"
        navItems={navItems}
        userName={user?.fullName}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
