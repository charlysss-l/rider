import { useState } from "react";
import { submitRating } from "../services/rating.service";
import Button from "./Button";
import TextArea from "./TextArea";

export default function RateModal({ booking, title = "Rate your rider", onClose, onRated }) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!stars) {
      setError("Please choose a star rating.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await submitRating({
        bookingId: booking.id,
        stars,
        comment: comment.trim() || undefined,
      });
      onRated(booking.id);
    } catch (err) {
      if (err.response?.status === 409) {
        onRated(booking.id); // already rated, so the goal is reached
        return;
      }
      setError(err.response?.data?.message || "Failed to submit rating");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm bg-card border border-line rounded-2xl p-5">
        <h2 className="text-lg font-bold text-ink">{title}</h2>
        <p className="text-sm text-muted mb-4 truncate">
          {booking.pickup_address} → {booking.destination_address}
        </p>

        <div className="flex justify-center gap-1 mb-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setStars(n)}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              className={`text-4xl leading-none ${n <= stars ? "text-warn" : "text-line"}`}
            >
              ★
            </button>
          ))}
        </div>

        <TextArea
          id="comment"
          label="Comment (optional)"
          rows={3}
          placeholder="How was your ride?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        {error && <p className="text-sm text-bad mb-3">{error}</p>}

        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={loading}>
            {loading ? "Sending..." : "Submit"}
          </Button>
        </div>
      </div>
    </div>
  );
}
