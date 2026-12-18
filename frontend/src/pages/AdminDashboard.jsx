import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getDashboardStats,
  getDashboardRevenue,
  getDashboardRides
} from "../services/dashboard.service";
import { StatCard, Button, Table } from "../components";
import { getPendingRiders } from "../services/admin.service";

const peso = (n) =>
  `₱${Number(n || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2
  })}`;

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
    return (
      <div className="p-4 sm:p-6 lg:p-10">
        <p className="text-sm text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-10">
        <p className="text-sm text-red-500 mb-4">{error}</p>
        <Button variant="outline" onClick={fetchAll}>
          Retry
        </Button>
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
        <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold">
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
    <div className="w-full min-w-0 space-y-8 p-4 sm:p-6 lg:p-10">

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink">
            Admin Dashboard
          </h1>
          <p className="text-sm text-muted">
            Platform overview
          </p>
        </div>

        <div className="shrink-0">
          <Button variant="outline" onClick={fetchAll}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Overview */}
      <section>
        <SectionTitle>Overview</SectionTitle>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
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

          <Link to="/rider-approvals" className="block min-w-0">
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

      {/* Revenue */}
      <section>
        <SectionTitle>Revenue</SectionTitle>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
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

      {/* Rides */}
      <section>
        <SectionTitle>Rides</SectionTitle>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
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

      {/* Pending Rider Approvals */}
      <section className="min-w-0">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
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

        <div className="w-full overflow-x-auto">
          <Table
            columns={riderColumns}
            data={pendingRiders}
            emptyMessage="No pending rider applications."
          />
        </div>
      </section>

    </div>
  );
}
