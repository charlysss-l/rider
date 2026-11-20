import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import StyleGuide from "./pages/StyleGuide";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BookRide from "./pages/BookRide";
import PendingBookings from "./pages/PendingBookings";
import RiderProfile from "./pages/RiderProfile";
import AdminDashboard from "./pages/AdminDashboard";
import AdminRiders from "./pages/AdminRiders";
import RiderDocuments from "./pages/RiderDocuments";
import RiderApprovals from "./pages/RiderApprovals";
import History from "./pages/History";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/styleguide" element={<StyleGuide />} />

          <Route
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/book" element={<BookRide />} />
            <Route path="/history" element={<History />} />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={["rider"]}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/bookings" element={<PendingBookings />} />
            <Route path="/profile" element={<RiderProfile />} />
            <Route path="/documents" element={<RiderDocuments />} />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/admin-riders" element={<AdminRiders />} />
            <Route path="/rider-approvals" element={<RiderApprovals />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
