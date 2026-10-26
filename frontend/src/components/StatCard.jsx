export default function StatCard({ label, value, subtext }) {
  return (
    <div className="bg-card border border-line rounded-2xl p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-extrabold tracking-tight text-ink">{value}</p>
      {subtext && <p className="mt-1 text-xs text-muted">{subtext}</p>}
    </div>
  );
}
