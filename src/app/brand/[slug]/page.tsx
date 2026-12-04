import { requireBrand } from "@/server/auth/access";
import { readSession } from "@/server/auth/session";
import { SignOutButton } from "../../sign-out-button";

// No page-level metadata: Next.js sends it even with a 403, so a refused
// response would still name the page. Placeholder until task 7.2 builds
// the brand report. Reading the session makes the page render per request
// (Decision 14).
export default async function BrandPage({ params }: PageProps<"/brand/[slug]">) {
  const { slug } = await params;
  const brand = await requireBrand(await readSession(), slug);
  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{brand.name}</h1>
        <SignOutButton />
      </header>
      <p className="text-muted-foreground">Your weekly report arrives in group 7.</p>
    </main>
  );
}
