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
        className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-gray-900 placeholder:text-gray-400
          transition-colors duration-150 resize-y
          focus:outline-none focus:ring-2 focus:ring-offset-0
          ${error
            ? "border-red-300 focus:ring-red-400 bg-red-50"
            : "border-gray-300 focus:ring-blue-400 focus:border-blue-400"
          }`}
        {...rest}
      />
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}
