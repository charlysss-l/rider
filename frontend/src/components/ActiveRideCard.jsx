import DescriptionList from "./DescriptionList";
import StatusBadge from "./StatusBadge";

const peso = (n) =>
  `₱${Number(n || 0).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

export default function ActiveRideCard({ booking }) {
  return (
    <div className="bg-card border border-line rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-ink">Active ride</h3>
        <StatusBadge status={booking.status} />
      </div>

      <div className="flex gap-3 mb-4">
        <div className="flex flex-col items-center pt-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-ok" />
          <span className="w-0.5 flex-1 bg-line my-1" />
          <span className="w-2.5 h-2.5 rounded-sm bg-bad" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink truncate">{booking.pickup_address}</p>
          <p className="text-xs text-muted mb-3">Pickup</p>
          <p className="text-sm font-semibold text-ink truncate">{booking.destination_address}</p>
          <p className="text-xs text-muted">Destination</p>
        </div>
      </div>

      <DescriptionList
        items={[
          { label: "Fare", value: peso(booking.estimated_fare) },
          { label: "Payment", value: booking.payment_method === "online" ? "Online" : "Cash" },
        ]}
      />
    </div>
  );
}
