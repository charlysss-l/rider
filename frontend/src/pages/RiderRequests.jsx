import { useCallback, useEffect, useRef, useState } from "react";
import { socket } from "../socket";
import { Link } from "react-router-dom";
import { getMyProfile, toggleOnlineStatus } from "../services/rider.service";
import { getPendingBookings, getMyBookings, acceptBooking, updateBookingStatus, } from "../services/booking.service";
import { Button, RequestCard, ActiveRideCard , RideMap} from "../components";
import { useSocket } from "../context/SocketContext";
import useSocketEvent from "../hooks/useSocketEvent";
import { peso } from "../utils/format";
import { toPoint } from "../utils/geo";

const navigateUrl = (ride) => {
  const pickup = toPoint(ride.pickup_lat, ride.pickup_lng);

  const destination = toPoint(
    ride.destination_lat,
    ride.destination_lng
  );

  const target = ride.status === "accepted" ? pickup : destination;

  if (!target) return null;

  return `https://www.google.com/maps/dir/?api=1&destination=${target.lat},${target.lng}&travelmode=driving`;
};

export default function RiderRequests() {
  const { connected } = useSocket();

  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [success, setSuccess] = useState("");
  const [going, setGoing] = useState(false);
  const [actingId, setActingId] = useState(null);
  const [rideBusy, setRideBusy] = useState(false);
  const lastSent = useRef(0);
  const activeId = active?.id;

  const approved = profile?.approval_status === "approved";
  const online = Boolean(profile?.is_online);
  const canWork = approved && online;

  const loadRequests = useCallback(async () => {
    setError("");
    try {
      const { data } = await getPendingBookings();
      setRequests(data.bookings);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load ride requests");
    }
  }, []);

  const loadActive = useCallback(async () => {
    try {
      const { data } = await getMyBookings();
      const current = data.bookings.find((b) =>
        ["accepted", "in_progress"].includes(b.status)
      );
      setActive(current || null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load your current ride");
    }
  }, []);

  useEffect(() => {
    getMyProfile()
      .then(({ data }) => setProfile(data.profile))
      .catch((err) =>
        setError(err.response?.data?.message || "Failed to load your profile")
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadActive();
  }, [loadActive]);

  useEffect(() => {
    if (canWork) loadRequests();
  }, [canWork, loadRequests]);

  useEffect(() => {
    if (!activeId || !navigator.geolocation) return;

    lastSent.current = 0;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (!socket.connected) return;

        const now = Date.now();

        if (now - lastSent.current < 3000) return;

        lastSent.current = now;

        socket.emit("location_update", {
          bookingId: activeId,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        console.error("GPS error:", err.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 10000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [activeId]);

  /* ----- live updates ----- */
  const handleNewBooking = useCallback((booking) => {
    setRequests((prev) =>
      prev.some((r) => r.id === booking.id) ? prev : [...prev, booking]
    );
  }, []);

  const handleUnavailable = useCallback(({ id }) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleStatusChanged = useCallback(
    (updated) => {
      if (!active || active.id !== updated.id) return;
      if (["accepted", "in_progress"].includes(updated.status)) {
        setActive(updated);
      } else {
        setActive(null);
        if (updated.status === "cancelled") setNotice("This ride was cancelled.");
      }
    },
    [active]
  );

  const handleConnect = useCallback(() => {
    if (canWork) loadRequests();
    loadActive();
  }, [canWork, loadRequests, loadActive]);

  useSocketEvent("new_booking", handleNewBooking);
  useSocketEvent("booking_unavailable", handleUnavailable);
  useSocketEvent("booking_status_changed", handleStatusChanged);
  useSocketEvent("connect", handleConnect);

  /* ----- actions ----- */
  const goOnline = async () => {
    setGoing(true);
    setError("");
    try {
      const { data } = await toggleOnlineStatus(true);
      setProfile(data.profile);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't go online");
    } finally {
      setGoing(false);
    }
  };

  const handleAccept = async (booking) => {
    setActingId(booking.id);
    setNotice("");
    setSuccess("");
    try {
      const { data } = await acceptBooking(booking.id);
      setActive(data.booking);
      setRequests((prev) => prev.filter((r) => r.id !== booking.id));
    } catch (err) {
      if (err.response?.status === 409) loadRequests();
      setNotice(err.response?.data?.message || "Couldn't accept this ride");
    } finally {
      setActingId(null);
    }
  };

  const handleDecline = (booking) =>
    setRequests((prev) => prev.filter((r) => r.id !== booking.id));

  const changeRideStatus = async (status) => {
    if (status === "cancelled" && !window.confirm("Cancel this ride?")) return;

    setRideBusy(true);
    setNotice("");
    setSuccess("");
    try {
      const { data } = await updateBookingStatus(active.id, status);
      if (status === "in_progress") {
        setActive(data.booking);
      } else {
        setActive(null);
        setSuccess(
          status === "completed"
            ? "Ride completed. Your earnings were added to your wallet."
            : "Ride cancelled."
        );
        if (canWork) loadRequests();
      }
    } catch (err) {
      setNotice(err.response?.data?.message || "Couldn't update the ride");
    } finally {
      setRideBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-xl mx-auto bg-page text-ink p-10">     
     <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Ride requests</h1>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
          <span className={`w-2 h-2 rounded-full ${connected ? "bg-ok" : "bg-line"}`} />
          {connected ? "Live" : "Offline"}
        </span>
      </div>
      <p className="text-sm text-muted mb-4">Accept a ride to get started.</p>

      {loading && <p className="text-sm text-muted py-10 text-center">Loading…</p>}
      {error && <p className="text-sm text-bad mb-4">{error}</p>}
      {notice && <p className="text-sm text-bad mb-4">{notice}</p>}
      {success && <p className="text-sm text-ok mb-4">{success}</p>}

      {profile && !approved && (
        <div className="bg-card border border-line rounded-2xl p-6 text-center">
          <p className="font-bold text-ink">Your account isn't approved yet</p>
          <p className="text-sm text-muted mb-4">You can accept rides once an admin approves you.</p>
          <Link
            to="/profile"
            className="inline-block px-5 py-3 rounded-xl bg-brand-500 text-white text-sm font-semibold hover:bg-brand-600"
          >
            Go to profile
          </Link>
        </div>
      )}

      {approved && active && (
        <div>
          <p className="font-bold text-ink mb-3">Your active ride</p>
          <RideMap
            pickup={toPoint(active.pickup_lat, active.pickup_lng)}
            destination={toPoint(active.destination_lat, active.destination_lng)}
            rider={null}
          />
          <ActiveRideCard booking={active} />

          {active.status === "in_progress" && active.payment_method === "cash" && (
            <p className="text-sm font-semibold text-ink mt-3">
              Collect {peso(active.estimated_fare)} in cash
            </p>
          )}

          {navigateUrl(active) && (
            <a
              href={navigateUrl(active)}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center mt-3 px-4 py-3 rounded-xl border border-line bg-card text-ink text-sm font-semibold hover:bg-page"
            >
              Navigate
            </a>
          )}
          <div className="grid grid-cols-2 gap-2 mt-3">
            {active.status === "accepted" ? (
              <>
                <Button variant="danger" disabled={rideBusy} onClick={() => changeRideStatus("cancelled")}>
                  Cancel ride
                </Button>
                <Button disabled={rideBusy} onClick={() => changeRideStatus("in_progress")}>
                  Start ride
                </Button>
              </>
            ) : (
              <div className="col-span-2">
                <Button fullWidth disabled={rideBusy} onClick={() => changeRideStatus("completed")}>
                  Complete ride
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {approved && !online && !active && (
        <div className="bg-card border border-line rounded-2xl p-6 text-center">
          <p className="font-bold text-ink">You're offline</p>
          <p className="text-sm text-muted mb-4">Go online to see ride requests.</p>
          <Button onClick={goOnline} disabled={going}>
            {going ? "Going online..." : "Go online"}
          </Button>
        </div>
      )}

      {canWork && !active && (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="font-bold text-ink">Pending requests ({requests.length})</p>
            <Button variant="outline" onClick={loadRequests}>Refresh</Button>
          </div>

          {requests.length === 0 ? (
            <div className="bg-card border border-line rounded-2xl p-8 text-center">
              <p className="font-bold text-ink">No requests right now</p>
              <p className="text-sm text-muted">New rides will show up here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((b) => (
                <RequestCard
                  key={b.id}
                  booking={b}
                  busy={actingId === b.id}
                  onAccept={handleAccept}
                  onDecline={handleDecline}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
