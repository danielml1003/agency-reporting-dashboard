import Link from "next/link";

// A link whose click area fills its nearest positioned row, so the whole row
// opens it; the focus ring outlines the row too.
export function RowLink({ href, className = "", children }: { href: string; className?: string; children: string }) {
  return (
    <Link
      href={href}
      className={`underline-offset-4 hover:underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset ${className}`}
    >
      {children}
    </Link>
  );
}
