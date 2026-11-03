import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyBookings } from "../services/booking.service";
import { Table, StatusBadge, Pagination } from "../components";

const peso = (n) =>
  `₱${Number(n || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const formatDate = (d) =>
  new Date(d).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const PER_PAGE = 5;

export default function History(){
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);

    const totalPages = Math.ceil(bookings.length / PER_PAGE);
    const visible = bookings.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    useEffect(() => {
        getMyBookings()
            .then(({ data }) => setBookings(data.bookings))
            .catch((err) =>
            setError(err.response?.data?.message || "Failed to load your trips")
            )
            .finally(() => setLoading(false));
        }, []);

    const columns = [
        { key: "created_at", label: "Date", render: (b) => formatDate(b.created_at) },
        { key: "pickup_address", label: "Pickup" },
        { key: "destination_address", label: "Destination" },
        { key: "estimated_fare", label: "Fare", render: (b) => peso(b.estimated_fare) },
        { key: "payment_method", label: "Payment", render: (b) => <span className="capitalize">{b.payment_method}</span> },
        { key: "status", label: "Status", render: (b) => <StatusBadge status={b.status} /> },
    ];

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">Trip history</h1>
            <p className="text-sm text-muted">All your rides in one place.</p>
        
            {loading && <p className="text-sm text-muted py-10 text-center">Loading your trips…</p>}
            {error && <p className="text-sm text-bad py-10 text-center">{error}</p>}
            {!loading && !error && bookings.length === 0 && (
            <div className="bg-card border border-line rounded-2xl p-8 text-center">
                <p className="font-bold text-ink">No trips yet</p>
                <p className="text-sm text-muted mb-4">Your rides will show up here.</p>
                <Link
                to="/book"
                className="inline-block px-5 py-3 rounded-xl bg-brand-500 text-white text-sm font-semibold hover:bg-brand-600"
                >
                Book a ride
                </Link>
            </div>
            )}

            {!loading && !error && bookings.length > 0 && (
            <>
                <Table columns={columns} data={visible} />
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </>
            )}
        </div>
    )
}
