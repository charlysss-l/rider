export default function DescriptionList({ items }) {
  return (
    <div className="bg-page rounded-xl overflow-hidden">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={`grid grid-cols-[120px_1fr] px-4 py-3 ${
            index !== items.length - 1 ? "border-b border-line" : ""
          }`}
        >
          <span className="text-sm text-muted">{item.label}</span>
          <span className="text-sm font-medium text-ink">{item.value}</span>
        </div>
      ))}
    </div>
  );
}
