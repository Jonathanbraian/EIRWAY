/**
 * Product modules. `feature` is the code in the `features` table that a plan must
 * include for the module to be unlocked. Which plan includes it is data, not code.
 */
export const MODULES = [
  { key: "life", feature: "life_in_ireland" },
  { key: "ai", feature: "ai_assistant", href: "/app/ai" },
  { key: "career", feature: "cv_builder" },
  { key: "english", feature: "english_courses" },
  { key: "jobs", feature: "jobs" },
  { key: "home", feature: "accommodation" },
  { key: "events", feature: "events" },
] as const;

/** Modules whose content is already built. The others show "Coming soon". */
export const BUILT_MODULES: readonly ModuleKey[] = [];

export type ModuleKey = (typeof MODULES)[number]["key"];
