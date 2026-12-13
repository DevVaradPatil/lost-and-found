import type { MetadataRoute } from "next";
import { summaries } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/docs", "/contribute", ...summaries.map((t) => `/t/${t.slug}`)].map((path) => ({ url: `${SITE_URL}${path}` }));
}
