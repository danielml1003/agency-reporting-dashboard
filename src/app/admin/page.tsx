import { requireAdmin } from "@/server/auth/access";
import { readSession } from "@/server/auth/session";
import { SignOutButton } from "../sign-out-button";

// No page-level metadata: Next.js sends it even with a 403, so a refused
// response would still name the page. Placeholder until task 6.1 builds
// the overview. Reading the session makes the page render per request
// (Decision 14).
export default async function AdminPage() {
  requireAdmin(await readSession());
  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin overview</h1>
        <SignOutButton />
      </header>
      <p className="text-muted-foreground">The needs-attention list and brand cards arrive in group 6.</p>
    </main>
  );
}
