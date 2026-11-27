import type { MetadataRoute } from "next";

// robots.txt (27.11): черновик на GitHub Pages закрыт от поиска целиком, на своём домене — открыт, кроме черновиков
export const dynamic = "force-static";
const SITE = process.env.SITE_URL || "https://vitgrassalina.ru";

export default function robots(): MetadataRoute.Robots {
  if (process.env.PAGES_EXPORT === "1") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/font/", "/stats/", "/gallery/", "/concepts/", "/test-dew/", "/test-wheat/", "/test-field/"] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
