import Label from "./Label";

export default function TextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  rows = 4,
  ...rest
}) {
  return (
    <div className="mb-4">
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={`w-full px-3.5 py-3 rounded-xl border text-sm text-ink placeholder:text-muted
          transition-colors duration-150 resize-y
          focus:outline-none focus:ring-2 focus:ring-offset-0
          ${
            error
              ? "border-bad bg-bad-soft focus:ring-bad/40"
              : "border-line bg-page focus:ring-brand-500/40 focus:border-brand-500"
          }`}
        {...rest}
      />
      {error && <p className="mt-1.5 text-xs text-bad">{error}</p>}
    </div>
  );
}
