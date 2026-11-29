import type { MetadataRoute } from "next";

// robots.txt (27.11): черновик на GitHub Pages закрыт от поиска целиком, на своём домене — открыт, кроме черновиков
// нужно для статической сборки (output: export); в dev с cacheComponents robots/sitemap не открываются — это нормально
export const dynamic = "force-static";
const SITE = process.env.SITE_URL || "https://vitgrassalina.ru";

export default function robots(): MetadataRoute.Robots {
  if (process.env.PAGES_EXPORT === "1") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/font", "/stats/", "/gallery/", "/concepts/", "/test-", "/karta/", "/staraya-glavnaya/", "/vitrina-"] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
