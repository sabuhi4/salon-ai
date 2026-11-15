import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Public pages only. Change the date by hand when a page's text changes.
const UPDATED = new Date("2026-11-15");

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/groomers", "/support", "/privacy", "/terms"].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: UPDATED,
  }));
}
