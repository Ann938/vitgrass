import type { MetadataRoute } from "next";
import { capsPage, flourPage, juicePage } from "@/content";

// Карта сайта для поиска (27.11). SITE_URL — будущий домен; черновики (/font, /stats, /test-*, /gallery) не включаем.
// нужно для статической сборки (output: export); в dev с cacheComponents robots/sitemap не открываются — это нормально
export const dynamic = "force-static";
const SITE = process.env.SITE_URL || "https://vitgrassalina.ru";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/${juicePage.slug}/`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE}/${flourPage.slug}/`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE}/${capsPage.slug}/`, changeFrequency: "monthly", priority: 0.9 },
  ];
}
