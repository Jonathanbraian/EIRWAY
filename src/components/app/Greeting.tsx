"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

type Part = "hello" | "morning" | "afternoon" | "evening";

/** Greets by the visitor's local time. The server cannot know it, so it renders a neutral greeting first. */
export function Greeting({ name }: { name: string | null }) {
  const t = useTranslations("greeting");
  const [part, setPart] = useState<Part>("hello");
  useEffect(() => {
    const h = new Date().getHours();
    setPart(h < 12 ? "morning" : h < 18 ? "afternoon" : "evening");
  }, []);
  return <h1 className="text-3xl font-extrabold">{name ? `${t(part)}, ${name}` : t(part)}</h1>;
}
