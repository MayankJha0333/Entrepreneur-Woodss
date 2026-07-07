import Link from "next/link";

export default function Logo({ dark = false, className = "" }) {
  return (
    <Link href="/" className={`group flex items-center gap-2.5 ${className}`}>
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-leaf-500 text-forest-950 shadow-card transition-transform duration-500 group-hover:rotate-[10deg]">
        {/* sprout mark */}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 21V11M12 11C12 7 9 4.5 4.5 4.5C4.5 9 7.5 11.5 12 11ZM12 11C12 8 14.5 5.5 19.5 5.5C19.5 10 16.5 12 12 11Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className={`font-display text-xl font-semibold leading-none tracking-tight ${dark ? "text-paper" : "text-forest-950"}`}>
        Entrepreneur
        <span className="text-leaf-500"> Woods</span>
      </span>
    </Link>
  );
}
