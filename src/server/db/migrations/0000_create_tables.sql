CREATE TYPE "public"."role" AS ENUM('admin', 'brand');--> statement-breakpoint
CREATE TABLE "brands" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "brands_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"target_cost_per_new_customer_cents" integer NOT NULL,
	"fee_rate" numeric(5, 4) NOT NULL,
	"account_manager" text NOT NULL,
	"internal_notes" text NOT NULL,
	"has_daily_data" boolean NOT NULL,
	CONSTRAINT "brands_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "daily" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "daily_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"brand_id" integer NOT NULL,
	"date" date NOT NULL,
	"campaign" text NOT NULL,
	"spend_cents" integer NOT NULL,
	"impressions" integer NOT NULL,
	"link_clicks" integer NOT NULL,
	"meta_purchases" integer NOT NULL,
	"orders" integer NOT NULL,
	"new_customers" integer NOT NULL,
	"revenue_cents" integer NOT NULL,
	CONSTRAINT "daily_brand_date_campaign" UNIQUE("brand_id","date","campaign")
);
--> statement-breakpoint
CREATE TABLE "data_issues" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "data_issues_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"key" text NOT NULL,
	"brand_id" integer,
	"week_numbers" integer[] NOT NULL,
	"issue" text NOT NULL,
	"evidence" text NOT NULL,
	"fix" text NOT NULL,
	"changes_what_brand_was_told" boolean NOT NULL,
	"original_values" jsonb,
	"brand_note" text,
	CONSTRAINT "data_issues_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "users_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"account_name" text NOT NULL,
	"role" "role" NOT NULL,
	"brand_id" integer,
	"password_hash" text NOT NULL,
	CONSTRAINT "users_account_name_unique" UNIQUE("account_name"),
	CONSTRAINT "users_brand_matches_role" CHECK (("users"."role" = 'admin' and "users"."brand_id" is null) or ("users"."role" = 'brand' and "users"."brand_id" is not null))
);
--> statement-breakpoint
CREATE TABLE "weeks" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "weeks_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"brand_id" integer NOT NULL,
	"year" integer NOT NULL,
	"week_number" integer NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"days_covered" integer NOT NULL,
	"top_up_cents" integer NOT NULL,
	"balance_cents" integer NOT NULL,
	"spend_cents" integer NOT NULL,
	"fee_cents" integer NOT NULL,
	"impressions" integer NOT NULL,
	"link_clicks" integer NOT NULL,
	"meta_purchases" integer NOT NULL,
	"orders" integer NOT NULL,
	"new_customers" integer NOT NULL,
	"revenue_cents" integer NOT NULL,
	"not_tracked" boolean NOT NULL,
	"agency_costs_cents" integer NOT NULL,
	"internal_comment" text,
	CONSTRAINT "weeks_brand_year_week" UNIQUE("brand_id","year","week_number"),
	CONSTRAINT "weeks_days_covered_range" CHECK ("weeks"."days_covered" between 1 and 7)
);
--> statement-breakpoint
ALTER TABLE "daily" ADD CONSTRAINT "daily_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_issues" ADD CONSTRAINT "data_issues_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weeks" ADD CONSTRAINT "weeks_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE no action ON UPDATE no action;