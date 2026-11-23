import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboardStats, getDashboardRevenue, getDashboardRides } from "../services/dashboard.service";
import { StatCard, Button } from "../components";

const peso = (n) => 
  `₱${Number(n || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

function SectionTitle({ children }) {
  return (
    <h2 className="text-sm font-semibold text-muted uppercase tracking-wide mb-3">
      {children}
    </h2>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [rides, setRides] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, revenueRes, ridesRes] = await Promise.all([
        getDashboardStats(),
        getDashboardRevenue(),
        getDashboardRides(),
      ]);
      setStats(statsRes.data);
      setRevenue(revenueRes.data);
      setRides(ridesRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  if (loading) {
    return <p className="text-sm text-gray-500">Loading dashboard...</p>;
  }

  if (error) {
    return (
      <div>
        <p className="text-sm text-red-500 mb-4">{error}</p>
        <Button variant="outline" onClick={fetchAll}>Retry</Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500">Platform overview</p>
        </div>
        <Button variant="outline" onClick={fetchAll}>Refresh</Button>
      </div>

      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Overview
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Customers" value={stats.totalCustomers} />
        <StatCard label="Total Riders" value={stats.totalRiders} />
        <StatCard label="Active Riders" value={stats.activeRiders} subtext="Online now" />
        <StatCard label="Pending Approvals" value={stats.pendingApprovals} />
        <StatCard label="Active Trips" value={stats.activeTrips} subtext="In progress" />
        <Link to="/admin-riders" className="block">
          <StatCard
            label="Pending Approvals"
            value={stats.pendingApprovals}
            subtext="Tap to review"
          />
        </Link>
        <StatCard
          label="Active Trips"
          value={stats.activeTrips}
          subtext="Accepted or in progress"
        />
      </div>

      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Revenue
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Today" value={`₱${revenue.today.toFixed(2)}`} />
        <StatCard label="This Week" value={`₱${revenue.thisWeek.toFixed(2)}`} />
        <StatCard label="This Month" value={`₱${revenue.thisMonth.toFixed(2)}`} />
        <StatCard label="All Time" value={`₱${revenue.allTime.toFixed(2)}`} />
      </div>

      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Rides
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total Bookings" value={rides.totalBookings} />
        <StatCard label="Completion Rate" value={`${rides.completionRate}%`} />
        <StatCard label="Cancellation Rate" value={`${rides.cancellationRate}%`} />
      </div>
    </div>
  );
}
