import { useState } from "react";
import { updatedBookingStatus } from "../services/booking.service";
import { Button } from "../components";

export default function ActiveRide() {
  const [booking, setBooking] = useState({
    id: "test-123",
    pickup_address: "123 Main St",
    destination_address: "456 Side St",
    estimated_fare: "150.00",
    status: "accepted",
  });
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const handleStatusUpdate = async (newStatus) => {
    setError("");
    setUpdating(true);

    try {
      const { data } = await updatedBookingStatus(booking.id, newStatus);
      setBooking(data.booking);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update booking status");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-xl border border-gray-200 p-6 text-center">
        <h1 className="text-xl font-bold text-gray-900 mb-4">Active Ride</h1>

        {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

        {booking.status === "accepted" && (
          <Button onClick={() => handleStatusUpdate("in_progress")} disabled={updating} fullWidth>
            {updating ? "Starting..." : "Start Ride"}
          </Button>
        )}

        {booking.status === "in_progress" && (
          <Button onClick={() => handleStatusUpdate("completed")} disabled={updating} fullWidth>
            {updating ? "Completing..." : "Complete Ride"}
          </Button>
        )}

        {booking.status === "completed" && (
          <p className="text-sm text-green-600 font-medium">Ride completed!</p>
        )}
      </div>
    </div>
  );
}
