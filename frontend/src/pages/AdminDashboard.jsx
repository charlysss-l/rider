import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboardStats, getDashboardRevenue, getDashboardRides } from "../services/dashboard.service";
import { StatCard, Button, Table } from "../components";
import { getPendingRiders } from "../services/admin.service";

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
  const [pendingRiders, setPendingRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAll = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        statsRes,
        revenueRes,
        ridesRes,
        ridersRes
      ] = await Promise.all([
        getDashboardStats(),
        getDashboardRevenue(),
        getDashboardRides(),
        getPendingRiders()
      ]);

      setStats(statsRes.data);
      setRevenue(revenueRes.data);
      setRides(ridesRes.data);

      setPendingRiders(ridersRes.data.riders || []);

    } catch (err) {
      console.error("DASHBOARD ERROR:", err.response?.data || err);

      setError(
        err.response?.data?.message || "Failed to load dashboard"
      );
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

  const riderColumns = [
    {
      key: "rider",
      label: "Rider",
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{row.full_name}</p>
          <p className="text-xs text-muted mt-1">
            {row.email} · {row.phone}
          </p>
        </div>
      ),
    },
    {
      key: "vehicle",
      label: "Vehicle",
      render: (row) => row.vehicle_model || "Not provided",
    },
    {
      key: "licenseNumber",
      label: "License",
      render: (row) => row.license_number || "Not provided",
    },
    {
      key: "status",
      label: "Status",
      render: () => (
        <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 font-xs font-semibold">
          Pending
        </span>
      ),
    },
    {
      key: "action",
      label: "Action",
      render: (row) => (
        <Link
          to="/rider-approvals"
          state={{ selectedRiderId: row.id }}
          className="text-brand-500 font-semibold hover:underline"
        >
          Review
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-10 p-10">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Admin Dashboard
          </h1>
          <p className="text-sm text-gray-500">
            Platform overview
          </p>
        </div>

        <Button variant="outline" onClick={fetchAll}>
          Refresh
        </Button>
      </div>

      <section>
        <SectionTitle>Overview</SectionTitle>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            label="Total Customers"
            value={stats.totalCustomers}
          />

          <StatCard
            label="Total Riders"
            value={stats.totalRiders}
          />

          <StatCard
            label="Active Riders"
            value={stats.activeRiders}
            subtext="Online now"
          />

          <Link to="/rider-approvals" className="block">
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
      </section>

      <section>
        <SectionTitle>Revenue</SectionTitle>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Today"
            value={peso(revenue.today)}
          />

          <StatCard
            label="This Week"
            value={peso(revenue.thisWeek)}
          />

          <StatCard
            label="This Month"
            value={peso(revenue.thisMonth)}
          />

          <StatCard
            label="All Time"
            value={peso(revenue.allTime)}
          />
        </div>
      </section>

      <section>
        <SectionTitle>Rides</SectionTitle>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            label="Total Bookings"
            value={rides.totalBookings}
          />

          <StatCard
            label="Completion Rate"
            value={`${rides.completionRate}%`}
          />

          <StatCard
            label="Cancellation Rate"
            value={`${rides.cancellationRate}%`}
          />
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <SectionTitle>Pending Rider Approval</SectionTitle>

            <p className="text-xs text-muted -mt-2">
              Review submitted rider applications
            </p>
          </div>

          <Link
            to="/rider-approvals"
            className="text-sm font-semibold text-brand-500 hover:underline"
          >
            View all →
          </Link>
        </div>

        <Table
          columns={riderColumns}
          data={pendingRiders}
          emptyMessage="No pending rider applications."
        />
      </section>

    </div>
  );
}
