import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/settings";
export const dynamic = "force-dynamic"; // SITE_URL is read when the server runs, not at build
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/checkout", "/cart", "/order/", "/api/"] }, sitemap: `${siteUrl()}/sitemap.xml` };
}
