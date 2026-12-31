import Image from "next/image";
import type { ModuleKey } from "@/lib/modules";

const FILES: Record<ModuleKey, string> = {
  life: "icon-life-in-ireland",
  ai: "icon-ai",
  career: "icon-career",
  english: "icon-english",
  jobs: "icon-jobs",
  home: "icon-home",
  events: "icon-events",
};

/** Brand icon of a module. Decorative: the module name is always written next to it. */
export function ModuleImage({ moduleKey, className = "size-11", muted = false }: { moduleKey: ModuleKey; className?: string; muted?: boolean }) {
  return (
    <Image
      src={`/brand/${FILES[moduleKey]}.png`}
      alt=""
      width={96}
      height={96}
      className={`${className} object-contain ${muted ? "opacity-50 grayscale" : ""}`}
    />
  );
}

/** The symbol used for Dashboard / My Journey (the dashboard icon is a house and reads as "Home"). */
export function JourneyMark({ className = "size-10" }: { className?: string }) {
  return <Image src="/brand/symbol-no-clover.png" alt="" width={96} height={87} className={`${className} object-contain`} />;
}
