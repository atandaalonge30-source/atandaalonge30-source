export default function PrimaryButton({
  children,
  onClick,
  type = "button",
  loading = false,
  disabled = false,
  variant = "primary",
  className = "",
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-teal text-white hover:bg-teal-dark",
    secondary: "bg-transparent border border-teal text-teal hover:bg-teal-light",
    danger: "bg-red-600 text-white hover:bg-red-700",
    ghost: "bg-transparent text-ink hover:bg-line/50",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-white/60 border-t-white rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}
