/**
 * Product modules. `feature` is the code in the `features` table that a plan must
 * include for the module to be unlocked. Which plan includes it is data, not code.
 */
export const MODULES = [
  { key: "life", feature: "life_in_ireland", icon: "map" },
  { key: "ai", feature: "ai_assistant", icon: "sparkles", href: "/app/ai" },
  { key: "career", feature: "cv_builder", icon: "briefcase" },
  { key: "english", feature: "english_courses", icon: "book" },
  { key: "jobs", feature: "jobs", icon: "search" },
  { key: "home", feature: "accommodation", icon: "building" },
  { key: "events", feature: "events", icon: "calendar" },
] as const;

export type ModuleKey = (typeof MODULES)[number]["key"];
export type IconName = (typeof MODULES)[number]["icon"];
