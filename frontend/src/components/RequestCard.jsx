import { peso } from "../utils/format";
import Button from "./Button";

export default function RequestCard({ booking: b, busy = false, onAccept, onDecline }) {
  return (
    <div className="bg-card border border-line rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="font-bold text-ink">New request</p>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-page text-muted capitalize">
          {b.payment_method}
        </span>
      </div>

      <div className="flex gap-3 mb-4">
        <div className="flex flex-col items-center pt-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-ok" />
          <span className="w-0.5 flex-1 bg-line my-1" />
          <span className="w-2.5 h-2.5 rounded-sm bg-bad" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink truncate">{b.pickup_address}</p>
          <p className="text-xs text-muted mb-3">Pickup</p>
          <p className="text-sm font-semibold text-ink truncate">{b.destination_address}</p>
          <p className="text-xs text-muted">Destination</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-muted">Fare</span>
        <span className="text-2xl font-extrabold tracking-tight text-ink">{peso(b.estimated_fare)}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="danger" disabled={busy} onClick={() => onDecline?.(b)}>
          Decline
        </Button>
        <Button disabled={busy} onClick={() => onAccept?.(b)}>
          Accept
        </Button>
      </div>
    </div>
  );
}
