"use client";

import { useEffect, useState } from "react";
import { LOCALES, type Locale } from "@/i18n/config";
import { countryOptions } from "./countries";

/**
 * Localised country names come from the browser's Intl data, which can differ from the
 * server's. Computing them after mount avoids hydration mismatches.
 */
export function useCountryOptions(locale: Locale) {
  const [options, setOptions] = useState<{ code: string; name: string }[]>([]);
  useEffect(() => {
    setOptions(countryOptions(LOCALES[locale].intl));
  }, [locale]);
  return options;
}
