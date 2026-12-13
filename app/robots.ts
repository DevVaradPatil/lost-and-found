import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // The previews are the templates themselves (each one is a 404 page): keep them out of search.
  return { rules: { userAgent: "*", allow: "/", disallow: "/preview/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
