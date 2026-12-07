import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyBookings } from "../services/booking.service";
import { Table, StatusBadge, Pagination, Button, RateModal } from "../components";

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

const FILTERS = [
    { key: "all", label: "All", test: () => true },
    { key: "completed", label: "Completed", test: (b) => b.status === "completed" },
    { key: "cancelled", label: "Cancelled", test: (b) => b.status === "cancelled" },
    {
        key: "ongoing",
        label: "Ongoing",
        test: (b) => ["pending", "accepted", "in_progress"].includes(b.status),
    },
];

export default function History(){
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState("all");
    const [rating, setRating] = useState(null);
    const [ratedIds, setRatedIds] = useState([]);

    const active = FILTERS.find((f) => f.key === filter);
    const filtered = bookings.filter(active.test);
    const totalPages = Math.ceil(filtered.length / PER_PAGE);
    const visible = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    const changeFilter = (key) => {
        setFilter(key);
        setPage(1);
    };

    const handleRated = (id) => {
        setRatedIds((prev) => [...prev, id]);
        setRating(null);
    };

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
        { 
            key: "action", 
            label: "Actions",
            render: (b) => {
                if (b.status !== "completed") return null;
                return ratedIds.includes(b.id)
                    ? <span className="text-sm font-semibold text-ok">★ Rated</span>
                    : <Button variant="outline" onClick={() => setRating(b)}>Rate</Button>
            },
        },
    ];

    return (
        <div className="max-w-4xl mx-auto p-10">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">Trip history</h1>
            <p className="text-sm text-muted">All your rides in one place.</p>
        
            <div className="flex gap-2 my-4 overflow-x-auto">
                {FILTERS.map((f) => (
                    <button
                        key={f.key}
                        onClick={() => changeFilter(f.key)}
                        className={`px-4 py-2 rounded-xl border text-sm font-semibold whitespace-nowrap transition-colors ${
                            filter === f.key
                                ? "border-brand-500 bg-brand-50 text-brand-700"
                                : "border-line bg-card text-muted hover:text-ink"
                        }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>
            {loading && <p className="text-sm text-muted py-10 text-center">Loading your trips…</p>}
            {error && <p className="text-sm text-bad py-10 text-center">{error}</p>}
            {!loading && !error && filtered.length === 0 && (
            <div className="bg-card border border-line rounded-2xl p-8 text-center">
                <p className="font-bold text-ink">No trips yet</p>
                <p className="text-sm text-muted mb-4">
                    {filter === "all" ? "Your rides will show up here." : "No trips match this filter."}
                </p>
                <Link
                to="/book"
                className="inline-block px-5 py-3 rounded-xl bg-brand-500 text-white text-sm font-semibold hover:bg-brand-600"
                >
                Book a ride
                </Link>
            </div>
            )}

            {!loading && !error && filtered.length > 0 && (
            <>
                <Table columns={columns} data={visible} />
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </>
            )}

            {rating && (
                <RateModal
                    booking={rating}
                    onClose={() => setRating(null)}
                    onRated={handleRated}
                />
            )}
        </div>
    )
}
