import { useState } from "react";
import { createBooking } from "../services/booking.service";
import { InputField, Button, StatusBadge } from "../components";

export default function BookRide() {
  const [pickupAddress, setPickupAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [estimatedFare, setEstimatedFare] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await createBooking({
        pickupAddress,
        destinationAddress,
        estimatedFare: estimatedFare ? Number(estimatedFare) : undefined,
        paymentMethod: "cash",
      });
      setBooking(data.booking);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create booking");
    } finally {
      setLoading(false);
    }
  };

  const handleNewBooking = () => {
    setBooking(null);
    setPickupAddress("");
    setDestinationAddress("");
    setEstimatedFare("");
  };

  if (booking) {
    return (
      <div className="max-w-md">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Booking requested</h1>
        <p className="text-sm text-gray-500 mb-6">
          We're looking for a nearby rider.
        </p>

        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Status</span>
            <StatusBadge status={booking.status} />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Pickup</span>
            <span className="text-sm font-medium text-gray-900">{booking.pickup_address}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Destination</span>
            <span className="text-sm font-medium text-gray-900">{booking.destination_address}</span>
          </div>
        </div>

        <Button variant="outline" fullWidth className="mt-6" onClick={handleNewBooking}>
          Book another ride
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Book a Ride</h1>
      <p className="text-sm text-gray-500 mb-6">Where would you like to go?</p>

      <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-6">
        <InputField
          id="pickupAddress"
          label="Pickup Address"
          required
          value={pickupAddress}
          onChange={(e) => setPickupAddress(e.target.value)}
        />
        <InputField
          id="destinationAddress"
          label="Destination Address"
          required
          value={destinationAddress}
          onChange={(e) => setDestinationAddress(e.target.value)}
        />
        <InputField
          id="estimatedFare"
          label="Estimated Fare (optional)"
          type="number"
          value={estimatedFare}
          onChange={(e) => setEstimatedFare(e.target.value)}
        />

        {error && <p className="text-sm text-red-500 mb-4 -mt-2">{error}</p>}

        <Button type="submit" variant="primary" fullWidth disabled={loading}>
          {loading ? "Requesting..." : "Request Ride"}
        </Button>
      </form>
    </div>
  );
}
