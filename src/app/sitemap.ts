import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

const ROUTES = [
  "",
  "/scan",
  "/app",
  "/app/projects",
  "/compare",
  "/verify",
  "/passport",
  "/explore",
  "/network",
  "/docs",
  "/pricing",
  "/support",
  "/security",
  "/privacy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: `${SITE.url}${route}`,
    lastModified: "2026-11-22",
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
