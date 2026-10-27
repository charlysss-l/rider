import { useState, useEffect } from "react";
import { getMyBookings } from "../services/booking.service";

export default function History(){
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getMyBookings()
            .then(({ data }) => setBookings(data.bookings))
            .catch((err) =>
            setError(err.response?.data?.message || "Failed to load your trips")
            )
            .finally(() => setLoading(false));
        }, []);

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">Trip history</h1>
            <p className="text-sm text-muted">All your rides in one place.</p>
        
            {loading && <p className="text-sm text-muted py-10 text-center">Loading your trips…</p>}
            {error && <p className="text-sm text-bad py-10 text-center">{error}</p>}
            {!loading && !error && <p className="text-sm text-muted">You have {bookings.length} trips.</p>}
        </div>
    )
}
