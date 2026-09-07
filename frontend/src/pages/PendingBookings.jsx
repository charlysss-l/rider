import { useEffect, useState } from "react";
import { getPendingBookings } from "../services/booking.service";
import { Table, StatusBadge, Button } from "../components";

export default function PendingBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getPendingBookings();
      setBookings(data.bookings);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const columns = [
    { key: "pickup_address", label: "Pickup" },
    { key: "destination_address", label: "Destination" },
    { key: "estimated_fare", label: "Fare" },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pending Bookings</h1>
          <p className="text-sm text-gray-500">Ride requests waiting for a rider</p>
        </div>
        <Button variant="outline" onClick={fetchBookings} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      <Table columns={columns} data={bookings} emptyMessage="No pending bookings right now" />
    </div>
  );
}
