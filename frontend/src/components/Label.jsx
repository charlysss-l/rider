export default function Label({ htmlFor, children, required = false }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-semibold text-muted uppercase tracking-wide mb-1.5"
    >
      {children}
      {required && <span className="text-bad ml-0.5">*</span>}
    </label>
  );
}
