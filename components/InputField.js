export default function InputField({ label, className = "", ...props }) {
  return (
    <label className={`block mb-4 ${className}`}>
      {label && <span className="block text-xs font-semibold text-ink mb-1.5">{label}</span>}
      <input
        className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-teal/40 focus:border-teal"
        {...props}
      />
    </label>
  );
}
