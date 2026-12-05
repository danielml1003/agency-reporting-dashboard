import Link from "next/link";
import { SignOutButton } from "../sign-out-button";

export type AdminPlace = "overview" | "data-issues";

const PLACES: { place: AdminPlace; href: string; label: string }[] = [
  { place: "overview", href: "/admin", label: "Admin overview" },
  { place: "data-issues", href: "/admin/data-issues", label: "Data issues" },
];

// The admin side rail of the task 9.1 direction: the product name, the two
// admin pages, and Sign out at the foot. The labels are the pages' own titles.
// A brand's detail marks no place: it is reached from the overview. The rail is
// the admin pages' banner (a header outside main), not a side note (task 9.6 audit).
export function AdminRail({ current }: { current?: AdminPlace }) {
  return (
    <header className="sticky top-0 flex h-screen w-58 shrink-0 flex-col border-r bg-card px-3 py-5">
      <p className="px-2.5 pb-6 text-sm font-bold">Agency reporting</p>
      <nav className="flex flex-col gap-0.5">
        {PLACES.map(({ place, href, label }) => (
          <Link
            key={place}
            href={href}
            aria-current={place === current ? "page" : undefined}
            className="rounded-md px-2.5 py-2 text-sm font-medium text-subtle-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-primary/8 aria-[current=page]:font-semibold aria-[current=page]:text-primary"
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto px-2.5">
        <SignOutButton />
      </div>
    </header>
  );
}
