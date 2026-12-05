import Link from "next/link";

// "← Admin overview", on a brand's detail and on its report when the admin
// reads it (Decision 17). The href keeps the period being read.
export function OverviewBackLink({ href }: { href: string }) {
  return (
    <Link href={href} className="self-start text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
      ← Admin overview
    </Link>
  );
}
