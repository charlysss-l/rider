export default function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
  disabled = false,
  fullWidth = false,
  ...rest
}) {
  const baseStyles =
    "px-4 py-3 rounded-xl text-sm font-semibold transition-colors duration-150 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary:
      "bg-[#00a84f] text-white hover:bg-[#008f43] focus:ring-[#00a84f]/40",
    secondary:
      "bg-page text-ink hover:bg-line focus:ring-line",
    danger:
      "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/40",
    success:
      "bg-ok-soft text-ok hover:opacity-80 focus:ring-ok/40",
    outline:
      "bg-card text-ink border border-line hover:bg-page focus:ring-line",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${
        fullWidth ? "w-full" : ""
      }`}
      {...rest}
    >
      {children}
    </button>
  );
}
