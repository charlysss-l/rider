const tone = {
  ok: "bg-ok-soft text-ok",
  bad: "bg-bad-soft text-bad",
  warn: "bg-warn-soft text-warn",
  info: "bg-info-soft text-info",
  neutral: "bg-page text-muted",
};

const map = {
  active: "ok",
  approved: "ok",
  online: "ok",
  completed: "ok",
  rejected: "bad",
  cancelled: "bad",
  pending: "warn",
  accepted: "info",
  in_progress: "info",
  inactive: "neutral",
  offline: "neutral",
};

export default function StatusBadge({ status }) {
  const style = tone[map[status?.toLowerCase()] || "neutral"];

  const label = status
    ? status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " ")
    : "Unknown";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
