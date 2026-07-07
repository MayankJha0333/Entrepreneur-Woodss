import Link from "next/link";
import Image from "next/image";

export default function Logo({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" className={`inline-flex shrink-0 items-center ${className}`}>
      <Image
        src="/logo.png"
        alt="Entrepreneurs Woods"
        width={165}
        height={54}
        priority
        className={`h-9 w-auto transition-transform duration-300 hover:scale-[1.03] ${
          dark ? "drop-shadow-[0_0_10px_rgba(255,255,255,0.28)]" : ""
        }`}
      />
    </Link>
  );
}
