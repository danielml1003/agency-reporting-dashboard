import "server-only";

import { eq } from "drizzle-orm";
import type { Database } from "./database";
import { brands } from "./schema";

// Only what an access check needs: no settings and no internal notes.
export type BrandIdentity = { id: number; slug: string; name: string };

export async function findBrandBySlug(db: Database, slug: string): Promise<BrandIdentity | undefined> {
  const [brand] = await db
    .select({ id: brands.id, slug: brands.slug, name: brands.name })
    .from(brands)
    .where(eq(brands.slug, slug))
    .limit(1);
  return brand;
}
