import type { MetadataRoute } from "next";
import en from "@/messages/en.json";

// Name and description come from the English message file (manifests are not per-locale).
// start_url "/app" is redirected by the i18n middleware to the visitor's locale.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EIRWAY",
    short_name: "EIRWAY",
    description: en.meta.description,
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#f7f7f5",
    theme_color: "#0d2b23",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
