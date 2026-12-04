import "server-only";

import { forbidden, notFound, redirect } from "next/navigation";
import { getDatabase } from "@/server/db/client";
import { findBrandBySlug, type BrandIdentity } from "@/server/db/brands";
import type { Database } from "@/server/db/database";
import type { Session } from "./session-token";

// Gate 2 (Decision 14): every page that reads report data calls one of these
// itself, so skipping the proxy (gate 1) never exposes data.

export function requireAdmin(session: Session | null): Session {
  if (!session) {
    redirect("/login");
  }
  if (session.role !== "admin") {
    forbidden();
  }
  return session;
}

export function requireBrand(session: Session | null, slug: string): Promise<BrandIdentity> {
  return requireBrandIn(getDatabase(), { session, slug });
}

// The admin may open every brand; a brand account only its own. A brand
// account gets 403 even for a slug that doesn't exist, so it learns nothing.
export async function requireBrandIn(
  db: Database,
  { session, slug }: { session: Session | null; slug: string },
): Promise<BrandIdentity> {
  if (!session) {
    redirect("/login");
  }
  const brand = await findBrandBySlug(db, slug);
  if (session.role === "admin") {
    return brand ?? notFound();
  }
  if (!brand || brand.id !== session.brandId) {
    forbidden();
  }
  return brand;
}
