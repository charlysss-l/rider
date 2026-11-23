import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyProfile, toggleOnlineStatus } from "../services/rider.service";
import { getPendingBookings, acceptBooking } from "../services/booking.service";
import { Button, RequestCard, ActiveRideCard } from "../components";

export default function RiderRequests() {
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [going, setGoing] = useState(false);
  const [actingId, setActingId] = useState(null);
  const [active, setActive] = useState(null);
  const [notice, setNotice] = useState("");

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

  useEffect(() => {
    getMyProfile()
      .then(({ data }) => setProfile(data.profile))
      .catch((err) =>
        setError(err.response?.data?.message || "Failed to load your profile")
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (canWork) loadRequests();
  }, [canWork, loadRequests]);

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

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">Ride requests</h1>
      <p className="text-sm text-muted mb-4">Accept a ride to get started.</p>

      {loading && <p className="text-sm text-muted py-10 text-center">Loading…</p>}
      {error && <p className="text-sm text-bad mb-4">{error}</p>}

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

      {profile && approved && !online && (
        <div className="bg-card border border-line rounded-2xl p-6 text-center">
          <p className="font-bold text-ink">You're offline</p>
          <p className="text-sm text-muted mb-4">Go online to see ride requests.</p>
          <Button onClick={goOnline} disabled={going}>
            {going ? "Going online..." : "Go online"}
          </Button>
        </div>
      )}

      {notice && <p className="text-sm text-bad mb-4">{notice}</p>}

      {canWork && active && (
        <div>
          <p className="font-bold text-ink mb-3">Your active ride</p>
          <ActiveRideCard booking={active} />
        </div>
      )}

      {canWork && (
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
                <RequestCard key={b.id} booking={b} />
              ))}
            </div>
          )}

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
        </>
      )}
    </div>
  );
}
