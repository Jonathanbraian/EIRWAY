import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "./supabase/server";
import { createPublicClient } from "./supabase/public";
import type { Catalogue, LocalizedName } from "./types";

export interface ActiveSubscription {
  id: string;
  status: "active" | "expiring_soon";
  starts_at: string;
  ends_at: string;
  planCode: string;
  planName: LocalizedName;
}

export interface Entitlements {
  subscription: ActiveSubscription | null;
  /** feature code -> limit (null = unlimited) */
  features: Map<string, number | null>;
}

const NONE: Entitlements = { subscription: null, features: new Map() };

/** Latest subscription that currently grants access, plus the features its plan unlocks. */
export const getEntitlements = cache(async (userId: string): Promise<Entitlements> => {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("id, status, starts_at, ends_at, plan_id, plans(code, name)")
    .eq("user_id", userId)
    .in("status", ["active", "expiring_soon"])
    .lte("starts_at", now)
    .gt("ends_at", now)
    .order("ends_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!sub) return NONE;

  const { data: rows } = await supabase
    .from("plan_features")
    .select("limit_value, features(code)")
    .eq("plan_id", sub.plan_id);

  const features = new Map<string, number | null>();
  for (const row of (rows ?? []) as unknown as { limit_value: number | null; features: { code: string } | null }[]) {
    if (row.features?.code) features.set(row.features.code, row.limit_value);
  }
  const plan = sub.plans as unknown as { code: string; name: LocalizedName } | null;
  return {
    subscription: {
      id: sub.id,
      status: sub.status,
      starts_at: sub.starts_at,
      ends_at: sub.ends_at,
      planCode: plan?.code ?? "",
      planName: plan?.name ?? {},
    },
    features,
  };
});

export function hasActiveMembership(ent: Entitlements): boolean {
  return ent.subscription !== null;
}

/** Access control for any module: does this user's current plan unlock the feature? */
export async function hasFeature(userId: string, featureCode: string): Promise<boolean> {
  const ent = await getEntitlements(userId);
  return ent.features.has(featureCode);
}

export function hasFeatureIn(ent: Entitlements, featureCode: string): boolean {
  return ent.features.has(featureCode);
}

/** Active plans, prices and features for the public membership page and the paywall. */
export async function getCatalogue(client?: SupabaseClient | null): Promise<Catalogue> {
  const empty: Catalogue = { plans: [], prices: [], features: [], planFeatures: [] };
  const supabase = client ?? createPublicClient();
  if (!supabase) return empty;
  try {
    const { data: plans } = await supabase
      .from("plans")
      .select("id, code, name, sort_order")
      .eq("active", true)
      .order("sort_order");
    if (!plans || plans.length === 0) return empty;
    const planIds = plans.map((p) => p.id);
    const [prices, planFeatures, features] = await Promise.all([
      supabase
        .from("plan_prices")
        .select("id, plan_id, duration_months, price_cents, currency")
        .eq("active", true)
        .in("plan_id", planIds)
        .order("duration_months"),
      supabase.from("plan_features").select("plan_id, feature_id, limit_value").in("plan_id", planIds),
      supabase.from("features").select("id, code, name").order("code"),
    ]);
    const activePrices = prices.data ?? [];
    // A plan without any active price cannot be sold: hide it.
    const sellable = plans.filter((p) => activePrices.some((x) => x.plan_id === p.id));
    return {
      plans: sellable,
      prices: activePrices,
      features: features.data ?? [],
      planFeatures: planFeatures.data ?? [],
    };
  } catch {
    return empty;
  }
}
