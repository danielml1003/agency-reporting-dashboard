import "server-only";

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  unique,
} from "drizzle-orm/pg-core";

// Money columns hold whole cents (CLAUDE.md, "Types and values"). Dates are
// "YYYY-MM-DD" strings, so no time zone can move a day. The sheet's ratio
// columns (CPM, CTR, CPA, AOV) and "Our profit" are not stored: domain code
// computes every ratio and profit from the totals below (Decision 3).

export const roleEnum = pgEnum("role", ["admin", "brand"]);

// Decision 13: one row per brand, with its Brands-tab settings and notes.
export const brands = pgTable("brands", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  targetCostPerNewCustomerCents: integer("target_cost_per_new_customer_cents").notNull(),
  feeRate: numeric("fee_rate", { precision: 5, scale: 4, mode: "number" }).notNull(),
  // Internal only: never sent to a brand page (Decision 9).
  accountManager: text("account_manager").notNull(),
  internalNotes: text("internal_notes").notNull(),
  hasDailyData: boolean("has_daily_data").notNull(),
});

// Decision 12: four accounts; a brand account belongs to exactly one brand.
export const users = pgTable(
  "users",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    accountName: text("account_name").notNull().unique(),
    role: roleEnum("role").notNull(),
    brandId: integer("brand_id").references(() => brands.id),
    passwordHash: text("password_hash").notNull(),
  },
  (table) => [
    check(
      "users_brand_matches_role",
      sql`(${table.role} = 'admin' and ${table.brandId} is null) or (${table.role} = 'brand' and ${table.brandId} is not null)`,
    ),
  ],
);

// One cleaned row per brand and week (Decisions 1 and 2).
export const weeks = pgTable(
  "weeks",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    brandId: integer("brand_id")
      .notNull()
      .references(() => brands.id),
    year: integer("year").notNull(),
    weekNumber: integer("week_number").notNull(),
    startDate: date("start_date", { mode: "string" }).notNull(),
    endDate: date("end_date", { mode: "string" }).notNull(),
    // Days with data; fewer than 7 marks the week partial (Decision 2, issue 6).
    daysCovered: integer("days_covered").notNull(),
    topUpCents: integer("top_up_cents").notNull(),
    balanceCents: integer("balance_cents").notNull(),
    spendCents: integer("spend_cents").notNull(),
    feeCents: integer("fee_cents").notNull(),
    impressions: integer("impressions").notNull(),
    linkClicks: integer("link_clicks").notNull(),
    metaPurchases: integer("meta_purchases").notNull(),
    orders: integer("orders").notNull(),
    newCustomers: integer("new_customers").notNull(),
    revenueCents: integer("revenue_cents").notNull(),
    // Decision 8: purchases recorded but no orders; never counted in main figures.
    notTracked: boolean("not_tracked").notNull(),
    // Internal only: never sent to a brand page (Decision 9).
    agencyCostsCents: integer("agency_costs_cents").notNull(),
    internalComment: text("internal_comment"),
  },
  (table) => [
    unique("weeks_brand_year_week").on(table.brandId, table.year, table.weekNumber),
    check("weeks_days_covered_range", sql`${table.daysCovered} between 1 and 7`),
  ],
);

// Daily rows by campaign; only some brands have them (Decision 2, issue 8).
export const daily = pgTable(
  "daily",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    brandId: integer("brand_id")
      .notNull()
      .references(() => brands.id),
    date: date("date", { mode: "string" }).notNull(),
    campaign: text("campaign").notNull(),
    spendCents: integer("spend_cents").notNull(),
    impressions: integer("impressions").notNull(),
    linkClicks: integer("link_clicks").notNull(),
    metaPurchases: integer("meta_purchases").notNull(),
    orders: integer("orders").notNull(),
    newCustomers: integer("new_customers").notNull(),
    revenueCents: integer("revenue_cents").notNull(),
  },
  (table) => [unique("daily_brand_date_campaign").on(table.brandId, table.date, table.campaign)],
);

// The data-issues log: one entry per detected source error (Decision 2).
export const dataIssues = pgTable("data_issues", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  // Stable across seed runs, so the seed can upsert (Decision 13).
  key: text("key").notNull().unique(),
  // Empty when an issue concerns every brand, such as the total rows.
  brandId: integer("brand_id").references(() => brands.id),
  weekNumbers: integer("week_numbers").array().notNull(),
  issue: text("issue").notNull(),
  evidence: text("evidence").notNull(),
  fix: text("fix").notNull(),
  changesWhatBrandWasTold: boolean("changes_what_brand_was_told").notNull(),
  // Decision 7: what the brand was sent, keyed by week field, where it differs.
  originalValues: jsonb("original_values").$type<Record<string, number>>(),
  // Decision 7: the one plain sentence a brand sees beside its own week.
  brandNote: text("brand_note"),
});
