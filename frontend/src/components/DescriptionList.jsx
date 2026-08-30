export default function DescriptionList({ items }) {
  return (
    <div className="bg-white rounded-xl overflow-hidden">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={`grid grid-cols-[160px_1fr] px-4 py-3 ${
            index !== items.length - 1 ? "border-b border-gray-100" : ""
          }`}
        >
          <span className="text-sm text-gray-500">{item.label}</span>
          <span className="text-sm font-medium text-gray-900">{item.value}</span>
        </div>
      ))}
    </div>
  );
}
