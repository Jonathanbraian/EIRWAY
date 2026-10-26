export const USER_TYPES = ["language_student", "university_student", "worker", "other"] as const;
export type UserType = (typeof USER_TYPES)[number];

export const JOURNEY_STAGES = ["planning", "arriving", "settling_in", "working_learning", "growing"] as const;
export type JourneyStage = (typeof JOURNEY_STAGES)[number];

export const GOALS = [
  "accommodation",
  "english",
  "work",
  "study",
  "friends",
  "services",
  "banking",
  "career",
  "explore",
] as const;
export type Goal = (typeof GOALS)[number];

export const DURATIONS = [1, 3, 6, 12] as const;

export type LocalizedName = Record<string, string>;

export interface Profile {
  id: string;
  full_name: string | null;
  locale: string;
  country_of_origin: string | null;
  user_type: UserType | null;
  journey_stage: JourneyStage | null;
  city: string | null;
  goals: string[];
  onboarding_completed_at: string | null;
  marketing_consent: boolean;
}

export interface Plan {
  id: string;
  code: "basic" | "standard" | "premium";
  name: LocalizedName;
  sort_order: number;
}

export interface PlanPrice {
  id: string;
  plan_id: string;
  duration_months: number;
  price_cents: number;
  currency: string;
}

export interface Feature {
  id: string;
  code: string;
  name: LocalizedName;
}

export interface PlanFeature {
  plan_id: string;
  feature_id: string;
  limit_value: number | null;
}

export interface Catalogue {
  plans: Plan[];
  prices: PlanPrice[];
  features: Feature[];
  planFeatures: PlanFeature[];
}
