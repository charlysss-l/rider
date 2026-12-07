
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  createBooking,
  getMyBookings,
  updateBookingStatus,
} from "../services/booking.service";
import useSocketEvent from "../hooks/useSocketEvent";
import { InputField, Button, ActiveRideCard, RideMap } from "../components";
import { toPoint } from "../utils/geo";

/* ---------- Fare settings ---------- */
const BASE_FARE = 35;
const PER_KM = 8;
const MIN_FARE = 50;

const peso = (n) =>
  `₱${Number(n || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
  })}`;

const calcFare = (km) =>
  Math.max(MIN_FARE, Math.round(BASE_FARE + km * PER_KM));

const STATUS_COPY = {
  pending: {
    title: "Finding your rider...",
    text: "We're sending your request to nearby riders.",
  },
  accepted: {
    title: "Your rider is on the way",
    text: "A rider accepted your booking.",
  },
  in_progress: {
    title: "Enjoy your ride",
    text: "You're on your way to your destination.",
  },
  completed: {
    title: "You've arrived",
    text: "Thanks for riding with us!",
  },
  cancelled: {
    title: "Ride cancelled",
    text: "This booking was cancelled.",
  },
};

/* ---------- Geocoding ---------- */
async function geocode(query) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ph&q=${encodeURIComponent(query)}`
  );

  if (!res.ok) throw new Error("Geocoding failed");

  const data = await res.json();

  return data[0]
    ? {
        lat: Number(data[0].lat),
        lng: Number(data[0].lon),
      }
    : null;
}

/* ---------- Route calculation ---------- */
async function drivingRoute(a, b) {
  const res = await fetch(
    `https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`
  );

  if (!res.ok) throw new Error("Route calculation failed");

  const data = await res.json();
  const route = data.routes?.[0];

  if (!route) return null;

  return {
    km: route.distance / 1000,
    path: route.geometry.coordinates.map(([lng, lat]) => ({
      lat,
      lng,
    })),
  };
}

export default function BookRide() {
  const [pickupAddress, setPickupAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [booking, setBooking] = useState(null);
  const [restoring, setRestoring] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const [riderPos, setRiderPos] = useState(null);

  const [quote, setQuote] = useState(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState("");

  const [savedRoute, setSavedRoute] = useState(null);

  /* ---------- Calculate fare automatically ---------- */
  useEffect(() => {
    setQuote(null);
    setQuoteError("");

    if (
      pickupAddress.trim().length < 5 ||
      destinationAddress.trim().length < 5
    ) {
      setQuoting(false);
      return;
    }

    let cancelled = false;

    setQuoting(true);

    const timer = setTimeout(async () => {
      try {
        const from = await geocode(pickupAddress);
        const to = await geocode(destinationAddress);

        if (cancelled) return;

        if (!from || !to) {
          setQuoteError(
            "We couldn't find one of the addresses. Try adding the city, e.g. Imus, Cavite."
          );
          return;
        }

        const route = await drivingRoute(from, to);

        if (cancelled) return;

        if (!route) {
          setQuoteError(
            "We couldn't find a route between those places."
          );
          return;
        }

        setQuote({
          km: route.km,
          path: route.path,
          fare: calcFare(route.km),
          from,
          to,
        });
      } catch {
        if (!cancelled) {
          setQuoteError(
            "Couldn't calculate the fare. Check your connection."
          );
        }
      } finally {
        if (!cancelled) setQuoting(false);
      }
    }, 900);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [pickupAddress, destinationAddress]);

  /* ---------- Restore existing booking ---------- */
  useEffect(() => {
    let cancelled = false;

    getMyBookings()
      .then(({ data }) => {
        if (cancelled) return;

        const ongoing = data.bookings.find((b) =>
          ["pending", "accepted", "in_progress"].includes(b.status)
        );

        setBooking(ongoing || null);
      })
      .catch((err) => {
        console.error("Failed to restore booking:", err);
      })
      .finally(() => {
        if (!cancelled) setRestoring(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- Load saved route ---------- */
  useEffect(() => {
    setSavedRoute(null);

    if (!booking) return;

    const pickup = toPoint(
      booking.pickup_lat,
      booking.pickup_lng
    );

    const destination = toPoint(
      booking.destination_lat,
      booking.destination_lng
    );

    if (!pickup || !destination) return;

    let cancelled = false;

    drivingRoute(pickup, destination)
      .then((route) => {
        if (!cancelled && route) {
          setSavedRoute(route);
        }
      })
      .catch((err) => {
        console.error("Route loading error:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [booking?.id]);

  /* ---------- Clear old rider location ---------- */
  useEffect(() => {
    setRiderPos(null);
  }, [booking?.id]);

  /* ---------- Listen for booking status ---------- */
  const handleStatusChanged = useCallback((updated) => {
    setBooking((prev) =>
      prev && prev.id === updated.id ? updated : prev
    );

    if (
      ["completed", "cancelled"].includes(updated.status)
    ) {
      setRiderPos(null);
    }
  }, []);

  useSocketEvent(
    "booking_status_changed",
    handleStatusChanged
  );

  /* ---------- Listen for live rider GPS ---------- */
  const handleRiderLocation = useCallback(
    (data) => {
      if (!booking || data.bookingId !== booking.id) return;

      const lat = Number(data.lat);
      const lng = Number(data.lng);

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        return;
      }

      setRiderPos({ lat, lng });
    },
    [booking?.id]
  );

  useSocketEvent(
    "rider_location",
    handleRiderLocation
  );

  /* ---------- Submit booking ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!quote) return;

    setError("");
    setLoading(true);

    try {
      const { data } = await createBooking({
        pickupAddress,
        pickupLat: quote.from.lat,
        pickupLng: quote.from.lng,
        destinationAddress,
        destinationLat: quote.to.lat,
        destinationLng: quote.to.lng,
        estimatedFare: quote.fare,
        paymentMethod,
      });

      setBooking(data.booking);
      setRiderPos(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to create booking"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Cancel booking ---------- */
  const handleCancel = async () => {
    if (!window.confirm("Cancel this ride?")) return;

    setCancelling(true);
    setError("");

    try {
      const { data } = await updateBookingStatus(
        booking.id,
        "cancelled"
      );

      setBooking(data.booking);
      setRiderPos(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Couldn't cancel the ride"
      );
    } finally {
      setCancelling(false);
    }
  };

  /* ---------- New booking ---------- */
  const handleNewBooking = () => {
    setBooking(null);
    setQuote(null);
    setSavedRoute(null);
    setRiderPos(null);

    setPickupAddress("");
    setDestinationAddress("");
    setPaymentMethod("cash");

    setError("");
    setQuoteError("");
  };

  /* ---------- Map coordinates ---------- */
  const pickupPoint = booking
    ? toPoint(booking.pickup_lat, booking.pickup_lng)
    : quote?.from ?? null;

  const destinationPoint = booking
    ? toPoint(
        booking.destination_lat,
        booking.destination_lng
      )
    : quote?.to ?? null;

  const mapPath = booking
    ? savedRoute?.path ?? null
    : quote?.path ?? null;

  const mapKm = booking
    ? savedRoute?.km ?? null
    : quote?.km ?? null;

  /* ---------- Loading ---------- */
  if (restoring) {
    return (
      <p className="text-sm text-muted text-center py-10">
        Loading…
      </p>
    );
  }

  /* ---------- Active booking screen ---------- */
  if (booking) {
    const copy = STATUS_COPY[booking.status];

    const canCancel = [
      "pending",
      "accepted",
    ].includes(booking.status);

    const finished = [
      "completed",
      "cancelled",
    ].includes(booking.status);

    return (
      <div className="max-w-md mx-auto">

        <RideMap
          pickup={pickupPoint}
          destination={destinationPoint}
          path={mapPath}
          km={mapKm}
          rider={
            ["accepted", "in_progress"].includes(booking.status)
              ? riderPos
              : null
          }
        />

        <div className="bg-card border border-line rounded-2xl p-6 text-center mb-4">

          {booking.status === "pending" && (
            <div className="mx-auto mb-3 w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-brand-500 animate-ping" />
            </div>
          )}

          <h1 className="text-lg font-bold text-ink">
            {copy?.title || "Ride status"}
          </h1>

          <p className="text-sm text-muted">
            {copy?.text || ""}
          </p>

        </div>

        <ActiveRideCard booking={booking} />

        {error && (
          <p className="text-sm text-bad mt-3">
            {error}
          </p>
        )}

        <div className="mt-4 space-y-2">

          {canCancel && (
            <Button
              variant="danger"
              fullWidth
              disabled={cancelling}
              onClick={handleCancel}
            >
              {cancelling
                ? "Cancelling..."
                : "Cancel ride"}
            </Button>
          )}

          {booking.status === "completed" && (
            <Link
              to="/history"
              className="block text-center px-4 py-3 rounded-xl bg-brand-500 text-white text-sm font-semibold hover:bg-brand-600"
            >
              Rate your rider
            </Link>
          )}

          {finished && (
            <Button
              variant="outline"
              fullWidth
              onClick={handleNewBooking}
            >
              Book another ride
            </Button>
          )}

        </div>
      </div>
    );
  }

  /* ---------- Booking form ---------- */
  return (
    <div className="max-w-md mx-auto p-10">

      <div className="mb-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          Book a ride
        </h1>

        <p className="text-sm text-muted">
          Where would you like to go?
        </p>
      </div>

      <RideMap
        pickup={pickupPoint}
        destination={destinationPoint}
        path={mapPath}
        km={mapKm}
        rider={null}
      />

      <form
        onSubmit={handleSubmit}
        className="bg-card border border-line rounded-2xl p-5"
      >

        <InputField
          id="pickupAddress"
          label="Pickup"
          placeholder="e.g. SM City Bacoor, Cavite"
          required
          value={pickupAddress}
          onChange={(e) =>
            setPickupAddress(e.target.value)
          }
        />

        <InputField
          id="destinationAddress"
          label="Destination"
          placeholder="e.g. Robinsons Place Imus, Cavite"
          required
          value={destinationAddress}
          onChange={(e) =>
            setDestinationAddress(e.target.value)
          }
        />

        {/* Fare summary */}
        <div className="flex items-center justify-between rounded-xl bg-page px-4 py-3 mb-4">

          <div>
            <p className="text-xs text-muted">
              Estimated fare
              {quote
                ? ` · ${quote.km.toFixed(1)} km`
                : ""}
            </p>

            {quoting && (
              <p className="text-sm text-muted">
                Calculating…
              </p>
            )}
          </div>

          <span className="text-2xl font-extrabold tracking-tight text-ink">
            {quote ? peso(quote.fare) : "—"}
          </span>

        </div>

        {quoteError && (
          <p className="text-sm text-bad mb-4">
            {quoteError}
          </p>
        )}

        {/* Payment method */}
        <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">
          Payment
        </p>

        <div className="grid grid-cols-2 gap-2 mb-4">

          {[
            { value: "cash", label: "💵 Cash" },
            { value: "online", label: "📱 Online" },
          ].map((m) => (
            <button
              type="button"
              key={m.value}
              onClick={() => setPaymentMethod(m.value)}
              className={`py-3 rounded-xl border-2 text-sm font-semibold transition-colors ${
                paymentMethod === m.value
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-line text-muted hover:text-ink"
              }`}
            >
              {m.label}
            </button>
          ))}

        </div>

        {error && (
          <p className="text-sm text-bad mb-4">
            {error}
          </p>
        )}

        <Button
          type="submit"
          fullWidth
          disabled={loading || quoting || !quote}
        >
          {loading ? "Requesting..." : "Book ride"}
        </Button>

      </form>
    </div>
  );
}
