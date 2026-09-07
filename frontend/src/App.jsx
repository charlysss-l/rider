import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import StyleGuide from "./pages/StyleGuide";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DashboardLayout from "./layouts/DashboardLayout"
import ProtectedRoute from "./components/ProtectedRoute";
import Register from "./pages/Register";
import BookRide from "./pages/BookRide";
import PendingBookings from "./pages/PendingBookings";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/styleguide" element={<StyleGuide/>} />
          <Route path="/register" element={<Register />} />
          <Route path="/book" element={<BookRide />} />
          <Route path="/bookings" element={<PendingBookings />} />

          <Route element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
