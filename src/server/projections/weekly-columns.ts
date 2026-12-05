import "server-only";

import { weekProfitCents } from "@/domain/metrics";
import { formatDollars, formatWholeDollars } from "@/domain/money";
import { formatCount, formatPercent } from "@/domain/wording";
import { fieldColumn, ratioColumn, resultColumn, type WeeklyColumn } from "./weekly-table";

const NO_COMMENT = "–";

// Decision 9: the weekly fields a brand may see, in the order both views show them.
export const REPORT_COLUMNS: readonly WeeklyColumn[] = [
  { label: "Top-up received", text: ({ week }) => formatWholeDollars(week.topUpCents) },
  { label: "Balance", text: ({ week }) => formatWholeDollars(week.balanceCents) },
  fieldColumn("Spend", "spendCents", formatWholeDollars),
  fieldColumn("Management fee", "feeCents", formatWholeDollars),
  fieldColumn("Impressions", "impressions", formatCount),
  fieldColumn("Link clicks", "linkClicks", formatCount),
  ratioColumn("CPM", (ratios) => ratios.cpmCents, formatDollars),
  ratioColumn("CTR", (ratios) => ratios.ctr, formatPercent),
  fieldColumn("Meta purchases", "metaPurchases", formatCount),
  resultColumn("Orders", "orders", formatCount),
  resultColumn("New customers", "newCustomers", formatCount),
  resultColumn("Revenue", "revenueCents", formatWholeDollars),
  ratioColumn("CPA (all orders)", (ratios) => ratios.cpaCents, formatDollars),
  ratioColumn("Cost per new customer", (ratios) => ratios.costPerNewCustomerCents, formatDollars),
  ratioColumn("Average order value", (ratios) => ratios.aovCents, formatDollars),
];

// Internal only (Decision 9): the admin detail adds these.
export const INTERNAL_COLUMNS: readonly WeeklyColumn[] = [
  { label: "Agency costs", text: ({ week }) => formatWholeDollars(week.agencyCostsCents) },
  { label: "Profit", text: ({ week }) => formatWholeDollars(weekProfitCents(week)) },
  { label: "Comment", isText: true, text: ({ week }) => week.internalComment ?? NO_COMMENT },
];
